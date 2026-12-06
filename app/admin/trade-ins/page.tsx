"use client";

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
  const [rows,setRows] = useState<any[]>([]);

  async function loadData() {
    const { data } = await supabase
      .from("trade_ins")
      .select("*")
      .order("created_at", {
        ascending:false,
      });

    setRows(data ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateStatus(
    id:string,
    status:string
  ) {
    await fetch(
      "/api/record-status",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
          table:"trade_ins",
          id,
          status,
        }),
      }
    );

    loadData();
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Trade-In Requests
      </h1>

      <table className="w-full">
        <thead>
          <tr>
            <th className="p-4 text-left">Customer</th>
            <th className="p-4 text-left">Make</th>
            <th className="p-4 text-left">Model</th>
            <th className="p-4 text-left">Year</th>
            <th className="p-4 text-left">Mileage</th>
            <th className="p-4 text-left">Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="p-4">
                {row.customer_name}
              </td>

              <td className="p-4">
                {row.make}
              </td>

              <td className="p-4">
                {row.model}
              </td>

              <td className="p-4">
                {row.year}
              </td>

              <td className="p-4">
                {row.mileage}
              </td>

              <td className="p-4">
                <select
                  value={row.status ?? "NEW"}
                  onChange={(e)=>
                    updateStatus(
                      row.id,
                      e.target.value
                    )
                  }
                  className="rounded bg-zinc-800 p-2"
                >
                  {STATUSES.map((s)=>(
                    <option
                      key={s}
                      value={s}
                    >
                      {s}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </main>
  );
}
