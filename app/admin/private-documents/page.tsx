"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "../../../lib/supabase";

const BUCKET = "wat-private-documents";
const MAX_SIZE = 10 * 1024 * 1024;

const CATEGORIES = [
  "INSURANCE",
  "ROADTAX",
  "JPJ",
  "PUSPAKOM",
  "REGISTRATION",
  "OTHER"
];

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

type StoredFile = {
  id: string | null;
  name: string;
  created_at: string | null;
};

export default function PrivateDocumentsPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [category, setCategory] = useState("PUSPAKOM");

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [documents, setDocuments] =
    useState<StoredFile[]>([]);

  const [message, setMessage] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  async function requireOwner() {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Owner login required.");
    }

    const { data: owner, error } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", userData.user.id)
      .single();

    if (
      error ||
      owner?.role !== "OWNER" ||
      owner.active !== true
    ) {
      throw new Error("Owner authorization required.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        await requireOwner();

        const { data, error } = await supabase
          .from("vehicles_inventory")
          .select("stock_no,make,model")
          .order("stock_no");

        if (error) throw error;

        if (!cancelled) {
          setVehicles(data ?? []);
          setAuthorized(true);
          setMessage("Select a vehicle and category.");
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Initialization failed."
          );
        }
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  function currentFolder() {
    return `${stockNo}/${category}`;
  }

  async function loadDocuments() {
    if (!authorized || !stockNo) {
      setMessage("Select a vehicle first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setDocuments([]);

    try {
      await requireOwner();

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .list(currentFolder(), {
          limit: 100,
          offset: 0,
          sortBy: {
            column: "created_at",
            order: "desc"
          }
        });

      if (error) throw error;

      const files = (data ?? []).filter(
        item => item.id !== null
      );

      setDocuments(files);

      setMessage(
        `${files.length} private document(s) loaded.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load documents."
      );
    } finally {
      setLoading(false);
    }
  }

  async function validateFile(file: File) {
    if (file.size <= 0 || file.size > MAX_SIZE) {
      throw new Error(
        "File must be between 1 byte and 10 MB."
      );
    }

    const extension = file.name
      .split(".")
      .pop()
      ?.toLowerCase();

    const allowed: Record<string, string> = {
      pdf: "application/pdf",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp"
    };

    const expected = extension
      ? allowed[extension]
      : undefined;

    if (!expected || file.type !== expected) {
      throw new Error(
        "Only PDF, JPG, PNG and WebP files are allowed."
      );
    }

    const bytes = new Uint8Array(
      await file.slice(0, 12).arrayBuffer()
    );

    const matches = (signature: number[]) =>
      signature.every(
        (value, index) => bytes[index] === value
      );

    let valid = false;

    if (expected === "application/pdf") {
      valid = matches([37, 80, 68, 70, 45]);
    } else if (expected === "image/jpeg") {
      valid = matches([255, 216, 255]);
    } else if (expected === "image/png") {
      valid = matches([
        137, 80, 78, 71, 13, 10, 26, 10
      ]);
    } else if (expected === "image/webp") {
      valid =
        matches([82, 73, 70, 70]) &&
        bytes[8] === 87 &&
        bytes[9] === 69 &&
        bytes[10] === 66 &&
        bytes[11] === 80;
    }

    if (!valid) {
      throw new Error(
        "File signature does not match file type."
      );
    }

    return { extension, contentType: expected };
  }

  async function uploadDocument() {
    if (
      !authorized ||
      !stockNo ||
      !selectedFile ||
      uploading
    ) {
      setMessage("Select a vehicle and file.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      await requireOwner();

      const validated = await validateFile(selectedFile);

      const filename =
        `${crypto.randomUUID()}.${validated.extension}`;

      const path =
        `${currentFolder()}/${filename}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, selectedFile, {
          contentType: validated.contentType,
          cacheControl: "0",
          upsert: false
        });

      if (error) throw error;

      setSelectedFile(null);

      if (fileInput.current) {
        fileInput.current.value = "";
      }

      await loadDocuments();

      setMessage(
        `Private document uploaded successfully for ${stockNo}.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function downloadDocument(filename: string) {
    try {
      await requireOwner();

      const path =
        `${currentFolder()}/${filename}`;

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, 60, {
          download: filename
        });

      if (error || !data?.signedUrl) {
        throw error ??
          new Error("Unable to create download link.");
      }

      const link = document.createElement("a");
      link.href = data.signedUrl;
      link.download = filename;
      link.rel = "noopener noreferrer";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage(
        "Private download link created. Expires in 60 seconds."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Download failed."
      );
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Private Vehicle Documents
      </h1>

      <p className="mb-8 text-zinc-400">
        Owner-only document storage. Files are not publicly listed.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          Vehicle

          <select
            value={stockNo}
            disabled={!authorized}
            onChange={e => {
              setStockNo(e.target.value);
              setDocuments([]);
              setSelectedFile(null);
              if (fileInput.current) {
                fileInput.current.value = "";
              }
              setMessage("Click Load Documents.");
            }}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select Vehicle</option>

            {vehicles.map(vehicle => (
              <option
                key={vehicle.stock_no}
                value={vehicle.stock_no}
              >
                {vehicle.stock_no} - {vehicle.make} {vehicle.model}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          Document Category

          <select
            value={category}
            disabled={!authorized}
            onChange={e => {
              setCategory(e.target.value);
              setDocuments([]);
              setSelectedFile(null);
              if (fileInput.current) {
                fileInput.current.value = "";
              }
              setMessage("Click Load Documents.");
            }}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            {CATEGORIES.map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={loadDocuments}
        disabled={!authorized || !stockNo || loading}
        className="mt-5 rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
      >
        {loading ? "Loading..." : "Load Documents"}
      </button>

      <section className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-5 text-2xl font-bold">
          Upload Private Document
        </h2>

        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          disabled={!authorized || !stockNo}
          onChange={e =>
            setSelectedFile(e.target.files?.[0] ?? null)
          }
          className="block w-full"
        />

        <p className="mt-3 text-sm text-zinc-400">
          PDF, JPG, PNG or WebP. Maximum 10 MB.
        </p>

        <button
          type="button"
          onClick={uploadDocument}
          disabled={
            !authorized ||
            !stockNo ||
            !selectedFile ||
            uploading
          }
          className="mt-5 rounded bg-green-600 px-6 py-3 font-bold disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload Document"}
        </button>
      </section>

      <section className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-5 text-2xl font-bold">
          Stored Documents ({documents.length})
        </h2>

        {documents.length === 0 && (
          <p className="text-zinc-400">
            No documents loaded.
          </p>
        )}

        <div className="space-y-3">
          {documents.map(item => (
            <div
              key={item.name}
              className="flex flex-wrap items-center justify-between gap-3 rounded bg-zinc-800 p-4"
            >
              <span className="break-all text-sm">
                {item.name}
              </span>

              <button
                type="button"
                onClick={() => downloadDocument(item.name)}
                className="rounded bg-blue-600 px-4 py-2"
              >
                Private Download
              </button>
            </div>
          ))}
        </div>
      </section>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
