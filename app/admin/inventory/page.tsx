"use client";

import { useEffect,useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "AVAILABLE",
  "RESERVED",
  "BOOKED",
  "DELIVERED",
  "SOLD",
];

export default function InventoryPage() {

  const [rows,setRows] =
    useState<any[]>([]);

  async function loadData() {

    const { data } =
      await supabase
        .from("vehicles_inventory")
        .select("*")
        .order(
          "created_at",
          {
            ascending:false,
          }
        );

    setRows(data ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="mb-8 text-5xl font-bold">
        Vehicle Inventory
      </h1>

      {rows.map((row) => (

        <div
          key={row.id}
          className="mb-4 rounded-xl bg-zinc-900 p-6"
        >
          <div className="font-bold">
            {row.stock_no}
          </div>

          <div>
            {row.make} {row.model}
          </div>

          <div>
            Year: {row.year}
          </div>

          <div>
            Colour: {row.colour}
          </div>

          <div>
            Price: RM {row.price}
          </div>

          <div className="mt-3">
            Status: {row.status}
          </div>

        </div>

      ))}

    </main>
  );
}
