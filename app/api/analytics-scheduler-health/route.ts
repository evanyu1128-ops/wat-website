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
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}

export async function GET(request: Request) {
  await connection();

  const owner = await getOwnerClient(request);

  if (!owner) {
    return fail("Owner authorization required.", 401);
  }

  const secret = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret?.startsWith("sb_secret_") || !url) {
    return fail("Scheduler monitoring unavailable.", 503);
  }

  const trusted = createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { data, error } = await trusted.rpc(
    "wat_analytics_scheduler_health"
  );

  if (error) {
    console.error(
      "WAT_SCHEDULER_HEALTH_ERROR",
      error.code
    );

    return fail("Unable to retrieve scheduler health.", 500);
  }

  const scheduler = Array.isArray(data)
    ? data[0]
    : null;

  if (!scheduler) {
    return fail("Scheduler health record missing.", 500);
  }

  const healthy = scheduler.health_status === "HEALTHY";

  const awaiting =
    scheduler.health_status === "AWAITING_FIRST_RUN";

  const running =
    scheduler.health_status === "RUNNING";

  return NextResponse.json(
    {
      success: true,
      scheduler,
      healthy,
      awaiting_first_run: awaiting,
      attention_required:
        !healthy && !awaiting && !running,
      automatic_deletion: false,
      monitoring_checked_at: new Date().toISOString()
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
