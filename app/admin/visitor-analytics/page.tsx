"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";

type Result = {
  period_days: number;
  events_included: number;
  truncated: boolean;
  summary: {
    home_views: number;
    inventory_views: number;
    vehicle_views: number;
    english_events: number;
    malay_events: number;
  };
  vehicles: {
    stock_no: string;
    views: number;
  }[];
  geography_summary: {
    malaysia_events: number;
    international_events: number;
    unknown_location_events: number;
  };
  states: {
    state: string;
    views: number;
  }[];
  cities: {
    state: string;
    city: string;
    views: number;
  }[];
  vehicle_locations: {
    stock_no: string;
    state: string;
    city: string;
    views: number;
  }[];

};

export default function VisitorAnalyticsPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setMessage("");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/owner-analytics", {
        headers: {
          Authorization: `Bearer ${token}`
        },
        cache: "no-store"
      });

      const body = await response.json();

      if (!response.ok || !body.success) {
        throw new Error(
          body.error || "Unable to load analytics."
        );
      }

      setResult(body);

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

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Visitor & Vehicle Interest Analytics
      </h1>

      <p className="mb-6 text-zinc-400">
        Aggregated page-view events for the last 30 days.
        No personal identifiers or IP addresses are stored.
        Counts are events, not unique visitors.
      </p>

      <button
        type="button"
        onClick={load}
        disabled={loading}
        className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
      >
        {loading ? "Loading..." : "Load Analytics"}
      </button>

      {result && (
        <>
          <section className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Homepage Views", result.summary.home_views],
              ["Inventory Views", result.summary.inventory_views],
              ["Vehicle Views", result.summary.vehicle_views],
              ["English Events", result.summary.english_events],
              ["Malay Events", result.summary.malay_events]
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl bg-zinc-900 p-6"
              >
                <p className="text-zinc-400">{label}</p>
                <p className="mt-3 text-3xl font-bold">
                  {value}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Vehicle Interest
            </h2>

            {result.vehicles.map(vehicle => (
              <div
                key={vehicle.stock_no}
                className="flex justify-between border-b border-zinc-700 py-3"
              >
                <span>{vehicle.stock_no}</span>
                <strong>{vehicle.views} views</strong>
              </div>
            ))}

            {result.vehicles.length === 0 && (
              <p>No vehicle-view events recorded yet.</p>
            )}
          </section>


          {/* WAT_GEO_DASHBOARD_V3 */}
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Malaysian Visitor Geography
            </h2>

            <p className="mb-5 text-sm text-zinc-400">
              Approximate IP-derived locations.
              Counts represent events, not unique visitors.
            </p>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                [
                  "Malaysia Events",
                  result.geography_summary.malaysia_events
                ],
                [
                  "International Events",
                  result.geography_summary.international_events
                ],
                [
                  "Unknown Location",
                  result.geography_summary.unknown_location_events
                ]
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="rounded bg-zinc-800 p-5"
                >
                  <p className="text-sm text-zinc-400">
                    {label}
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-zinc-900 p-6">
              <h2 className="mb-5 text-2xl font-bold">
                Visits by Malaysian State
              </h2>

              {result.states.map(row => (
                <div
                  key={row.state}
                  className="flex justify-between gap-4 border-b border-zinc-700 py-3"
                >
                  <span>{row.state}</span>
                  <strong>{row.views}</strong>
                </div>
              ))}

              {result.states.length === 0 && (
                <p className="text-zinc-400">
                  No Malaysian geographic data yet.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-zinc-900 p-6">
              <h2 className="mb-5 text-2xl font-bold">
                Visits by City
              </h2>

              {result.cities.map(row => (
                <div
                  key={`${row.state}:${row.city}`}
                  className="flex justify-between gap-4 border-b border-zinc-700 py-3"
                >
                  <span>
                    {row.city}, {row.state}
                  </span>
                  <strong>{row.views}</strong>
                </div>
              ))}

              {result.cities.length === 0 && (
                <p className="text-zinc-400">
                  No city-level data yet.
                </p>
              )}
            </div>
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Vehicle Interest by Location
            </h2>

            {result.vehicle_locations.map(row => (
              <div
                key={`${row.stock_no}:${row.state}:${row.city}`}
                className="flex flex-wrap justify-between gap-4 border-b border-zinc-700 py-3"
              >
                <span>
                  {row.stock_no} | {row.city}, {row.state}
                </span>
                <strong>{row.views} views</strong>
              </div>
            ))}

            {result.vehicle_locations.length === 0 && (
              <p className="text-zinc-400">
                No geographically attributed vehicle views yet.
              </p>
            )}
          </section>

          {result.truncated && (
            <p className="mt-5 text-amber-300">
              Reporting is limited to the latest 10,000 events.
            </p>
          )}
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
