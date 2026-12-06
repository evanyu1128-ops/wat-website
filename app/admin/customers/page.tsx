"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function CustomersPage() {
  const [rows,setRows] =
    useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("customers")
        .select("*")
        .order("created_at",{
          ascending:false,
        });

      setRows(data ?? []);
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Customers
      </h1>

      <table className="w-full">

        <thead>
          <tr>
            <th className="p-4 text-left">
              Name
            </th>

            <th className="p-4 text-left">
              Phone
            </th>

            <th className="p-4 text-left">
              Type
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
            >
              <td className="p-4">
                <Link
                  className="text-blue-400"
                  href={
                    "/admin/customers/" +
                    row.id
                  }
                >
                  {row.full_name}
                </Link>
              </td>

              <td className="p-4">
                {row.phone}
              </td>

              <td className="p-4">
                {row.customer_type}
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </main>
  );
}
