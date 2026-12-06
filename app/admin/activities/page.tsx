"use client";

import { useEffect,useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function ActivitiesPage() {
  const [rows,setRows] =
    useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } =
        await supabase
          .from("activities")
          .select("*")
          .order(
            "created_at",
            {
              ascending:false,
            }
          );

      setRows(data ?? []);
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Activities
      </h1>

      {rows.map((row) => (
        <div
          key={row.id}
          className="mb-4 rounded bg-zinc-900 p-4"
        >
          <div>
            {row.activity_type}
          </div>

          <div>
            {row.description}
          </div>
        </div>
      ))}
    </main>
  );
}
