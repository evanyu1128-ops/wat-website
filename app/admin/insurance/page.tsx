"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const OPTIONS: Record<string, string[]> = {
  insurance_type: ["CONVENTIONAL", "TAKAFUL"],
  coverage_type: ["COMPREHENSIVE", "TPFT", "THIRD_PARTY"],
  sum_insured_type: ["AGREED_VALUE", "MARKET_VALUE"],
  ncd_percent: ["0", "25", "30", "38.33", "45", "55"],
  payment_status: ["PENDING", "PAID", "CANCELLED"],
  renewal_status: ["NOT_DUE", "DUE", "RENEWED", "EXPIRED"]
};

const FIELDS: [string, string, string][] = [
  ["provider", "Insurance / Takaful Provider", "text"],
  ["insurance_type", "Insurance Type", "select"],
  ["product_name", "Product Name", "text"],
  ["policy_number", "Policy Number", "text"],
  ["cover_note_number", "Cover Note Number", "text"],
  ["coverage_type", "Coverage Type", "select"],
  ["sum_insured_type", "Sum Insured Type", "select"],
  ["sum_insured", "Sum Insured (RM)", "number"],
  ["ncd_percent", "NCD (%)", "select"],
  ["basic_premium", "Basic Premium (RM)", "number"],
  ["gross_premium", "Gross Premium (RM)", "number"],
  ["total_premium", "Total Premium (RM)", "number"],
  ["compulsory_excess", "Compulsory Excess (RM)", "number"],
  ["voluntary_excess", "Voluntary Excess (RM)", "number"],
  ["windscreen_sum_insured", "Windscreen Sum Insured (RM)", "number"],
  ["policy_start_date", "Policy Start Date", "date"],
  ["policy_expiry_date", "Policy Expiry Date", "date"],
  ["payment_status", "Payment Status", "select"],
  ["renewal_status", "Renewal Status", "select"],
  ["internal_notes", "Internal Notes", "text"]
];

export default function InsurancePage() {
  const [stockNo, setStockNo] = useState("STK006");

  const [vehicles, setVehicles] = useState<
    { stock_no: string; make: string; model: string }[]
  >([]);

  const [form, setForm] = useState<Record<string, string>>({});
  const [floodCover, setFloodCover] = useState(false);
  const [windscreenCover, setWindscreenCover] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingVehicle, setLoadingVehicle] = useState(false);


  async function loadVehicles() {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session?.access_token) {
      setMessage("Owner login required.");
      return;
    }

    const { data, error } = await supabase
      .from("vehicles_inventory")
      .select("stock_no,make,model")
      .order("stock_no");

    if (error) {
      setMessage("Unable to load vehicles: " + error.message);
      return;
    }

    setVehicles(data ?? []);
  }

  async function token() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  async function load() {
    setMessage("");
    setLoadingVehicle(true);

    const accessToken = await token();

    if (!accessToken) {
      setMessage("Please sign in as OWNER.");
      setLoadingVehicle(false);
      return;
    }

    try {
      const response = await fetch(
        `/api/vehicle-insurance?stock_no=${encodeURIComponent(stockNo)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          cache: "no-store"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to load insurance.");
      }

      const record = result.insurance;

      const values: Record<string, string> = {};

      for (const [field] of FIELDS) {
        values[field] = record?.[field] == null
          ? ""
          : String(record[field]);
      }

      setForm(values);
      setFloodCover(record?.flood_cover === true);
      setWindscreenCover(record?.windscreen_cover === true);
      setMessage(
        record
          ? `Insurance record loaded for ${stockNo}.`
          : `No insurance record exists for ${stockNo}. Enter details and click Save Insurance to create one.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load."
      );
    } finally {
      setLoadingVehicle(false);
    }
  }

  useEffect(() => {
    loadVehicles();
    load();
    // Initial load only. Use the Load button when changing stock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    setSaving(true);
    setMessage("");

    try {
      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/vehicle-insurance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          stock_no: stockNo,
          ...form,
          flood_cover: floodCover,
          windscreen_cover: windscreenCover
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Save failed.");
      }

      setMessage(`Insurance saved successfully for ${stockNo}.`);

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-6 text-4xl font-bold">
        Vehicle Insurance Management
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only insurance and Takaful records.
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        <select
          aria-label="Select Vehicle"
          value={stockNo}
          onChange={e => {
            setStockNo(e.target.value);
            setForm({});
            setFloodCover(false);
            setWindscreenCover(false);
            setMessage("Select Load Vehicle to retrieve insurance details.");
          }}
          className="rounded bg-zinc-800 p-3"
        >
          <option value="">Select Vehicle</option>

          {vehicles.map(vehicle => (
            <option
              key={vehicle.stock_no}
              value={vehicle.stock_no}
            >
              {vehicle.stock_no} - {vehicle.make} {vehicle.model}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={load}
          disabled={loadingVehicle || !stockNo}
          className="rounded bg-blue-600 px-5 py-3 disabled:opacity-50"
        >
          {loadingVehicle ? "Loading..." : "Load Vehicle"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map(([field, label, type]) => (
          <label key={field} className="block text-sm">
            {label}

            {type === "select" ? (
              <select
                value={form[field] ?? ""}
                onChange={e =>
                  setForm(current => ({
                    ...current,
                    [field]: e.target.value
                  }))
                }
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              >
                <option value="">Not Specified</option>

                {OPTIONS[field].map(option => (
                  <option key={option} value={option}>
                    {option.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={type}
                min={type === "number" ? 0 : undefined}
                step={type === "number" ? "any" : undefined}
                value={form[field] ?? ""}
                onChange={e =>
                  setForm(current => ({
                    ...current,
                    [field]: e.target.value
                  }))
                }
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              />
            )}
          </label>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={floodCover}
            onChange={e => setFloodCover(e.target.checked)}
          />
          Flood / Special Perils Cover
        </label>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={windscreenCover}
            onChange={e => setWindscreenCover(e.target.checked)}
          />
          Windscreen Cover
        </label>
      </div>

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-8 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Insurance"}
      </button>

      <p role="status" className="mt-5 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
