"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const BUCKET = "wat-private-documents";

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

type Inspection = {
  id: string;
  stock_no: string;
  inspection_type: string;
  inspection_result: string;
  inspection_date: string | null;
  inspection_reference: string | null;
  inspection_decision_number: string | null;
  document_storage_path: string | null;
  document_sha256: string | null;
  document_verified: boolean;
};

type StoredFile = {
  id: string | null;
  name: string;
};

export default function PuspakomEvidencePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [inspectionId, setInspectionId] = useState("");
  const [filename, setFilename] = useState("");
  const [message, setMessage] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [linking, setLinking] = useState(false);

  async function token() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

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
        }

      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to initialize."
          );
        }
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadEvidence() {
    if (!authorized || !stockNo) {
      setMessage("Select a vehicle first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setInspections([]);
    setFiles([]);
    setInspectionId("");
    setFilename("");

    try {
      await requireOwner();

      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner session missing.");
      }

      const [inspectionResponse, storageResult] = await Promise.all([
        fetch(
          `/api/vehicle-puspakom?stock_no=${encodeURIComponent(stockNo)}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`
            },
            cache: "no-store"
          }
        ),

        supabase.storage
          .from(BUCKET)
          .list(`${stockNo}/PUSPAKOM`, {
            limit: 100,
            offset: 0
          })
      ]);

      const inspectionResult = await inspectionResponse.json();

      if (
        !inspectionResponse.ok ||
        !inspectionResult.success
      ) {
        throw new Error(
          inspectionResult.error || "Unable to load inspections."
        );
      }

      if (storageResult.error) {
        throw storageResult.error;
      }

      setInspections(inspectionResult.inspections ?? []);

      setFiles(
        (storageResult.data ?? []).filter(
          item =>
            item.id !== null &&
            /^[0-9a-f-]{36}\.pdf$/i.test(item.name)
        )
      );

      setMessage("Inspection records and private PDFs loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load evidence."
      );
    } finally {
      setLoading(false);
    }
  }

  async function linkEvidence() {
    if (
      !stockNo ||
      !inspectionId ||
      !filename ||
      linking
    ) {
      setMessage("Select an inspection and PDF.");
      return;
    }

    const inspection = inspections.find(
      item => item.id === inspectionId
    );

    if (!inspection) {
      setMessage("Selected inspection not found.");
      return;
    }

    const path = `${stockNo}/PUSPAKOM/${filename}`;

    if (
      inspection.document_storage_path &&
      inspection.document_storage_path !== path
    ) {
      setMessage(
        "This inspection already has different evidence linked."
      );
      return;
    }

    const confirmed = window.confirm(
      `Link private PDF ${filename} to ${stockNo} inspection ${inspectionId}?\n\n` +
      `Inspection result: ${inspection.inspection_result}\n\n` +
      "This does not verify the document or change the inspection result."
    );

    if (!confirmed) return;

    setLinking(true);
    setMessage("");

    try {
      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/puspakom-evidence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          stock_no: stockNo,
          inspection_id: inspectionId,
          storage_path: path
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Evidence association failed."
        );
      }

      setInspections(current =>
        current.map(item =>
          item.id === inspectionId
            ? {
                ...item,
                document_storage_path:
                  result.evidence.document_storage_path,
                document_sha256:
                  result.evidence.document_sha256,
                document_verified: false
              }
            : item
        )
      );

      setMessage(
        "Evidence linked successfully. Document verification remains pending."
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to link evidence."
      );
    } finally {
      setLinking(false);
    }
  }

  const selectedInspection = inspections.find(
    item => item.id === inspectionId
  );

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        PUSPAKOM Evidence Association
      </h1>

      <p className="mb-8 text-zinc-400">
        Link private inspection PDFs to existing inspection records.
        Linking does not verify document authenticity.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <label>
          Vehicle

          <select
            value={stockNo}
            disabled={!authorized}
            onChange={e => {
              setStockNo(e.target.value);
              setInspections([]);
              setFiles([]);
              setInspectionId("");
              setFilename("");
              setMessage("Click Load Evidence.");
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

        <div className="flex items-end">
          <button
            type="button"
            onClick={loadEvidence}
            disabled={!authorized || !stockNo || loading}
            className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Evidence"}
          </button>
        </div>

        <label>
          Inspection Record

          <select
            value={inspectionId}
            onChange={e => setInspectionId(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select Inspection</option>

            {inspections.map(record => (
              <option key={record.id} value={record.id}>
                {record.inspection_type}
                {" | "}
                {record.inspection_result}
                {" | "}
                {record.inspection_date || "No Date"}
                {" | "}
                {record.id.slice(0, 8)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Private PUSPAKOM PDF

          <select
            value={filename}
            onChange={e => setFilename(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select PDF</option>

            {files.map(file => (
              <option key={file.name} value={file.name}>
                {file.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedInspection && (
        <section className="mt-8 rounded-xl bg-zinc-900 p-6">
          <h2 className="mb-4 text-xl font-bold">
            Selected Inspection
          </h2>

          <p>Inspection ID: {selectedInspection.id}</p>
          <p>Type: {selectedInspection.inspection_type}</p>
          <p>Result: {selectedInspection.inspection_result}</p>

          <p className="mt-3 break-all">
            Existing Evidence:
            {" "}
            {selectedInspection.document_storage_path || "None"}
          </p>

          <p className="mt-3 break-all">
            SHA-256:
            {" "}
            {selectedInspection.document_sha256 || "Not recorded"}
          </p>

          <p className="mt-3">
            Verification:
            {" "}
            {selectedInspection.document_verified
              ? "VERIFIED"
              : "NOT VERIFIED"}
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={linkEvidence}
        disabled={
          !authorized ||
          !inspectionId ||
          !filename ||
          linking
        }
        className="mt-8 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        {linking ? "Linking..." : "Confirm Evidence Association"}
      </button>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
