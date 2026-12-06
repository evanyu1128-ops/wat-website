"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "NEW",
  "CONFIRMED",
  "ATTENDED",
  "NO_SHOW",
  "FOLLOW_UP",
  "CLOSED",
];

export default function TestDrivesPage() {
  const [rows,setRows] = useState<any[]>([]);

  async function loadData() {
    const { data } = await supabase
      .from("test_drives")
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
    const response = await fetch(
      "/api/record-status",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
          table:"test_drives",
          id,
          status,
        }),
      }
    );

    console.log(
      await response.text()
    );

    await loadData();
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Test Drives
      </h1>

      <table className="w-full">
        <thead>
          <tr>
            <th className="p-4 text-left">Customer</th>
            <th className="p-4 text-left">Vehicle</th>
            <th className="p-4 text-left">Phone</th>
            <th className="p-4 text-left">Date</th>
            <th className="p-4 text-left">Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row,index) => (
            <tr
              key={
                row.test_drives ||
                `${row.customer_name}-${row.phone}-${index}`
              }
            >
              <td className="p-4">
                {row.customer_name}
              </td>

              <td className="p-4">
                {row.vehicle}
              </td>

              <td className="p-4">
                {row.phone}
              </td>

              <td className="p-4">
                {row.preferred_date}
              </td>

              <td className="p-4">
                <select
                  value={row.status ?? "NEW"}
                  onChange={(e)=>
                    updateStatus(
                      row.test_drives,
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
