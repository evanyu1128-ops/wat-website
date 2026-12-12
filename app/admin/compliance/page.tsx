"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Alert = {
  id: string;
  stock_no: string;
  make: string;
  model: string;
  expiry_date: string;
  days_remaining: number;
  alert_status: "EXPIRED" | "EXPIRING";
  reminder_window?: number;
};

type PuspakomAttention = {
  stock_no: string;
  make: string;
  model: string;
  inspection_type: string;
  inspection_result: string;
  inspection_date: string | null;
  inspection_reference: string | null;
};

type ComplianceData = {
  insurance: Alert[];
  roadtax: Alert[];
  puspakom: Alert[];
  puspakom_attention: PuspakomAttention[];
  warranty: Alert[];
};

const SECTIONS: {
  key: "insurance" | "roadtax" | "puspakom" | "warranty";
  title: string;
}[] = [
  { key: "insurance", title: "Insurance" },
  { key: "roadtax", title: "Road Tax" },
  { key: "puspakom", title: "PUSPAKOM" },
  { key: "warranty", title: "Warranty" }
];

export default function CompliancePage() {
  const [data, setData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const { data: sessionData } =
          await supabase.auth.getSession();

        const token = sessionData.session?.access_token;

        if (!token) {
          if (!cancelled) {
            setError("Owner login required.");
            setLoading(false);
          }
          return;
        }

        const response = await fetch(
          "/api/compliance-alerts",
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            cache: "no-store"
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "Unable to load compliance alerts."
          );
        }

        if (!cancelled) {
          setData(result);
          setError("");
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load compliance alerts."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-6 text-4xl font-bold">
        Compliance Dashboard
      </h1>

      <p className="mb-8 text-zinc-400">
        Expired documents and upcoming renewals.
        Road tax reminders cover 30, 60 and 90 days.
        Other compliance alerts cover 30 days.
      </p>

      {loading && <p>Loading compliance alerts...</p>}

      {error && (
        <div role="alert" className="rounded bg-red-950 p-5">
          <p>{error}</p>

          <Link
            href="/admin/login"
            className="mt-3 inline-block underline"
          >
            Owner Login
          </Link>
        </div>
      )}

      {data && (
        <div className="grid gap-6 md:grid-cols-2">
          {SECTIONS.map(section => {
            const alerts = data[section.key];

            return (
              <section
                key={section.key}
                className="rounded-xl bg-zinc-900 p-6"
              >
                <h2 className="mb-4 text-2xl font-bold">
                  {section.title}
                </h2>

                <p className="mb-4 text-zinc-400">
                  {alerts.length} alert(s)
                </p>

                {alerts.length === 0 && (
                  <p className="text-green-400">
                    No expiry alerts within 30 days.
                  </p>
                )}

                {alerts.map(alert => (
                  <div
                    key={alert.id}
                    className="mb-3 rounded-lg bg-zinc-800 p-4"
                  >
                    <div className="font-bold">
                      {alert.stock_no}
                    </div>

                    <div>
                      {alert.make} {alert.model}
                    </div>

                    <div className="text-sm text-zinc-300">
                      Expiry: {alert.expiry_date}
                    </div>

                    <div
                      className={
                        alert.alert_status === "EXPIRED"
                          ? "mt-2 font-bold text-red-400"
                          : "mt-2 font-bold text-yellow-400"
                      }
                    >
                      {alert.alert_status}
                      {" | "}
                      {alert.days_remaining} day(s)
                    </div>

                    {section.key === "roadtax" && (
                      <div className="mt-1 text-sm text-blue-300">
                        {alert.alert_status === "EXPIRED"
                          ? "Renewal overdue"
                          : `${alert.reminder_window ?? 90}-day reminder`}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}

      {data && data.puspakom_attention.length > 0 && (
        <section className="mt-8 rounded-xl border border-red-700 bg-zinc-900 p-6">
          <h2 className="mb-4 text-2xl font-bold text-red-400">
            PUSPAKOM Action Required ({data.puspakom_attention.length})
          </h2>

          <p className="mb-4 text-zinc-400">
            These inspections are not confirmed as passed.
            Review the inspection result before relying on any certificate.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {data.puspakom_attention.map(record => (
              <div
                key={record.stock_no}
                className="rounded-lg bg-zinc-800 p-4"
              >
                <div className="font-bold">
                  {record.stock_no} - {record.make} {record.model}
                </div>

                <div>Type: {record.inspection_type}</div>

                <div className="font-bold text-red-400">
                  Status: {record.inspection_result}
                </div>

                <div>
                  Date: {record.inspection_date || "Not specified"}
                </div>

                <div>
                  Reference: {record.inspection_reference || "N/A"}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </main>
  );
}
