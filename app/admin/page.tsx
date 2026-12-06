"use client";

import { useEffect,useState } from "react";
import Link from "next/link";
import LanguageToggle from "../components/LanguageToggle";
import { useLanguage } from "../components/useLanguage";

export default function AdminPage() {

  const { t } = useLanguage();

 const [stats,setStats] =
    useState<any>(null);

  useEffect(() => {
    async function load() {
      const response =
        await fetch(
          "/api/dashboard-stats"
        );

      const data =
        await response.json();

      setStats(data);
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <LanguageToggle />

      <h1 className="mb-8 text-5xl font-bold">
        {t.dashboard}
      </h1>

      {stats && (
        <div className="mb-10 grid gap-4 md:grid-cols-5">

          <Link
            href="/admin/customers"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.customers}</div>
            <div className="text-4xl font-bold">
              {stats.customers}
            </div>
          </Link>

          <Link
            href="/admin/loan-applications"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.loans}</div>
            <div className="text-4xl font-bold">
              {stats.loans}
            </div>
          </Link>

          <Link
            href="/admin/test-drives"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.testDrives}</div>
            <div className="text-4xl font-bold">
              {stats.testDrives}
            </div>
          </Link>

          <Link
            href="/admin/trade-ins"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.tradeIns}</div>
            <div className="text-4xl font-bold">
              {stats.tradeIns}
            </div>
          </Link>

          <Link
            href="/admin/activities"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.activities}</div>
            <div className="text-4xl font-bold">
              {stats.activities}
            </div>
          </Link>

          <Link
            href="/admin/inventory"
            className="rounded-xl bg-zinc-900 p-6 hover:bg-zinc-800"
          >
            <div>{t.inventory}</div>
            <div className="text-4xl font-bold">
              {stats.inventory}
            </div>
          </Link>

        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">

        <Link href="/admin/customers" className="rounded-xl bg-zinc-900 p-6">
          Customers
        </Link>

        <Link href="/admin/loan-applications" className="rounded-xl bg-zinc-900 p-6">
          Loan Applications
        </Link>

        <Link href="/admin/test-drives" className="rounded-xl bg-zinc-900 p-6">
          Test Drives
        </Link>

        <Link href="/admin/trade-ins" className="rounded-xl bg-zinc-900 p-6">
          Trade Ins
        </Link>

        <Link href="/admin/activities" className="rounded-xl bg-zinc-900 p-6">
          Activities
        </Link>

        <Link href="/admin/inventory" className="rounded-xl bg-zinc-900 p-6">
          Vehicle Inventory
        </Link>

      
        <Link
          href="/admin/reports"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Reports
        </Link>

        <Link
          href="/admin/kpi"
          className="rounded-xl bg-zinc-900 p-6"
        >
          KPI Dashboard
        </Link>

        <Link
          href="/admin/funnel"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Sales Funnel
        </Link>

        <Link
          href="/admin/documents"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Vehicle Documents
        </Link>

      </div>

    </main>

  );
}
