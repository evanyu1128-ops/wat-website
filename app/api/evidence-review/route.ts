import { connection, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getOwnerClient } from "../../../lib/owner-auth";



const INSPECTION_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CHECKS = [
  "registration_matches",
  "chassis_matches",
  "engine_matches",
  "reference_matches",
  "date_matches",
  "result_matches"
] as const;

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return fail("Owner authorization required.", 401);

  const id = new URL(request.url)
    .searchParams.get("inspection_id") ?? "";

  if (!INSPECTION_ID.test(id)) {
    return fail("Invalid inspection ID.", 400);
  }

  const [inspection, security, history] = await Promise.all([
    client
      .from("wat_puspakom_inspections")
      .select(`
        id,
        stock_no,
        inspection_type,
        inspection_result,
        inspection_date,
        inspection_reference,
        inspection_decision_number,
        document_storage_path,
        document_verified
      `)
      .eq("id", id)
      .maybeSingle(),

    client
      .from("wat_evidence_security")
      .select(`
        inspection_id,
        integrity_status,
        malware_scan_status,
        review_status,
        expected_sha256,
        storage_path,
        scanned_at
      `)
      .eq("inspection_id", id)
      .maybeSingle(),

    client
      .from("wat_evidence_reviews")
      .select(`
        id,
        review_decision,
        review_notes,
        reviewed_at,
        reviewed_by,
        registration_matches,
        chassis_matches,
        engine_matches,
        inspection_reference_matches,
        inspection_date_matches,
        inspection_result_matches
      `)
      .eq("inspection_id", id)
      .order("reviewed_at", { ascending: false })
      .limit(100)
  ]);

  if (
    inspection.error ||
    security.error ||
    history.error
  ) {
    return fail("Unable to load evidence review.", 500);
  }

  if (!inspection.data || !security.data) {
    return fail("Evidence record not found.", 404);
  }

  return NextResponse.json(
    {
      success: true,
      inspection: inspection.data,
      security: security.data,
      reviews: history.data ?? [],
      approval_allowed: false
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return fail("Owner authorization required.", 401);

  try {
    const body = await request.json();

    const id = String(body.inspection_id ?? "");
    const decision = String(body.decision ?? "");
    const notes = String(body.notes ?? "").trim();

    if (!INSPECTION_ID.test(id)) {
      return fail("Invalid inspection ID.", 400);
    }

    if (!["MATCH", "MISMATCH", "NEEDS_INFO"].includes(decision)) {
      return fail("Invalid review decision.", 400);
    }

    if (notes.length < 10 || notes.length > 5000) {
      return fail("Review notes must contain 10-5000 characters.", 400);
    }

    const checks: Record<string, boolean | null> = {};

    for (const field of CHECKS) {
      const value = body[field];

      if (
        value !== true &&
        value !== false &&
        value !== null
      ) {
        return fail(`Invalid ${field}.`, 400);
      }

      checks[field] = value;
    }

    if (
      decision === "MATCH" &&
      CHECKS.some(field => checks[field] !== true)
    ) {
      return fail(
        "MATCH requires all comparison checks to pass.",
        400
      );
    }


    // WAT_REVIEW_PHASE2_GUARD
    // MATCH cannot be recorded for an inspection that is not PASS.
    // The database trigger independently enforces this rule.

    const { data: inspection, error: inspectionError } =
      await client
        .from("wat_puspakom_inspections")
        .select("id,inspection_result,document_verified")
        .eq("id", id)
        .maybeSingle();

    if (inspectionError) {
      return fail("Unable to verify inspection status.", 500);
    }

    if (!inspection) {
      return fail("Inspection not found.", 404);
    }

    if (
      decision === "MATCH" &&
      inspection.inspection_result !== "PASS"
    ) {
      return fail(
        "MATCH is prohibited until the inspection result is PASS.",
        409
      );
    }

    if (inspection.document_verified === true) {
      return fail(
        "Already verified evidence requires a separate review process.",
        409
      );
    }

    const { data: userData, error: userError } =
      await client.auth.getUser();

    if (userError || !userData.user) {
      return fail("Owner session expired.", 401);
    }

    const secret = process.env.SUPABASE_SECRET_KEY;

    if (!secret?.startsWith("sb_secret_")) {
      return fail("Trusted review service unavailable.", 503);
    }

    const trusted = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      secret,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    const { data, error } = await trusted.rpc(
      "wat_record_evidence_review",
      {
        p_inspection_id: id,
        p_decision: decision,
        p_notes: notes,
        p_registration_matches: checks.registration_matches,
        p_chassis_matches: checks.chassis_matches,
        p_engine_matches: checks.engine_matches,
        p_reference_matches: checks.reference_matches,
        p_date_matches: checks.date_matches,
        p_result_matches: checks.result_matches,
        p_reviewer: userData.user.id
      }
    );

    if (error) {
      console.error("EVIDENCE_REVIEW_ERROR", error.code);

      return fail(
        "Review rejected by database safeguards: " +
        error.message,
        409
      );
    }

    return NextResponse.json(
      {
        success: true,
        review_id: data,
        decision,
        approval_allowed: false,
        message: "Review recorded. Evidence approval remains blocked."
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch {
    return fail("Unable to record evidence review.", 500);
  }
}
