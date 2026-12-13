import { connection, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getOwnerClient } from "../../../lib/owner-auth";

function fail(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error: message
    },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  const { data, error } = await client
    .from("wat_analytics_rotation_audit")
    .select(`
      id,
      started_at,
      completed_at,
      cutoff_month,
      source_events,
      summary_events,
      groups_written,
      status
    `)
    .order("started_at", { ascending: false })
    .limit(50);

  if (error) {
    return fail("Unable to load rotation history.", 500);
  }

  return NextResponse.json(
    {
      success: true,
      rotations: data ?? []
    },
    {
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

  const secret = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret?.startsWith("sb_secret_") || !url) {
    return fail("Rotation service unavailable.", 503);
  }

  const trusted = createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { data, error } = await trusted.rpc(
    "wat_run_analytics_rotation"
  );

  if (error) {
    console.error(
      "ANALYTICS_ROTATION_ERROR",
      error.code,
      error.message
    );

    return fail("Analytics rotation failed.", 500);
  }

  const result = Array.isArray(data)
    ? data[0]
    : null;

  if (
    !result ||
    result.status !== "VERIFIED" ||
    result.source_events !== result.summary_events
  ) {
    return fail("Rotation verification failed.", 500);
  }

  return NextResponse.json(
    {
      success: true,
      rotation: result,
      deletion_performed: false,
      message:
        "Monthly aggregation verified. No source events deleted."
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}
