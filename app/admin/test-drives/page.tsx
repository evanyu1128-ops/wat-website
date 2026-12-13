"use client";
import { ownerFetch } from "../../../lib/owner-fetch";

import { useEffect,useState } from "react";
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
  const [rows,setRows] =
    useState<any[]>([]);

  async function loadData() {
    const { data } =
      await supabase
        .from("test_drives")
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

  function updateRow(
    id:string,
    field:string,
    value:any
  ) {
    setRows((current)=>
      current.map((r)=>
        r.test_drives===id
          ? {
              ...r,
              [field]:value,
            }
          : r
      )
    );
  }

  async function saveRow(row:any) {
    await ownerFetch(
      "/api/test-drive-update",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify(row),
      }
    );

    await loadData();
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Test Drives
      </h1>

<a
  href="/admin/test-drive-applications"
  className="mb-8 inline-block rounded bg-blue-600 px-6 py-3 font-bold text-white"
>
  Secure Malaysian Test Drive Applications
</a>


      {rows.map((row)=>(
        <div
          key={row.test_drives}
          className="mb-6 max-w-4xl rounded-xl bg-zinc-900 p-6"
        >
          <div className="font-bold">
            {row.customer_name}
          </div>

          <div>
            {row.vehicle}
          </div>

          <div>
            {row.phone}
          </div>

          <select
            value={row.status ?? "NEW"}
            onChange={(e)=>
              updateRow(
                row.test_drives,
                "status",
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

          <input
            value={
              row.sales_person || ""
            }
            onChange={(e)=>
              updateRow(
                row.test_drives,
                "sales_person",
                e.target.value
              )
            }
            placeholder="Sales Person"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            type="date"
            value={
              row.follow_up_date || ""
            }
            onChange={(e)=>
              updateRow(
                row.test_drives,
                "follow_up_date",
                e.target.value
              )
            }
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <textarea
            value={row.notes || ""}
            onChange={(e)=>
              updateRow(
                row.test_drives,
                "notes",
                e.target.value
              )
            }
            placeholder="Notes"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <button
            onClick={() =>
              saveRow(row)
            }
            className="mt-4 rounded bg-green-600 px-4 py-2"
          >
            Save
          </button>

        </div>
      ))}
    </main>
  );
}
