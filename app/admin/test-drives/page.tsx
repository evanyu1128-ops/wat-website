"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function TestDrivesPage() {
  const [rows,setRows] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("test_drives")
        .select("*")
        .order("created_at", {
          ascending: false,
        });

      setRows(data ?? []);
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Test Drives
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
              Date
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row.id || row.customer_name + row.phone + row.preferred_date}>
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
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
