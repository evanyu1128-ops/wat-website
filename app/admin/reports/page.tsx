"use client";

import { ownerFetch } from "../../../lib/owner-fetch";


import { useEffect,useState } from "react";

export default function ReportsPage() {

  const [data,setData] =
    useState<any>(null);

  useEffect(() => {

    async function load() {

      const r =
        await ownerFetch("/api/dashboard-report");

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
        CRM Reports
      </h1>

      <div className="grid gap-4 md:grid-cols-3">

        <div className="rounded-xl bg-zinc-900 p-6">
          Loans
          <div className="text-4xl font-bold">
            {data.loans}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Test Drives
          <div className="text-4xl font-bold">
            {data.testDrives}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Trade Ins
          <div className="text-4xl font-bold">
            {data.tradeIns}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Reserved
          <div className="text-4xl font-bold">
            {data.reserved}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Delivered
          <div className="text-4xl font-bold">
            {data.delivered}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Sold
          <div className="text-4xl font-bold">
            {data.sold}
          </div>
        </div>

      </div>

    </main>
  );
}
