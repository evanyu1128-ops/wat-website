"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function TradeInsPage() {
  const [rows,setRows] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("trade_ins")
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
        Trade-In Requests
      </h1>

      <table className="w-full">
        <thead>
          <tr>
            <th className="p-4 text-left">
              Customer
            </th>

            <th className="p-4 text-left">
              Make
            </th>

            <th className="p-4 text-left">
              Model
            </th>

            <th className="p-4 text-left">
              Year
            </th>

            <th className="p-4 text-left">
              Mileage
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={
                row.id ||
                row.customer_name +
                  row.phone
              }
            >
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
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
