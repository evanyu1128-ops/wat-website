"use client";

import { useEffect,useState } from "react";

export default function CompliancePage() {

  const [data,setData] =
    useState<any>(null);

  useEffect(() => {

    async function load() {

      const r =
        await fetch(
          "/api/compliance-alerts"
        );

      const d =
        await r.json();

      setData(d);
    }

    load();

  }, []);

  if (!data) {

    return (
      <div className="p-10">
        Loading...
      </div>
    );

  }

  return (

    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="mb-8 text-5xl font-bold">
        Compliance Dashboard
      </h1>

      <div className="grid gap-8 md:grid-cols-2">

        <div className="rounded-xl bg-zinc-900 p-6">

          <h2 className="mb-4 text-2xl font-bold">
            Insurance Alerts
          </h2>

          {data.insurance.map((x:any) => (
            <div key={x.id}>
              {x.stock_no}
            </div>
          ))}

        </div>

        <div className="rounded-xl bg-zinc-900 p-6">

          <h2 className="mb-4 text-2xl font-bold">
            Road Tax Alerts
          </h2>

          {data.roadtax.map((x:any) => (
            <div key={x.id}>
              {x.stock_no}
            </div>
          ))}

        </div>

        <div className="rounded-xl bg-zinc-900 p-6">

          <h2 className="mb-4 text-2xl font-bold">
            PUSPAKOM Alerts
          </h2>

          {data.puspakom.map((x:any) => (
            <div key={x.id}>
              {x.stock_no}
            </div>
          ))}

        </div>

        <div className="rounded-xl bg-zinc-900 p-6">

          <h2 className="mb-4 text-2xl font-bold">
            Warranty Alerts
          </h2>

          {data.warranty.map((x:any) => (
            <div key={x.id}>
              {x.stock_no}
            </div>
          ))}

        </div>

      </div>

    </main>

  );
}
