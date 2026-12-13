"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type HistoryResult = {
  year: number;
  total_events: number;
  groups: number;
  truncated: boolean;
  months: {
    month: string;
    events: number;
  }[];
  vehicles: {
    stock_no: string;
    events: number;
  }[];
  languages: {
    language: string;
    events: number;
  }[];
};

export default function AnalyticsHistoryPage() {
  const [currentYear, setCurrentYear] = useState(2026);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const actualYear = new Date().getFullYear();

    setCurrentYear(actualYear);
    setYear(actualYear);
  }, []);
  const [result, setResult] =
    useState<HistoryResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setMessage("");
    setResult(null);

    try {
      const { data } = await supabase.auth.getSession();

      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        `/api/analytics-history?year=${year}`,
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
          body.error || "Unable to load history."
        );
      }

      setResult(body);
      setMessage("Historical analytics loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load history."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Six-Year Analytics History
      </h1>

      <p className="mb-6 text-zinc-400">
        Monthly aggregated visitor events.
        Historical reports exclude individual IP addresses
        and personal identification information.
      </p>

      <div className="flex flex-wrap gap-4">
        <select
          aria-label="Reporting Year"
          value={year}
          onChange={e => {
            setYear(Number(e.target.value));
            setResult(null);
            setMessage("");
          }}
          className="rounded bg-zinc-800 p-3"
        >
          {Array.from({ length: 7 }, (_, i) =>
            currentYear - i
          ).map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load History"}
        </button>
      </div>

      {result && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-3 text-2xl font-bold">
              {result.year} Summary
            </h2>

            <p>Total Events: {result.total_events}</p>
            <p>Monthly Groups: {result.groups}</p>

            {result.truncated && (
              <p className="mt-3 text-amber-300">
                Report reached the 10,000-group limit.
              </p>
            )}
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-zinc-900 p-6">
              <h2 className="mb-5 text-xl font-bold">
                Monthly Trends
              </h2>

              {result.months.map(row => (
                <div
                  key={row.month}
                  className="flex justify-between border-b border-zinc-700 py-3"
                >
                  <span>{row.month}</span>
                  <strong>{row.events}</strong>
                </div>
              ))}

              {result.months.length === 0 && (
                <p className="text-zinc-400">
                  No historical summaries for this year.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-zinc-900 p-6">
              <h2 className="mb-5 text-xl font-bold">
                Vehicle Interest
              </h2>

              {result.vehicles.map(row => (
                <div
                  key={row.stock_no}
                  className="flex justify-between border-b border-zinc-700 py-3"
                >
                  <span>{row.stock_no}</span>
                  <strong>{row.events}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-xl font-bold">
              Language Breakdown
            </h2>

            {result.languages.map(row => (
              <p key={row.language}>
                {row.language.toUpperCase()}: {row.events}
              </p>
            ))}
          </section>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
