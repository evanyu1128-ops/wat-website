"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

type Inspection = {
  id: string;
  stock_no: string;
  inspection_type: string;
  inspection_result: string;
  inspection_date: string | null;
  expiry_date: string | null;
  inspection_reference: string | null;
  inspection_centre: string | null;
  inspector_notes: string | null;
  inspection_fee: number | null;
  payment_status: string | null;
  reinspection_required: boolean;
  reinspection_date: string | null;
  internal_notes: string | null;
  created_at: string;
};

const OPTIONS: Record<string, string[]> = {
  inspection_type: ["B5", "B7", "B2", "OTHER"],
  inspection_result: [
    "PENDING",
    "PASS",
    "FAIL",
    "CANCELLED"
  ],
  payment_status: [
    "PENDING",
    "PAID",
    "CANCELLED"
  ]
};

const FIELDS: [string, string, string][] = [
  ["inspection_type", "Inspection Type", "select"],
  ["inspection_result", "Inspection Result", "select"],
  ["inspection_date", "Inspection Date", "date"],
  ["expiry_date", "Expiry Date", "date"],
  ["inspection_reference", "Inspection Reference", "text"],
  ["inspection_centre", "Inspection Centre", "text"],
  ["inspector_notes", "Inspector Notes", "text"],
  ["inspection_fee", "Inspection Fee (RM)", "number"],
  ["payment_status", "Payment Status", "select"],
  ["reinspection_date", "Reinspection Date", "date"],
  ["internal_notes", "Internal Notes", "text"]
];

const EMPTY: Record<string, string> = {
  inspection_type: "B5",
  inspection_result: "PENDING"
};

export default function PuspakomPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [loadedStock, setLoadedStock] = useState("");
  const [records, setRecords] = useState<Inspection[]>([]);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState<Record<string, string>>({
    ...EMPTY
  });
  const [reinspection, setReinspection] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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

  function newInspection() {
    setEditingId("");
    setForm({ ...EMPTY });
    setReinspection(false);
    setMessage("New inspection form ready.");
  }

  function editInspection(record: Inspection) {
    const values: Record<string, string> = {};

    for (const [field] of FIELDS) {
      const value = record[field as keyof Inspection];

      values[field] = value == null ? "" : String(value);
    }

    setForm(values);
    setReinspection(record.reinspection_required === true);
    setEditingId(record.id);
    setMessage("Editing existing inspection.");
  }

  async function loadVehicle() {
    if (!stockNo) {
      setMessage("Select a vehicle first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setRecords([]);
    setLoadedStock("");
    newInspection();

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const response = await fetch(
        `/api/vehicle-puspakom?stock_no=${encodeURIComponent(stockNo)}`,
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

      setRecords(result.inspections ?? []);
      setLoadedStock(stockNo);

      setMessage(
        `${result.inspections?.length ?? 0} inspection record(s) loaded for ${stockNo}.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Load failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!stockNo || loadedStock !== stockNo) {
      setMessage("Load the selected vehicle before saving.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const response = await fetch("/api/vehicle-puspakom", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          stock_no: stockNo,
          id: editingId || undefined,
          reinspection_required: reinspection
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Save failed.");
      }

      const listResponse = await fetch(
        `/api/vehicle-puspakom?stock_no=${encodeURIComponent(stockNo)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const listResult = await listResponse.json();

      if (!listResponse.ok || !listResult.success) {
        throw new Error(
          listResult.error || "Saved, but unable to refresh records."
        );
      }

      setRecords(listResult.inspections ?? []);
      setEditingId(result.inspection.id);

      setMessage(
        `Inspection saved successfully for ${stockNo}.`
      );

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
        PUSPAKOM Inspection Management
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only inspection records and history.
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        <select
          aria-label="Select Vehicle"
          value={stockNo}
          onChange={e => {
            setStockNo(e.target.value);
            setLoadedStock("");
            setRecords([]);
            setEditingId("");
            setForm({ ...EMPTY });
            setReinspection(false);
            setMessage("Click Load Vehicle.");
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

        <button
          type="button"
          onClick={newInspection}
          disabled={loadedStock !== stockNo}
          className="rounded bg-zinc-700 px-5 py-3 disabled:opacity-50"
        >
          New Inspection
        </button>
      </div>

      <h2 className="mb-4 text-2xl font-bold">
        {editingId ? "Edit Inspection" : "New Inspection"}
      </h2>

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

      <label className="mt-6 flex items-center gap-3">
        <input
          type="checkbox"
          checked={reinspection}
          onChange={e => setReinspection(e.target.checked)}
        />
        Reinspection Required
      </label>

      <button
        type="button"
        onClick={save}
        disabled={saving || loadedStock !== stockNo}
        className="mt-8 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Inspection"}
      </button>

      <p role="status" className="mt-5 text-yellow-300">
        {message}
      </p>

      <section className="mt-10 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-5 text-2xl font-bold">
          Inspection History ({records.length})
        </h2>

        {records.length === 0 && (
          <p className="text-zinc-400">
            No inspection records for this vehicle.
          </p>
        )}

        <div className="space-y-4">
          {records.map(record => (
            <div
              key={record.id}
              className="rounded-lg bg-zinc-800 p-4"
            >
              <div className="font-bold">
                {record.inspection_type}
                {" | "}
                {record.inspection_result}
              </div>

              <div>
                Date: {record.inspection_date || "N/A"}
              </div>

              <div>
                Expiry: {record.expiry_date || "N/A"}
              </div>

              <div>
                Reference: {record.inspection_reference || "N/A"}
              </div>

              <div>
                Centre: {record.inspection_centre || "N/A"}
              </div>

              <div>
                Fee: RM {record.inspection_fee ?? "N/A"}
              </div>

              <div>
                Reinspection:
                {" "}
                {record.reinspection_required ? "YES" : "NO"}
              </div>

              <button
                type="button"
                onClick={() => editInspection(record)}
                className="mt-3 rounded bg-blue-600 px-4 py-2"
              >
                Edit Inspection
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
