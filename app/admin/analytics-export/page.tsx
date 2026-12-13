"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";

type Location = {
  country_code: string;
  region_code: string;
  city: string;
  views: number;
};

type State = {
  state: string;
  views: number;
};

type City = {
  state: string;
  city: string;
  views: number;
};

type VehicleLocation = {
  stock_no: string;
  state: string;
  city: string;
  views: number;
};

type AnalyticsResult = {
  success: boolean;
  period_days: number;
  truncated: boolean;
  locations: Location[];
  states: State[];
  cities: City[];
  vehicle_locations: VehicleLocation[];
};

function csvEscape(value: unknown): string {
  const text = String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
}

function createCsv(
  headers: string[],
  rows: unknown[][]
): string {
  return [
    headers.map(csvEscape).join(","),
    ...rows.map(row =>
      row.map(csvEscape).join(",")
    )
  ].join("\r\n");
}

function downloadCsv(
  filename: string,
  headers: string[],
  rows: unknown[][]
) {
  const csv = createCsv(headers, rows);

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AnalyticsExportPage() {
  const [result, setResult] =
    useState<AnalyticsResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setMessage("");
    setResult(null);

    try {
      const { data } =
        await supabase.auth.getSession();

      const token = data.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/owner-analytics",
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

  function exportStates() {
    if (!result) return;

    downloadCsv(
      "WAT_Malaysian_State_Analytics.csv",
      ["State", "Events"],
      result.states.map(row => [
        row.state,
        row.views
      ])
    );
  }

  function exportCities() {
    if (!result) return;

    downloadCsv(
      "WAT_Malaysian_City_Analytics.csv",
      ["State", "City", "Events"],
      result.cities.map(row => [
        row.state,
        row.city,
        row.views
      ])
    );
  }

  function exportVehicleInterest() {
    if (!result) return;

    downloadCsv(
      "WAT_Vehicle_Interest_By_Location.csv",
      ["Stock Number", "State", "City", "Views"],
      result.vehicle_locations.map(row => [
        row.stock_no,
        row.state,
        row.city,
        row.views
      ])
    );
  }

  function exportAllLocations() {
    if (!result) return;

    downloadCsv(
      "WAT_All_Visitor_Locations.csv",
      ["Country", "Region", "City", "Events"],
      result.locations.map(row => [
        row.country_code,
        row.region_code,
        row.city,
        row.views
      ])
    );
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Geographic Analytics Export
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only geographic reporting.
        No IP addresses, NRIC numbers or
        driving licence numbers are exported.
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
          <div className="mt-8 rounded-xl bg-zinc-900 p-6">
            <p>
              Reporting period:
              {" "}
              {result.period_days} days
            </p>

            <p>
              State groups:
              {" "}
              {result.states.length}
            </p>

            <p>
              City groups:
              {" "}
              {result.cities.length}
            </p>

            <p>
              Vehicle-location groups:
              {" "}
              {result.vehicle_locations.length}
            </p>

            {result.truncated && (
              <p className="mt-4 text-amber-300">
                Warning: The source report is limited
                to 10,000 events. Exports may be incomplete.
              </p>
            )}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              ["Export Malaysian States", exportStates],
              ["Export Malaysian Cities", exportCities],
              ["Export Vehicle Interest", exportVehicleInterest],
              ["Export All Locations", exportAllLocations]
            ].map(([label, action]) => (
              <button
                key={String(label)}
                type="button"
                onClick={action as () => void}
                className="rounded bg-green-600 px-6 py-4 font-bold"
              >
                {String(label)}
              </button>
            ))}
          </div>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
