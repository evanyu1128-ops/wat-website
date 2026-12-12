"use client";

import { ownerFetch } from "../../../lib/owner-fetch";


import { useEffect,useState } from "react";

export default function KPIPage() {

  const [data,setData] =
    useState<any>(null);

  useEffect(() => {

    async function load() {

      const r =
        await ownerFetch("/api/kpi-dashboard");

      const d =
        await r.json();

      setData(d);
    }

    load();

  }, []);

  if (!data) {
    return <div>Loading...</div>;
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="mb-8 text-5xl font-bold">
        KPI Dashboard
      </h1>

      <div className="grid gap-4 md:grid-cols-3">

        <div className="rounded-xl bg-zinc-900 p-6">
          Approved Loans
          <div className="text-4xl font-bold">
            {data.approvedLoans}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Test Drives Attended
          <div className="text-4xl font-bold">
            {data.attendedTests}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Reserved Vehicles
          <div className="text-4xl font-bold">
            {data.reserved}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Delivered Vehicles
          <div className="text-4xl font-bold">
            {data.delivered}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Sold Vehicles
          <div className="text-4xl font-bold">
            {data.sold}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Inventory Value
          <div className="text-4xl font-bold">
            RM {data.inventoryValue}
          </div>
        </div>

      </div>

    </main>
  );
}
