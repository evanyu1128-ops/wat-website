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

    const inspectionId = String(body.inspection_id ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        inspectionId
      )
    ) {
      return fail("Invalid inspection ID.", 400);
    }

    const { data: inspection, error: inspectionError } =
      await client
        .from("wat_puspakom_inspections")
        .select(`
          id,
          stock_no,
          document_storage_path,
          document_sha256,
          document_size_bytes,
          document_original_filename,
          document_verified
        `)
        .eq("id", inspectionId)
        .maybeSingle();

    if (inspectionError) {
      return fail(inspectionError.message, 500);
    }

    if (!inspection) {
      return fail("Inspection not found.", 404);
    }

    if (inspection.document_verified === true) {
      return fail(
        "Already verified evidence requires a separate controlled review workflow.",
        409
      );
    }

    const path = inspection.document_storage_path;
    const expectedHash = inspection.document_sha256;

    if (!path || !expectedHash) {
      return fail("No linked evidence or SHA-256.", 400);
    }

    if (
      !path.startsWith(`${inspection.stock_no}/PUSPAKOM/`) ||
      path.includes("..") ||
      !/^[0-9a-f-]{36}\.pdf$/i.test(path.split("/").pop() ?? "")
    ) {
      return fail("Invalid private evidence path.", 400);
    }

    const { data: existing, error: existingError } =
      await client
        .from("wat_evidence_security")
        .select("id,storage_path,expected_sha256")
        .eq("inspection_id", inspectionId)
        .maybeSingle();

    if (existingError) {
      return fail(existingError.message, 500);
    }

    if (
      existing &&
      (
        existing.storage_path !== path ||
        existing.expected_sha256 !== expectedHash
      )
    ) {
      return fail(
        "Evidence identity changed. Manual security review required.",
        409
      );
    }

    const { data: file, error: downloadError } =
      await client.storage
        .from(BUCKET)
        .download(path);

    if (downloadError || !file) {
      return fail("Private evidence unavailable.", 404);
    }

    if (file.size <= 0 || file.size > MAX_SIZE) {
      return fail("Invalid evidence size.", 400);
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
      return fail("Invalid PDF header.", 400);
    }

    const calculatedHash = createHash("sha256")
      .update(bytes)
      .digest("hex");

    const sizeMatches =
      inspection.document_size_bytes == null ||
      Number(inspection.document_size_bytes) === bytes.length;

    const integrityPass =
      calculatedHash === expectedHash &&
      sizeMatches;

    const updates = {
      inspection_id: inspection.id,
      stock_no: inspection.stock_no,
      storage_path: path,
      original_filename:
        inspection.document_original_filename ||
        path.split("/").pop(),
      expected_sha256: expectedHash,
      calculated_sha256: calculatedHash,
      file_size_bytes: bytes.length,
      integrity_status: integrityPass ? "PASS" : "FAIL",
      malware_scan_status: "PENDING",
      review_status: "BLOCKED",
      integrity_checked_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await client
      .from("wat_evidence_security")
      .upsert(updates, {
        onConflict: "inspection_id"
      })
      .select(`
        inspection_id,
        stock_no,
        integrity_status,
        malware_scan_status,
        review_status,
        expected_sha256,
        calculated_sha256,
        file_size_bytes,
        integrity_checked_at
      `)
      .single();

    if (error) {
      return fail(error.message, 500);
    }

    return NextResponse.json(
      {
        success: true,
        evidence_security: data,
        approval_allowed: false,
        message: integrityPass
          ? "Integrity PASS. Malware scan pending. Approval blocked."
          : "Integrity FAIL. Approval blocked."
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    console.error("EVIDENCE_INTEGRITY_ERROR", error);

    return fail("Integrity verification failed.", 500);
  }
}
