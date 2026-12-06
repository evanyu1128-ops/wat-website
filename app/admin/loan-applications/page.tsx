"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "WON",
  "LOST",
];

export default function LoanApplicationsPage() {
  const [rows,setRows] = useState<any[]>([]);

  async function loadData() {
    const { data } = await supabase
      .from("loan_applications")
      .select("*")
      .order("created_at", {
        ascending: false,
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
      "/api/lead-status",
      {
        method:"POST",
        headers:{
          "Content-Type":
            "application/json",
        },
        body:JSON.stringify({
          table:
            "loan_applications",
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
        Loan Applications
      </h1>

      <table className="w-full">
        <thead>
          <tr>
            <th className="p-4 text-left">
              Customer
            </th>

            <th className="p-4 text-left">
              Vehicle
            </th>

            <th className="p-4 text-left">
              Phone
            </th>

            <th className="p-4 text-left">
              Bank
            </th>

            <th className="p-4 text-left">
              Status
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={
                row.id ||
                row.customer_name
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
                {row.preferred_bank}
              </td>

              <td className="p-4">
                <select
                  value={
                    row.status
                  }
                  onChange={(e)=>
                    updateStatus(
                      row.id,
                      e.target.value
                    )
                  }
                  className="rounded bg-zinc-800 p-2"
                >
                  {STATUSES.map(
                    (status) => (
                      <option
                        key={status}
                      >
                        {status}
                      </option>
                    )
                  )}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
