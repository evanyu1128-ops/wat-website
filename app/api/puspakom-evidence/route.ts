import { connection, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getOwnerClient } from "../../../lib/owner-auth";

const BUCKET = "wat-private-documents";
const MAX_SIZE = 10 * 1024 * 1024;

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

    const stockNo = String(body.stock_no ?? "")
      .trim()
      .toUpperCase();

    const inspectionId = String(body.inspection_id ?? "");
    const storagePath = String(body.storage_path ?? "");

    if (!/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
      return fail("Invalid stock number.", 400);
    }

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        inspectionId
      )
    ) {
      return fail("Invalid inspection ID.", 400);
    }

    const prefix = `${stockNo}/PUSPAKOM/`;

    if (
      !storagePath.startsWith(prefix) ||
      !/^[-a-zA-Z0-9_/.]+$/.test(storagePath) ||
      storagePath.includes("..") ||
      !/^[0-9a-f-]{36}\.pdf$/i.test(
        storagePath.slice(prefix.length)
      )
    ) {
      return fail("Invalid PUSPAKOM storage path.", 400);
    }

    const { data: inspection, error: inspectionError } =
      await client
        .from("wat_puspakom_inspections")
        .select("id,stock_no,document_storage_path")
        .eq("id", inspectionId)
        .eq("stock_no", stockNo)
        .maybeSingle();

    if (inspectionError) {
      return fail(inspectionError.message, 500);
    }

    if (!inspection) {
      return fail("Inspection not found.", 404);
    }

    if (
      inspection.document_storage_path &&
      inspection.document_storage_path !== storagePath
    ) {
      return fail(
        "Inspection already has different evidence. Replacement requires a separate approval workflow.",
        409
      );
    }

    const { data: file, error: downloadError } =
      await client.storage
        .from(BUCKET)
        .download(storagePath);

    if (downloadError || !file) {
      return fail("Private evidence file not accessible.", 404);
    }

    if (file.size === 0 || file.size > MAX_SIZE) {
      return fail("Invalid evidence file size.", 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
      return fail("Evidence is not a valid PDF header.", 400);
    }

    const sha256 = createHash("sha256")
      .update(bytes)
      .digest("hex");

    const { data: userData, error: userError } =
      await client.auth.getUser();

    if (userError || !userData.user) {
      return fail("Owner session expired.", 401);
    }

    const { data, error } = await client
      .from("wat_puspakom_inspections")
      .update({
        document_storage_path: storagePath,
        document_sha256: sha256,
        document_original_filename:
          storagePath.split("/").pop(),
        document_size_bytes: bytes.length,
        document_linked_at: new Date().toISOString(),
        document_linked_by: userData.user.id,
        document_verified: false
      })
      .eq("id", inspectionId)
      .eq("stock_no", stockNo)
      .or(
        `document_storage_path.is.null,document_storage_path.eq.${storagePath}`
      )
      .select(
        "id,stock_no,document_storage_path,document_sha256,document_verified"
      )
      .maybeSingle();

    if (error) {
      return fail(error.message, 500);
    }

    if (!data) {
      return fail(
        "Evidence association was not completed.",
        409
      );
    }

    return NextResponse.json(
      {
        success: true,
        evidence: data,
        message: "Evidence linked. Verification pending."
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    console.error("PUSPAKOM_EVIDENCE_ERROR", error);

    return fail("Evidence association failed.", 500);
  }
}
