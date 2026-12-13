import { connection, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getOwnerClient } from "../../../lib/owner-auth";
import { classifySchedulerHealth } from "../../../lib/analytics-alerts";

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
    return fail("Analytics alert service unavailable.", 503);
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
    console.error("ANALYTICS_ALERT_RPC_ERROR", error.code);

    return fail("Unable to retrieve scheduler health.", 500);
  }

  const scheduler = Array.isArray(data)
    ? data[0]
    : null;

  if (!scheduler) {
    return fail("Scheduler health unavailable.", 500);
  }

  const alert = classifySchedulerHealth(
    scheduler.health_status,
    scheduler.job_active === true
  );

  return NextResponse.json(
    {
      success: true,
      scheduler: {
        job_id: scheduler.job_id,
        job_name: scheduler.job_name,
        schedule: scheduler.schedule,
        active: scheduler.job_active,
        health_status: scheduler.health_status,
        last_run_status: scheduler.last_run_status,
        last_run_at: scheduler.last_run_at,
        last_success_at: scheduler.last_success_at,
        last_failure_at: scheduler.last_failure_at,
        last_error: scheduler.last_error,
        next_expected_at: scheduler.next_expected_at
      },
      alert,
      attention_required: alert.attention_required,
      automatic_deletion: false,
      checked_at: new Date().toISOString()
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
