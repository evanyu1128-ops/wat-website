import { connection, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getOwnerClient } from "../../../lib/owner-auth";

const BUCKET = "wat-vehicle-gallery";

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  try {
    const body = await request.json();

    const id = String(body.image_id ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return fail("Invalid image ID.", 400);
    }

    const { data: image, error: imageError } =
      await client
        .from("wat_vehicle_gallery")
        .select(
          "id,stock_no,storage_path,is_visible,is_primary"
        )
        .eq("id", id)
        .maybeSingle();

    if (imageError) {
      return fail("Image lookup failed.", 500);
    }

    if (!image) {
      return fail("Image not found.", 404);
    }

    if (image.is_visible || image.is_primary) {
      return fail(
        "Only hidden non-primary images may be relocated.",
        409
      );
    }

    const source = image.storage_path;

    const filename = source.split("/").pop() ?? "";

    if (
      !/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(filename) ||
      source.includes("..") ||
      !/^[A-Z0-9_-]{1,40}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(source)
    ) {
      return fail("Invalid storage path.", 400);
    }

    const destination =
      `${image.stock_no}/${filename}`;

    if (source === destination) {
      return NextResponse.json({
        success: true,
        already_correct: true,
        storage_path: destination
      });
    }

    const { data: existingDestination } =
      await client
        .from("wat_vehicle_gallery")
        .select("id")
        .eq("storage_path", destination)
        .maybeSingle();

    if (existingDestination) {
      return fail("Destination already registered.", 409);
    }

    const { data: original, error: readError } =
      await client.storage
        .from(BUCKET)
        .download(source);

    if (readError || !original) {
      return fail("Source image unavailable.", 404);
    }

    if (
      original.size <= 0 ||
      original.size > 10 * 1024 * 1024
    ) {
      return fail("Invalid source image size.", 400);
    }

    const sourceBytes = Buffer.from(
      await original.arrayBuffer()
    );

    const sourceHash = createHash("sha256")
      .update(sourceBytes)
      .digest("hex");

    // Copy rather than move. Preserve the original
    // until the destination and database are verified.
    const { error: copyError } =
      await client.storage
        .from(BUCKET)
        .upload(destination, sourceBytes, {
          contentType:
            filename.endsWith(".png")
              ? "image/png"
              : filename.endsWith(".webp")
              ? "image/webp"
              : "image/jpeg",
          upsert: false
        });

    if (copyError) {
      return fail(
        "Destination upload failed: " + copyError.message,
        500
      );
    }

    const { data: copied, error: verifyError } =
      await client.storage
        .from(BUCKET)
        .download(destination);

    if (verifyError || !copied) {
      return fail(
        "Destination verification failed. Original retained.",
        500
      );
    }

    const destinationBytes = Buffer.from(
      await copied.arrayBuffer()
    );

    const destinationHash = createHash("sha256")
      .update(destinationBytes)
      .digest("hex");

    if (
      sourceHash !== destinationHash ||
      sourceBytes.length !== destinationBytes.length
    ) {
      return fail(
        "Image integrity mismatch. Original retained.",
        409
      );
    }

    const { data: updated, error: updateError } =
      await client
        .from("wat_vehicle_gallery")
        .update({
          storage_path: destination,
          is_visible: false,
          is_primary: false,
          updated_at: new Date().toISOString()
        })
        .eq("id", id)
        .eq("stock_no", image.stock_no)
        .eq("storage_path", source)
        .eq("is_visible", false)
        .eq("is_primary", false)
        .select("id,stock_no,storage_path,is_visible,is_primary")
        .maybeSingle();

    if (updateError || !updated) {
      return fail(
        "Database update failed. Original retained.",
        409
      );
    }

    return NextResponse.json({
      success: true,
      image: updated,
      sha256: destinationHash,
      size_bytes: destinationBytes.length,
      original_retained: true,
      message: "Image relocated and verified."
    });

  } catch {
    return fail("Image relocation failed.", 500);
  }
}
