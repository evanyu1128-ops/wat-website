import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return NextResponse.json(
      {
        success: false,
        error: "Owner authorization required."
      },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );
  }

  const inspectionId = new URL(request.url)
    .searchParams.get("inspection_id");

  if (
    !inspectionId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      inspectionId
    )
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Valid inspection ID required."
      },
      { status: 400 }
    );
  }

  const [securityResult, auditResult, inspectionResult] =
    await Promise.all([
      client
        .from("wat_evidence_security")
        .select(`
          inspection_id,
          stock_no,
          storage_path,
          integrity_status,
          malware_scan_status,
          review_status,
          scanner_name,
          scanner_version,
          scanned_at,
          expected_sha256,
          calculated_sha256,
          file_size_bytes
        `)
        .eq("inspection_id", inspectionId)
        .maybeSingle(),

      client
        .from("wat_evidence_scan_audit")
        .select(`
          id,
          inspection_id,
          stock_no,
          scan_result,
          scanner_name,
          scanner_version,
          file_size_bytes,
          sha256,
          scanned_at
        `)
        .eq("inspection_id", inspectionId)
        .order("scanned_at", {
          ascending: false
        })
        .limit(100),

      client
        .from("wat_puspakom_inspections")
        .select(`
          id,
          stock_no,
          inspection_result,
          document_verified,
          document_storage_path
        `)
        .eq("id", inspectionId)
        .maybeSingle()
    ]);

  if (
    securityResult.error ||
    auditResult.error ||
    inspectionResult.error
  ) {
    console.error("EVIDENCE_HISTORY_QUERY_ERROR", {
      security: securityResult.error?.code,
      audit: auditResult.error?.code,
      inspection: inspectionResult.error?.code
    });

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load evidence security history."
      },
      { status: 500 }
    );
  }

  const security = securityResult.data;
  const inspection = inspectionResult.data;
  const history = auditResult.data ?? [];

  if (
    !security ||
    !inspection ||
    security.stock_no !== inspection.stock_no ||
    security.storage_path !== inspection.document_storage_path
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Evidence record not found or inconsistent."
      },
      { status: 404 }
    );
  }

  const latest = history[0] ?? null;

  const hashesMatch =
    security.expected_sha256 ===
      security.calculated_sha256;

  const latestMatches =
    latest !== null &&
    latest.scan_result === security.malware_scan_status &&
    latest.sha256 === security.expected_sha256 &&
    latest.file_size_bytes === security.file_size_bytes &&
    latest.scanned_at === security.scanned_at;

  const ageHours = security.scanned_at
    ? (Date.now() -
        new Date(security.scanned_at).getTime()) / 3600000
    : null;

  // Operational freshness threshold only.
  // This is not a guarantee that signatures remain current.
  const recent =
    ageHours !== null &&
    Number.isFinite(ageHours) &&
    ageHours >= 0 &&
    ageHours <= 24;

  const readyForManualReview =
    security.integrity_status === "PASS" &&
    hashesMatch &&
    security.malware_scan_status === "CLEAN" &&
    latestMatches &&
    recent;

  return NextResponse.json(
    {
      success: true,
      inspection,
      security,
      audit: history,
      audit_count: history.length,
      latest_audit_matches: latestMatches,
      hashes_match: hashesMatch,
      scan_age_hours:
        ageHours === null || !Number.isFinite(ageHours)
          ? null
          : Math.round(ageHours * 100) / 100,
      scan_recent: recent,
      ready_for_manual_review: readyForManualReview,
      approval_allowed: false,
      review_status: security.review_status
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
