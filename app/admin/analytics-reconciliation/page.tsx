"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Month = {
  month_start: string;
  source_events: number;
  summary_events: number;
  difference: number;
  integrity_status: string;
};

type Result = {
  months: Month[];
  months_checked: number;
  mismatches: number;
  reconciled: boolean;
};

export default function AnalyticsReconciliationPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setResult(null);
    setMessage("");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/analytics-reconciliation",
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
          body.error || "Unable to reconcile analytics."
        );
      }

      setResult(body);
      setMessage("Read-only reconciliation completed.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Reconciliation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Analytics Monthly Reconciliation
      </h1>

      <p className="mb-6 text-zinc-400">
        Compares raw historical events with monthly summaries.
        No records are deleted or modified.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Verify Monthly Totals"}
        </button>

        <Link
          href="/admin/analytics-rotation"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Rotation History
        </Link>
      </div>

      {result && (
        <>
          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["Months Checked", result.months_checked],
              ["Mismatches", result.mismatches],
              [
                "Status",
                result.reconciled ? "MATCH" : "MISMATCH"
              ]
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl bg-zinc-900 p-6"
              >
                <p className="text-zinc-400">{label}</p>
                <p className="mt-3 text-2xl font-bold">
                  {value}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-8 space-y-3">
            {result.months.map(row => (
              <div
                key={row.month_start}
                className="rounded-xl bg-zinc-900 p-5"
              >
                <p className="font-bold">
                  {row.month_start}: {row.integrity_status}
                </p>

                <p>Source: {row.source_events}</p>
                <p>Summary: {row.summary_events}</p>
                <p>Difference: {row.difference}</p>
              </div>
            ))}
          </section>

          {result.months_checked === 0 && (
            <p className="mt-8 text-zinc-400">
              No historical months require reconciliation yet.
            </p>
          )}

          <p className="mt-6 font-bold text-yellow-300">
            Automatic deletion remains disabled.
          </p>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
