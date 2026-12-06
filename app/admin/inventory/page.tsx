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

  async function updateStatus(
    row:any,
    status:string
  ) {

    await fetch(
      "/api/inventory-update",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
          ...row,
          status,
        }),
      }
    );

    await loadData();
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="mb-8 text-5xl font-bold">
        Vehicle Inventory
      </h1>

      {rows.map((row)=>(

        <div
          key={row.id}
          className="mb-6 rounded-xl bg-zinc-900 p-6"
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
            RM {row.price}
          </div>

          <select
            value={row.status}
            onChange={(e)=>
              updateStatus(
                row,
                e.target.value
              )
            }
            className="mt-4 rounded bg-zinc-800 p-2"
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

        </div>

      ))}

    </main>
  );
}
