"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

export default function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [customer,setCustomer] =
    useState<any>(null);

  const [loans,setLoans] =
    useState<any[]>([]);

  const [testDrives,setTestDrives] =
    useState<any[]>([]);

  const [tradeIns,setTradeIns] =
    useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { id } = await params;

      const customerResult =
        await supabase
          .from("customers")
          .select("*")
          .eq("id", id)
          .single();

      const customerData =
        customerResult.data;

      setCustomer(customerData);

      if (!customerData) return;

      const phone =
        customerData.phone;

      const loansResult =
        await supabase
          .from("loan_applications")
          .select("*")
          .eq("phone", phone);

      const testDriveResult =
        await supabase
          .from("test_drives")
          .select("*")
          .eq("phone", phone);

      const tradeInResult =
        await supabase
          .from("trade_ins")
          .select("*")
          .eq("phone", phone);

      setLoans(
        loansResult.data ?? []
      );

      setTestDrives(
        testDriveResult.data ?? []
      );

      setTradeIns(
        tradeInResult.data ?? []
      );
    }

    load();
  }, [params]);

  if (!customer) {
    return (
      <main className="min-h-screen bg-black p-10 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="text-5xl font-bold">
        {customer.full_name}
      </h1>

      <div className="mt-8 grid gap-4 md:grid-cols-3">

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Phone
          </div>

          <div>
            {customer.phone}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Loan Applications
          </div>

          <div className="text-3xl font-bold">
            {loans.length}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Test Drives
          </div>

          <div className="text-3xl font-bold">
            {testDrives.length}
          </div>
        </div>

      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Trade Ins
        </h2>

        {tradeIns.map((t) => (
          <div
            key={t.id}
            className="mb-2"
          >
            {t.make} {t.model}
            {" "}
            ({t.year})
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Loan History
        </h2>

        {loans.map((l) => (
          <div
            key={l.id}
            className="mb-2"
          >
            {l.vehicle}
            {" - "}
            {l.finance_type}
            {" - "}
            {l.finance_status}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Test Drive History
        </h2>

        {testDrives.map((td) => (
          <div
            key={td.id}
            className="mb-2"
          >
            {td.vehicle}
            {" - "}
            {td.preferred_date}
          </div>
        ))}
      </div>

    </main>
  );
}
