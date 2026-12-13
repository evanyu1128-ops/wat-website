"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Tier = "RECENT" | "ARCHIVE";

type Result = {
  tier: Tier;
  start: string;
  end: string;
  summary: {
    total_events: number;
    home_views: number;
    inventory_views: number;
    vehicle_views: number;
    english_events: number;
    malay_events: number;
    malaysia_events: number;
    unknown_location_events: number;
  };
};

export default function AnalyticsTiersPage() {
  const [tier, setTier] = useState<Tier>("RECENT");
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
        `/api/analytics-tiers?tier=${tier}`,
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
          body.error || "Unable to load analytics."
        );
      }

      setResult(body);
      setMessage("Analytics loaded successfully.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }

  const cards = result
    ? [
        ["Total Events", result.summary.total_events],
        ["Homepage Views", result.summary.home_views],
        ["Inventory Views", result.summary.inventory_views],
        ["Vehicle Views", result.summary.vehicle_views],
        ["English Events", result.summary.english_events],
        ["Malay Events", result.summary.malay_events],
        ["Malaysia Events", result.summary.malaysia_events],
        [
          "Unknown Locations",
          result.summary.unknown_location_events
        ]
      ]
    : [];

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        WAT Analytics Rotation
      </h1>

      <p className="mb-6 text-zinc-400">
        Recent: 0–6 months. Archive: 6–12 months.
        Historical reports contain monthly summaries.
        Counts represent events, not unique visitors.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            setTier("RECENT");
            setResult(null);
          }}
          className={
            "rounded px-5 py-3 " +
            (tier === "RECENT"
              ? "bg-blue-600"
              : "bg-zinc-800")
          }
        >
          Recent 6 Months
        </button>

        <button
          type="button"
          onClick={() => {
            setTier("ARCHIVE");
            setResult(null);
          }}
          className={
            "rounded px-5 py-3 " +
            (tier === "ARCHIVE"
              ? "bg-blue-600"
              : "bg-zinc-800")
          }
        >
          Previous 6 Months
        </button>

        <Link
          href="/admin/analytics-history"
          className="rounded bg-zinc-700 px-5 py-3"
        >
          Six-Year History
        </Link>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-green-600 px-5 py-3 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load Analytics"}
        </button>
      </div>

      {result && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="text-2xl font-bold">
              {result.tier === "RECENT"
                ? "Recent Analytics"
                : "Archived Analytics"}
            </h2>

            <p className="mt-3 text-sm text-zinc-400">
              From: {result.start}
            </p>

            <p className="text-sm text-zinc-400">
              Until: {result.end}
            </p>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl bg-zinc-900 p-6"
              >
                <p className="text-sm text-zinc-400">
                  {label}
                </p>

                <p className="mt-3 text-3xl font-bold">
                  {value}
                </p>
              </div>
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
