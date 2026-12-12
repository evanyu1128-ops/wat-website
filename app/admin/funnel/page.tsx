"use client";

import { ownerFetch } from "../../../lib/owner-fetch";


import { useEffect,useState } from "react";

export default function FunnelPage() {

  const [data,setData] =
    useState<any>(null);

  useEffect(() => {

    async function load() {

      const r =
        await ownerFetch("/api/conversion-funnel");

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
        Sales Funnel
      </h1>

      <div className="space-y-4">

        <div className="rounded-xl bg-zinc-900 p-6">
          Loan Applications:
          {" "}
          {data.totalLoans}
          {" → "}
          Approved:
          {" "}
          {data.approvedLoans}
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Test Drives:
          {" "}
          {data.totalTests}
          {" → "}
          Attended:
          {" "}
          {data.attendedTests}
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Trade Ins:
          {" "}
          {data.totalTradeIns}
          {" → "}
          Accepted:
          {" "}
          {data.acceptedTradeIns}
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Vehicles Sold:
          {" "}
          {data.sold}
        </div>

      </div>

    </main>
  );
}
