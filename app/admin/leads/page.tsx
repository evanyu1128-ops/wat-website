"use client";

import Link from "next/link";

export default function LeadsPage() {
  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        CRM Leads Dashboard
      </h1>

      <div className="grid gap-6 md:grid-cols-3">

        <Link
          href="/admin/loan-applications"
          className="rounded-xl bg-zinc-900 p-6"
        >
          <h2 className="text-2xl font-bold">
            Loan Applications
          </h2>

          <p className="mt-2 text-zinc-400">
            View finance enquiries
          </p>
        </Link>

        <Link
          href="/admin/test-drives"
          className="rounded-xl bg-zinc-900 p-6"
        >
          <h2 className="text-2xl font-bold">
            Test Drives
          </h2>

          <p className="mt-2 text-zinc-400">
            View bookings
          </p>
        </Link>

        <Link
          href="/admin/trade-ins"
          className="rounded-xl bg-zinc-900 p-6"
        >
          <h2 className="text-2xl font-bold">
            Trade-Ins
          </h2>

          <p className="mt-2 text-zinc-400">
            View valuation requests
          </p>
        </Link>

      </div>
    </main>
  );
}
