"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const BUCKET = "wat-vehicle-gallery";

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

type GalleryImage = {
  id: string;
  stock_no: string;
  storage_path: string;
  image_category: string;
  sort_order: number;
  is_primary: boolean;
  is_visible: boolean;
};

export default function VehicleGalleryAdminPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("EXTERIOR");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  async function requireOwner() {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Owner login required.");
    }

    const { data, error } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", userData.user.id)
      .single();

    if (
      error ||
      data?.role !== "OWNER" ||
      data.active !== true
    ) {
      throw new Error("Owner authorization required.");
    }
  }

  useEffect(() => {
    async function initialize() {
      try {
        await requireOwner();

        const { data, error } = await supabase
          .from("vehicles_inventory")
          .select("stock_no,make,model")
          .order("stock_no");

        if (error) throw error;

        setVehicles(data ?? []);
        setAuthorized(true);
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to initialize."
        );
      }
    }

    void initialize();
  }, []);

  async function loadImages() {
    if (!stockNo) return;

    setBusy(true);
    setMessage("");

    try {
      await requireOwner();

      const { data, error } = await supabase
        .from("wat_vehicle_gallery")
        .select("*")
        .eq("stock_no", stockNo)
        .order("sort_order");

      if (error) throw error;

      setImages(data ?? []);
      setMessage(`${data?.length ?? 0} images loaded.`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load images."
      );
    } finally {
      setBusy(false);
    }
  }

  async function upload() {
    if (!stockNo || !file || busy) return;

    setBusy(true);
    setMessage("");

    try {
      await requireOwner();

      const allowed: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
      };

      const extension = allowed[file.type];

      if (
        !extension ||
        file.size <= 0 ||
        file.size > 10 * 1024 * 1024
      ) {
        throw new Error(
          "Only JPG, PNG and WebP files up to 10 MB are allowed."
        );
      }

      const header = new Uint8Array(
        await file.slice(0, 12).arrayBuffer()
      );

      const matches = (signature: number[]) =>
        signature.every((value, index) =>
          header[index] === value
        );

      const valid =
        file.type === "image/jpeg"
          ? matches([255, 216, 255])
          : file.type === "image/png"
          ? matches([137, 80, 78, 71, 13, 10, 26, 10])
          : matches([82, 73, 70, 70]) &&
            header[8] === 87 &&
            header[9] === 69 &&
            header[10] === 66 &&
            header[11] === 80;

      if (!valid) {
        throw new Error("Invalid image signature.");
      }

      const path =
        `${stockNo}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("wat_vehicle_gallery")
        .insert({
          stock_no: stockNo,
          storage_path: path,
          image_category: category,
          image_type: category,
          sort_order: images.length * 10 + 10,
          is_primary: false,
          is_visible: false
        });

      if (insertError) {
        // Remove the newly uploaded object if metadata fails.
        await supabase.storage.from(BUCKET).remove([path]);
        throw insertError;
      }

      setFile(null);
      await loadImages();

      setMessage(
        "Image uploaded as hidden. Publish only after review."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    } finally {
      setBusy(false);
    }
  }


  // WAT_GALLERY_PUBLICATION_V5
  async function togglePublication(image: GalleryImage) {
    if (!image.is_visible) {

      if (!image.storage_path.startsWith(`${stockNo}/`)) {
        setMessage(
          "Cannot publish: image storage folder does not match vehicle."
        );
        return;
      }

      const { data: vehicle, error } = await supabase
        .from("wat_public_vehicles")
        .select("stock_no,show_vehicle,public_status")
        .eq("stock_no", stockNo)
        .maybeSingle();

      if (
        error ||
        !vehicle ||
        vehicle.show_vehicle !== true ||
        vehicle.public_status === "HIDDEN"
      ) {
        setMessage(
          "Vehicle is not eligible for public image publication."
        );
        return;
      }

      if (!window.confirm(
        `Publish this photo for ${stockNo}? ` +
        "The image URL will be publicly accessible."
      )) {
        return;
      }

    } else {

      if (!window.confirm(
        `Hide this image from the ${stockNo} gallery?`
      )) {
        return;
      }

      if (image.is_primary) {
        setMessage(
          "Choose another primary image before hiding this image."
        );
        return;
      }
    }

    await updateImage(image, {
      is_visible: !image.is_visible
    });
  }

  async function updateImage(
    image: GalleryImage,
    changes: Record<string, unknown>
  ) {
    setBusy(true);

    try {
      await requireOwner();

      const { error } = await supabase
        .from("wat_vehicle_gallery")
        .update(changes)
        .eq("id", image.id)
        .eq("stock_no", stockNo);

      if (error) throw error;

      await loadImages();
      setMessage("Image updated.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Update failed."
      );
    } finally {
      setBusy(false);
    }
  }


  // WAT_GALLERY_PRIMARY_V2
  async function setPrimary(image: GalleryImage) {
    if (!image.is_visible) {
      setMessage("Publish the correct image before selecting it as primary.");
      return;
    }

    if (!window.confirm(
      `Set this image as the primary photo for ${stockNo}?`
    )) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await requireOwner();

      const { error } = await supabase.rpc(
        "wat_set_primary_gallery_image",
        {
          p_stock_no: stockNo,
          p_image_id: image.id
        }
      );

      if (error) throw error;

      await loadImages();
      setMessage("Primary image updated.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to set primary image."
      );
    } finally {
      setBusy(false);
    }
  }


  // WAT_GALLERY_REASSIGN_V3
  async function reassignImage(image: GalleryImage) {
    if (image.is_visible || image.is_primary) {
      setMessage("Only hidden non-primary images can be reassigned.");
      return;
    }

    const target = window.prompt(
      "Enter target stock number:",
      ""
    )?.trim().toUpperCase();

    if (!target || target === stockNo) return;

    if (!vehicles.some(vehicle => vehicle.stock_no === target)) {
      setMessage("Target vehicle not found.");
      return;
    }

    if (!window.confirm(
      `Move image association from ${stockNo} to ${target}?`
    )) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      await requireOwner();

      const { error } = await supabase.rpc(
        "wat_reassign_gallery_image",
        {
          p_image_id: image.id,
          p_source_stock: stockNo,
          p_target_stock: target
        }
      );

      if (error) throw error;

      await loadImages();

      setMessage(
        `Image reassigned to ${target} and remains hidden.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Reassignment failed."
      );
    } finally {
      setBusy(false);
    }
  }


  // WAT_GALLERY_RELOCATE_V4
  async function relocateImage(image: GalleryImage) {
    if (image.is_visible || image.is_primary) {
      setMessage("Only hidden non-primary images can be relocated.");
      return;
    }

    if (!window.confirm(
      `Relocate this image into the ${stockNo} storage folder?`
    )) return;

    setBusy(true);
    setMessage("");

    try {
      await requireOwner();

      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) throw new Error("Owner session missing.");

      const response = await fetch("/api/gallery-relocate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ image_id: image.id })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Relocation failed.");
      }

      await loadImages();

      setMessage(
        "Image relocated and SHA-256 verified. Original retained."
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Relocation failed."
      );
    } finally {
      setBusy(false);
    }
  }

  function imageUrl(storagePath: string) {
    return supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath)
      .data.publicUrl;
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Vehicle Gallery Management
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only image management. Uploaded images start hidden.
        Public storage URLs are accessible to anyone possessing them.
      </p>

      <select
        aria-label="Select Vehicle"
        value={stockNo}
        disabled={!authorized}
        onChange={e => {
          setStockNo(e.target.value);
          setImages([]);
        }}
        className="mb-5 w-full rounded bg-zinc-800 p-3"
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

      <button
        type="button"
        onClick={loadImages}
        disabled={!stockNo || busy}
        className="rounded bg-blue-600 px-5 py-3 disabled:opacity-50"
      >
        Load Gallery
      </button>

      <section className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Upload Vehicle Image
        </h2>

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={e =>
            setFile(e.target.files?.[0] ?? null)
          }
          className="mb-4 block"
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="mb-4 block rounded bg-zinc-800 p-3"
        >
          {[
            "EXTERIOR",
            "INTERIOR",
            "ENGINE",
            "OTHER"
          ].map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={upload}
          disabled={!authorized || !stockNo || !file || busy}
          className="rounded bg-green-600 px-6 py-3 disabled:opacity-50"
        >
          Upload Image
        </button>
      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {images.map(image => (
          <div
            key={image.id}
            className="rounded-xl bg-zinc-900 p-5"
          >
            <img
              src={imageUrl(image.storage_path)}
              alt={image.image_category}
              className="mb-4 h-52 w-full rounded object-cover"
            />

            <p>Category: {image.image_category}</p>
            <p>Primary: {image.is_primary ? "YES" : "NO"}</p>
            <p>Visible: {image.is_visible ? "YES" : "NO"}</p>
            <p>Order: {image.sort_order}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => togglePublication(image)}
                className="rounded bg-blue-600 px-3 py-2"
              >
                Toggle Visibility
              </button>



              <button
                type="button"
                disabled={busy || image.is_visible || image.is_primary}
                onClick={() => reassignImage(image)}
                className="rounded bg-purple-600 px-3 py-2 disabled:opacity-50"
              >
                Reassign Vehicle
              </button>
              <button
                type="button"
                disabled={
                  busy ||
                  image.is_visible ||
                  image.is_primary ||
                  image.storage_path.startsWith(`${stockNo}/`)
                }
                onClick={() => relocateImage(image)}
                className="rounded bg-purple-600 px-3 py-2 disabled:opacity-50"
              >
                Relocate Storage
              </button>



              <button
                type="button"
                disabled={busy || !image.is_visible || image.is_primary}
                onClick={() => setPrimary(image)}
                className="rounded bg-amber-600 px-3 py-2 disabled:opacity-50"
              >
                Set Primary
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  updateImage(image, {
                    sort_order: Math.max(0, image.sort_order - 10)
                  })
                }
                className="rounded bg-zinc-700 px-3 py-2"
              >
                Move Earlier
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  updateImage(image, {
                    sort_order: image.sort_order + 10
                  })
                }
                className="rounded bg-zinc-700 px-3 py-2"
              >
                Move Later
              </button>
            </div>
          </div>
        ))}
      </section>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
