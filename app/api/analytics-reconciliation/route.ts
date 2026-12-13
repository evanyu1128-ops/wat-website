import { connection, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getOwnerClient } from "../../../lib/owner-auth";

export async function GET(request: Request) {
  await connection();

  const owner = await getOwnerClient(request);

  if (!owner) {
    return NextResponse.json(
      {
        success: false,
        error: "Owner authorization required."
      },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" }
      }
    );
  }

  const secret = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret?.startsWith("sb_secret_") || !url) {
    return NextResponse.json(
      {
        success: false,
        error: "Reconciliation service unavailable."
      },
      { status: 503 }
    );
  }

  const trusted = createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { data, error } = await trusted.rpc(
    "wat_analytics_monthly_reconciliation"
  );

  if (error) {
    console.error(
      "ANALYTICS_RECONCILIATION_ERROR",
      error.code
    );

    return NextResponse.json(
      {
        success: false,
        error: "Monthly reconciliation failed."
      },
      { status: 500 }
    );
  }

  const months = data ?? [];

  const mismatches = months.filter(
    (row: { integrity_status: string }) =>
      row.integrity_status !== "MATCH"
  );

  return NextResponse.json(
    {
      success: true,
      months,
      months_checked: months.length,
      mismatches: mismatches.length,
      reconciled: mismatches.length === 0,
      deletion_allowed: false,
      message:
        "Read-only reconciliation completed. No records deleted."
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}
