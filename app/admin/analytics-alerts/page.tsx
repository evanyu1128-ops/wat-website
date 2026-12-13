"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type AlertResult = {
  scheduler: {
    job_id: number;
    job_name: string;
    schedule: string;
    active: boolean;
    health_status: string;
    last_run_status: string | null;
    last_run_at: string | null;
    last_success_at: string | null;
    last_failure_at: string | null;
    last_error: string | null;
    next_expected_at: string | null;
  };
  alert: {
    severity: string;
    code: string;
    title: string;
    message: string;
    attention_required: boolean;
  };
  automatic_deletion: boolean;
  checked_at: string;
};

export default function AnalyticsAlertsPage() {
  const [result, setResult] =
    useState<AlertResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // WAT_ALERT_AUTO_REFRESH_V1
  const requestInProgress = useRef(false);
  const mounted = useRef(false);


  async function load() {
    if (requestInProgress.current) return;

    requestInProgress.current = true;
    setLoading(true);
    setMessage("");

    try {
      const { data } = await supabase.auth.getSession();

      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/analytics-alerts",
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
          body.error || "Unable to load alerts."
        );
      }

      if (mounted.current) {
        setResult(body);
        setMessage("Scheduler alert status refreshed.");
      }

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load alerts."
      );
    } finally {
      requestInProgress.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  }


  // WAT_MONITORING_VISIBILITY_V2
  useEffect(() => {
    mounted.current = true;

    let timer: number | null = null;

    function stopPolling() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startPolling() {
      stopPolling();

      if (document.visibilityState !== "visible") {
        return;
      }

      void load();

      timer = window.setInterval(() => {
        if (
          document.visibilityState === "visible" &&
          !requestInProgress.current
        ) {
          void load();
        }
      }, 60000);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else {
        startPolling();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    startPolling();

    return () => {
      mounted.current = false;
      stopPolling();

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  function formatDate(value: string | null) {
    if (!value) return "Not recorded";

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
        Analytics Scheduler Alerts
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only monitoring of monthly aggregation.
        Monitoring refreshes every 60 seconds while this page is visible.
        Refresh pauses when the browser tab is hidden.
        Email notifications are not enabled.
      </p>

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Check Alerts"}
        </button>

        <Link
          href="/admin/analytics-scheduler-health"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Scheduler Health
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
          Retention
        </Link>

        <Link
          href="/admin/analytics-rotation"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Rotation History
        </Link>

      </div>

      {result && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">

            <p className="text-sm text-zinc-400">
              Current Alert Severity
            </p>

            <h2
              className={
                "mt-3 text-2xl font-bold " +
                (
                  result.alert.severity === "CRITICAL"
                    ? "text-red-400"
                    : result.alert.severity === "WARNING"
                    ? "text-amber-300"
                    : "text-green-400"
                )
              }
            >
              {result.alert.severity}
            </h2>

            <h3 className="mt-4 text-xl font-bold">
              {result.alert.title}
            </h3>

            <p className="mt-3 text-zinc-300">
              {result.alert.message}
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">

              <p>
                Scheduler: {result.scheduler.job_name}
              </p>

              <p>
                Enabled: {result.scheduler.active ? "YES" : "NO"}
              </p>

              <p>
                Health: {result.scheduler.health_status}
              </p>

              <p>
                Schedule: {result.scheduler.schedule}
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
                Checked: {formatDate(result.checked_at)}
              </p>

            </div>

            {result.scheduler.last_error && (
              <div className="mt-6 rounded bg-red-950 p-4">
                <p className="font-bold text-red-300">
                  Last Error
                </p>

                <p className="mt-2 break-words">
                  {result.scheduler.last_error}
                </p>
              </div>
            )}

          </section>

          {result.alert.attention_required && (
            <div
              role="alert"
              className="mt-6 rounded border border-red-700 bg-red-950 p-5 text-red-200"
            >
              Action required: Review the latest Supabase Cron execution.
            </div>
          )}

          <p className="mt-6 font-bold text-yellow-300">
            Automatic Analytics Deletion: DISABLED
          </p>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>

    </main>
  );
}
