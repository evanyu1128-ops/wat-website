"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";

type Rotation = {
  id: string;
  started_at: string;
  completed_at: string | null;
  cutoff_month: string;
  source_events: number;
  summary_events: number;
  groups_written: number;
  status: string;
};

export default function AnalyticsRotationPage() {
  const [rows, setRows] = useState<Rotation[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function token() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  async function load() {
    setBusy(true);
    setMessage("");

    try {
      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/analytics-rotation", {
        headers: {
          Authorization: `Bearer ${accessToken}`
        },
        cache: "no-store"
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Unable to load rotations."
        );
      }

      setRows(result.rotations ?? []);

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load rotations."
      );
    } finally {
      setBusy(false);
    }
  }

  async function runRotation() {
    if (!window.confirm(
      "Run verified monthly analytics aggregation?\n\n" +
      "No source events will be deleted."
    )) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/analytics-rotation", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Rotation failed."
        );
      }

      setMessage(
        "Monthly aggregation verified. No source events deleted."
      );

      await load();

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to run rotation."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Analytics Monthly Rotation
      </h1>

      <p className="mb-6 text-zinc-400">
        Aggregates completed months older than 12 months.
        Repeated runs return the existing verified result when totals match.
        Source and summary totals are reconciled before acceptance.
        Automatic deletion remains disabled.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={load}
          disabled={busy}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          Load Rotation History
        </button>

        <button
          type="button"
          onClick={runRotation}
          disabled={busy}
          className="rounded bg-green-600 px-6 py-3 disabled:opacity-50"
        >
          Run Verified Aggregation
        </button>
      </div>

      <section className="mt-8 space-y-4">
        {rows.map(row => (
          <div
            key={row.id}
            className="rounded-xl bg-zinc-900 p-6"
          >
            <p className="font-bold">
              Status: {row.status}
            </p>

            <p>Cutoff: {row.cutoff_month}</p>
            <p>Source Events: {row.source_events}</p>
            <p>Summary Events: {row.summary_events}</p>
            <p>Monthly Groups: {row.groups_written}</p>
            <p>Started: {row.started_at}</p>
            <p>Completed: {row.completed_at || "N/A"}</p>
          </div>
        ))}
      </section>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
