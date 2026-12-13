"use client";
import { ownerFetch } from "../../../lib/owner-fetch";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "NEW_APPLICATION",
  "CUSTOMER_CONTACTED",
  "DOCUMENTS_PENDING",
  "SUBMITTED_TO_BANK",
  "BANK_APPROVED",
  "BANK_REJECTED",
  "CUSTOMER_ACCEPTED",
  "CUSTOMER_DECLINED",
  "VEHICLE_DELIVERED",
  "CLOSED",
];

export default function LoanApplicationsPage() {
  const [rows,setRows] = useState<any[]>([]);

  async function loadData() {
    const { data } = await supabase
      .from("loan_applications")
      .select("*")
      .order("created_at",{
        ascending:false,
      });

    setRows(data ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function saveRow(row:any) {
    await ownerFetch(
      "/api/loan-update",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify(row),
      }
    );

    loadData();
  }

  function updateRow(
    id:string,
    field:string,
    value:any
  ) {
    setRows((current) =>
      current.map((r) =>
        r.id === id
          ? {
              ...r,
              [field]: value,
            }
          : r
      )
    );
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Loan Applications
      </h1>

      {rows.map((row) => (
        <div
          key={row.id}
          className="mb-6 rounded-xl bg-zinc-900 p-6"
        >
          <div className="mb-3 font-bold">
            {row.customer_name}
          </div>

          <div>
            Vehicle:
            {" "}
            {row.vehicle}
          </div>

          <div>
            Phone:
            {" "}
            {row.phone}
          </div>

          <div>
            Finance:
            {" "}
            {row.finance_type}
          </div>

          <div className="mt-4">
            <label>
              Status
            </label>

            <select
              value={
                row.finance_status
              }
              onChange={(e)=>
                updateRow(
                  row.id,
                  "finance_status",
                  e.target.value
                )
              }
              className="ml-2 rounded bg-zinc-800 p-2"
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

          <div className="mt-4">
            <input
              value={
                row.approved_amount || ""
              }
              onChange={(e)=>
                updateRow(
                  row.id,
                  "approved_amount",
                  e.target.value
                )
              }
              placeholder="Approved Amount"
              className="w-full rounded bg-zinc-800 p-3"
            />
          </div>

          <div className="mt-4">
            <input
              value={
                row.bank_reference_no || ""
              }
              onChange={(e)=>
                updateRow(
                  row.id,
                  "bank_reference_no",
                  e.target.value
                )
              }
              placeholder="Bank Reference"
              className="w-full rounded bg-zinc-800 p-3"
            />
          </div>

          <div className="mt-4">
            <textarea
              value={
                row.notes || ""
              }
              onChange={(e)=>
                updateRow(
                  row.id,
                  "notes",
                  e.target.value
                )
              }
              placeholder="Notes"
       className="w-full rounded bg-zinc-800 p-3"
            />
          </div>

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
