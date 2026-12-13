"use client";
import { ownerFetch } from "../../../lib/owner-fetch";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "NEW",
  "INSPECTED",
  "VALUED",
  "OFFER_SENT",
  "ACCEPTED",
  "REJECTED",
  "CLOSED",
];

export default function TradeInsPage() {
  const [rows, setRows] = useState<any[]>([]);

  async function loadData() {
    const { data } = await supabase
      .from("trade_ins")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    setRows(data ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateRow(
    id: string,
    field: string,
    value: any
  ) {
    setRows((current) =>
      current.map((r) =>
        r.id === id
          ? {
              ...r,
              [field]: value,
            }
          : r
      )
    );
  }

  async function saveRow(row: any) {
    
console.log(
  "SAVE_ROW",
  JSON.stringify(row, null, 2)
);


    await ownerFetch(
      "/api/trade-in-update",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(row),
      }
    );

    await loadData();
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Trade-In Requests
      </h1>

      {rows.map((row) => (
        <div
          key={row.id}
          className="mb-6 rounded-xl bg-zinc-900 p-6 max-w-4xl"
        >
          <div className="font-bold">
            {row.customer_name}
          </div>

          <div>
            {row.make} {row.model}
          </div>

          <div>
            Year: {row.year}
          </div>

          <div>
            Mileage: {row.mileage}
          </div>

          <select
            value={row.status ?? "NEW"}
            onChange={(e) =>
              updateRow(
                row.id,
                "status",
                e.target.value
              )
            }
            className="mt-4 rounded bg-zinc-800 p-2"
          >
            {STATUSES.map((s) => (
              <option
                key={s}
                value={s}
              >
                {s}
              </option>
            ))}
          </select>

          <input
            value={
              row.offer_amount || ""
            }
            onChange={(e) =>
              updateRow(
                row.id,
                "offer_amount",
                e.target.value
              )
            }
            placeholder="Offer Amount"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            type="date"
            value={
              row.follow_up_date || ""
            }
            onChange={(e) =>
              updateRow(
                row.id,
                "follow_up_date",
                e.target.value
              )
            }
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <textarea
            value={row.notes || ""}
            onChange={(e) =>
              updateRow(
                row.id,
                "notes",
                e.target.value
              )
            }
            placeholder="Notes"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <button
            onClick={() => saveRow(row)}
            className="mt-4 rounded bg-green-600 px-4 py-2"
          >
            Save
          </button>
        </div>
      ))}
    </main>
  );
}
