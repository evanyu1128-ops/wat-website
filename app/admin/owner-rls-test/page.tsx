"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Result = {
  table: string;
  status: "PASS" | "FAIL";
  error_code?: string;
  error_message?: string;
};

const TABLES = [
  "activities",
  "customer_notes",
  "customer_tasks",
  "customers",
  "loan_applications",
  "test_drives",
  "trade_ins",
  "vehicles_inventory"
];

export default function OwnerRlsTestPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");

  async function runTests() {
    if (running) return;

    setRunning(true);
    setResults([]);
    setMessage("");

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Owner login required.");
      }

      const { data: owner, error: ownerError } =
        await supabase
          .from("wat_admin_users")
          .select("role,active")
          .eq("user_id", userData.user.id)
          .maybeSingle();

      if (
        ownerError ||
        owner?.role !== "OWNER" ||
        owner.active !== true
      ) {
        throw new Error("Owner authorization required.");
      }

      const checks: Result[] = [];

      for (const table of TABLES) {
        const { error } = await supabase
          .from(table)
          .select("*")
          .limit(0);

        if (error) {
          checks.push({
            table,
            status: "FAIL",
            error_code: error.code,
            error_message: error.message
          });
        } else {
          checks.push({
            table,
            status: "PASS"
          });
        }
      }

      setResults(checks);

      const failed = checks.filter(
        row => row.status === "FAIL"
      ).length;

      setMessage(
        failed === 0
          ? "All authenticated owner SELECT checks passed."
          : `${failed} table checks require attention.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Owner RLS verification failed."
      );
    } finally {
      setRunning(false);
    }
  }

  const passed = results.filter(
    row => row.status === "PASS"
  ).length;

  const failed = results.filter(
    row => row.status === "FAIL"
  ).length;

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Authenticated Owner RLS Verification
      </h1>

      <p className="mb-6 text-zinc-400">
        Uses your existing owner login session.
        Checks SELECT permissions without retrieving records.
        No database changes are performed.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={runTests}
          disabled={running}
          className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
        >
          {running ? "Checking..." : "Run Owner RLS Tests"}
        </button>

        <Link
          href="/admin/operations"
          className="rounded bg-zinc-700 px-6 py-3"
        >
          Operations Centre
        </Link>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Tables Checked", results.length],
          ["Passed", passed],
          ["Failed", failed]
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-xl bg-zinc-900 p-6"
          >
            <p className="text-zinc-400">{label}</p>
            <p className="mt-3 text-3xl font-bold">
              {value}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 space-y-3">
        {results.map(row => (
          <div
            key={row.table}
            className="rounded-xl bg-zinc-900 p-5"
          >
            <div className="flex justify-between gap-4">
              <strong>{row.table}</strong>
              <span
                className={
                  row.status === "PASS"
                    ? "text-green-400"
                    : "text-red-400"
                }
              >
                {row.status}
              </span>
            </div>

            {row.error_message && (
              <p className="mt-3 break-words text-sm text-red-300">
                {row.error_code}: {row.error_message}
              </p>
            )}
          </div>
        ))}
      </section>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>

      <p className="mt-4 text-sm text-zinc-500">
        READ_ONLY=true | DATABASE_MUTATIONS=0
      </p>
    </main>
  );
}
