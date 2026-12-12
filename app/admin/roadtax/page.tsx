"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

const OPTIONS: Record<string, string[]> = {
  roadtax_duration_months: ["6", "12"],
  payment_status: ["PENDING", "PAID", "CANCELLED"],
  renewal_status: ["NOT_DUE", "DUE", "RENEWED", "EXPIRED"],
  jpj_submission_status: [
    "NOT_SUBMITTED",
    "PENDING",
    "SUBMITTED",
    "APPROVED",
    "REJECTED"
  ],
  ownership_transfer_status: [
    "NOT_STARTED",
    "PENDING",
    "COMPLETED",
    "REJECTED"
  ],
  delivery_method: [
    "MYJPJ_DIGITAL",
    "PHYSICAL",
    "NOT_APPLICABLE"
  ]
};

const FIELDS: [string, string, string][] = [
  ["roadtax_number", "Road Tax Number", "text"],
  ["jpj_reference", "JPJ Reference", "text"],
  ["registration_number", "Registration Number", "text"],
  ["registration_state", "Registration State", "text"],
  ["roadtax_duration_months", "Duration (Months)", "select"],
  ["roadtax_start_date", "Road Tax Start Date", "date"],
  ["roadtax_expiry_date", "Road Tax Expiry Date", "date"],
  ["renewal_date", "Renewal Date", "date"],
  ["roadtax_fee", "Road Tax Fee (RM)", "number"],
  ["payment_status", "Payment Status", "select"],
  ["renewal_status", "Renewal Status", "select"],
  ["jpj_submission_status", "JPJ Submission Status", "select"],
  ["ownership_transfer_status", "Ownership Transfer", "select"],
  ["delivery_method", "Delivery Method", "select"],
  ["internal_notes", "Internal Notes", "text"]
];

export default function RoadTaxPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadedStock, setLoadedStock] = useState("");

  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");


  async function getToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  useEffect(() => {
    let cancelled = false;

    async function loadVehicles() {
      const token = await getToken();

      if (!token) {
        if (!cancelled) setMessage("Owner login required.");
        return;
      }

      const { data, error } = await supabase
        .from("vehicles_inventory")
        .select("stock_no,make,model")
        .order("stock_no");

      if (cancelled) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      setVehicles(data ?? []);
    }

    void loadVehicles();

    return () => {
      cancelled = true;
    };
  }, []);


  async function loadHistory(selectedStockNo: string) {
    setHistory([]);
    setHistoryError("");

    if (!selectedStockNo) return;

    setHistoryLoading(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        `/api/roadtax-history?stock_no=${encodeURIComponent(selectedStockNo)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Unable to load road tax history."
        );
      }

      setHistory(
        Array.isArray(result.history) ? result.history : []
      );

    } catch (error) {
      setHistoryError(
        error instanceof Error
          ? error.message
          : "Unable to load history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  async function loadVehicle() {
    if (!stockNo) {
      setMessage("Select a vehicle first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setForm({});
    setLoadedStock("");
    setHistory([]);
    setHistoryError("");

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const response = await fetch(
        `/api/vehicle-roadtax?stock_no=${encodeURIComponent(stockNo)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Load failed.");
      }

      const values: Record<string, string> = {};

      for (const [field] of FIELDS) {
        values[field] =
          result.roadtax?.[field] == null
            ? ""
            : String(result.roadtax[field]);
      }

      setForm(values);
      setLoadedStock(stockNo);

      await loadHistory(stockNo);

      setMessage(
        result.roadtax
          ? `Road tax record loaded for ${stockNo}.`
          : `No road tax record exists for ${stockNo}. Enter details to create one.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Load failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function save(renewalMode = false) {
    if (renewalMode) {
      const confirmed = window.confirm(
        `Renew road tax for ${stockNo}? The previous record will be archived.`
      );

      if (!confirmed) return;
    }

    if (!stockNo || loadedStock !== stockNo) {
      setMessage("Load the selected vehicle before saving.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const response = await fetch("/api/vehicle-roadtax", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          stock_no: stockNo,
          renewal_mode: renewalMode,
          ...form
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Save failed.");
      }

      setMessage(
        renewalMode
          ? `Road tax renewed successfully for ${stockNo}. Previous record archived.`
          : `Road tax saved successfully for ${stockNo}.`
      );

      await loadHistory(stockNo);

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Save failed."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-6 text-4xl font-bold">
        Road Tax & JPJ Management
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only Malaysian road tax and JPJ records.
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        <select
          aria-label="Select Vehicle"
          value={stockNo}
          onChange={e => {
            setStockNo(e.target.value);
            setForm({});
            setLoadedStock("");
            setHistory([]);
            setHistoryError("");
            setMessage("Click Load Vehicle to retrieve its road tax record.");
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
          onClick={loadVehicle}
          disabled={loading || !stockNo}
          className="rounded bg-blue-600 px-5 py-3 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load Vehicle"}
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
                step={type === "number" ? "0.01" : undefined}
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

      <button
        type="button"
        onClick={() => save(false)}
        disabled={saving || !stockNo || loadedStock !== stockNo}
        className="mt-8 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Road Tax"}
      </button>

      <button
        type="button"
        onClick={() => save(true)}
        disabled={saving || !stockNo || loadedStock !== stockNo}
        className="ml-3 mt-8 rounded bg-amber-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        Renew Road Tax
      </button>

      <p role="status" className="mt-5 text-yellow-300">
        {message}
      </p>

      <section className="mt-10 rounded-xl border border-zinc-700 bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Road Tax Renewal History ({history.length})
        </h2>

        <p className="mb-4 text-zinc-400">
          Previous road tax records archived when the road tax
          number or coverage dates change.
        </p>

        {historyLoading && (
          <p>Loading renewal history...</p>
        )}

        {historyError && (
          <p role="alert" className="text-red-400">
            {historyError}
          </p>
        )}

        {!historyLoading && !historyError && history.length === 0 && (
          <p className="text-zinc-400">
            No previous road tax records.
          </p>
        )}

        <div className="space-y-4">
          {history.map(record => (
            <div
              key={record.id}
              className="rounded-lg bg-zinc-800 p-4"
            >
              <div className="font-bold">
                {record.roadtax_number || "No Road Tax Number"}
              </div>

              <div>
                JPJ Reference: {record.jpj_reference || "N/A"}
              </div>

              <div>
                Duration: {record.roadtax_duration_months ?? "N/A"} months
              </div>

              <div>
                Period: {record.roadtax_start_date || "N/A"}
                {" to "}
                {record.roadtax_expiry_date || "N/A"}
              </div>

              <div>
                Fee: RM {record.roadtax_fee ?? "N/A"}
              </div>

              <div>
                Payment: {record.payment_status || "N/A"}
              </div>

              <div className="text-sm text-zinc-400">
                Archived: {record.archived_at}
              </div>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}
