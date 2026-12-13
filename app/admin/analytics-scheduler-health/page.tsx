"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Scheduler = {
  job_id: number;
  job_name: string;
  schedule: string;
  job_active: boolean;
  last_run_status: string | null;
  last_run_at: string | null;
  last_success_at: string | null;
  last_failure_at: string | null;
  last_error: string | null;
  next_expected_at: string | null;
  health_status: string;
};

type Result = {
  scheduler: Scheduler;
  healthy: boolean;
  awaiting_first_run: boolean;
  attention_required: boolean;
  automatic_deletion: boolean;
  monitoring_checked_at: string;
};

export default function AnalyticsSchedulerHealthPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    if (loading) return;

    setLoading(true);
    setResult(null);
    setMessage("");

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) {
        throw new Error("Unable to validate owner session.");
      }

      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/analytics-scheduler-health",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const body = await response.json();

      if (!response.ok || !body.success) {
        throw new Error(
          body.error || "Unable to load scheduler health."
        );
      }

      setResult(body);
      setMessage("Scheduler health loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load scheduler health."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "Not yet recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Unavailable";
    }

    return date.toLocaleString("en-MY", {
      timeZone: "Asia/Kuala_Lumpur",
      dateStyle: "medium",
      timeStyle: "short"
    }) + " MYT";
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">

      <h1 className="mb-5 text-4xl font-bold">
        Analytics Scheduler Health
      </h1>

      <p className="mb-6 text-zinc-400">
        Live Supabase Cron monitoring.
        Monthly aggregation runs on the first day
        of each month at 03:00 UTC.
        Automatic deletion remains disabled.
      </p>

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Check Scheduler Health"}
        </button>


        <Link
          href="/admin/analytics-alerts"
          className="rounded bg-red-800 px-6 py-3"
        >
          Scheduler Alerts
        </Link>

        <Link
          href="/admin/analytics-rotation"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Rotation History
        </Link>

        <Link
          href="/admin/analytics-reconciliation"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Reconciliation
        </Link>

        <Link
          href="/admin/analytics-tiers"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Analytics Retention
        </Link>
      </div>

      {result && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">

            <h2 className="mb-5 text-2xl font-bold">
              Scheduler Status
            </h2>

            <p
              className={
                "mb-6 text-xl font-bold " +
                (
                  result.healthy
                    ? "text-green-400"
                    : result.attention_required
                    ? "text-red-400"
                    : "text-amber-300"
                )
              }
            >
              {result.scheduler.health_status}
            </p>

            <div className="grid gap-4 md:grid-cols-2">

              <p>Job ID: {result.scheduler.job_id}</p>

              <p>Job: {result.scheduler.job_name}</p>

              <p>Schedule: {result.scheduler.schedule}</p>

              <p>
                Enabled:{" "}
                {result.scheduler.job_active ? "YES" : "NO"}
              </p>

              <p>
                Last Run:{" "}
                {formatDate(result.scheduler.last_run_at)}
              </p>

              <p>
                Last Status:{" "}
                {result.scheduler.last_run_status || "Not yet run"}
              </p>

              <p>
                Last Success:{" "}
                {formatDate(result.scheduler.last_success_at)}
              </p>

              <p>
                Last Failure:{" "}
                {formatDate(result.scheduler.last_failure_at)}
              </p>

              <p>
                Next Expected:{" "}
                {formatDate(result.scheduler.next_expected_at)}
              </p>

              <p>
                Monitoring Checked:{" "}
                {formatDate(result.monitoring_checked_at)}
              </p>

            </div>

            {result.scheduler.last_error && (
              <div className="mt-6 rounded bg-red-950 p-4">
                <p className="font-bold text-red-300">
                  Last Recorded Error
                </p>

                <p className="mt-2 break-words">
                  {result.scheduler.last_error}
                </p>
              </div>
            )}
          </section>

          {result.attention_required && (
            <div
              role="alert"
              className="mt-6 rounded border border-red-700 bg-red-950 p-5 text-red-200"
            >
              Scheduler requires attention.
              Check the latest Supabase Cron execution logs.
            </div>
          )}

          {result.awaiting_first_run && (
            <div className="mt-6 rounded bg-amber-950 p-5 text-amber-200">
              Scheduler is enabled and awaiting its first
              scheduled execution.
            </div>
          )}

          <p className="mt-6 font-bold text-yellow-300">
            Automatic analytics deletion: DISABLED
          </p>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
