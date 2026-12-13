"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Application = {
  id: string;
  customer_name: string;
  phone: string;
  vehicle: string;
  preferred_date: string;
  identity_type: string;
  identity_last4: string;
  licence_last4: string;
  licence_class: string;
  licence_expiry: string;
  verification_status: string;
  application_status: string;
  created_at: string;
};

const STATUSES = [
  "NEW",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED"
];

export default function TestDriveApplicationsPage() {
  const [rows, setRows] = useState<Application[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState("");

  async function getToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  async function load() {
    setLoading(true);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/owner-test-drive-applications",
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
          result.error || "Unable to load applications."
        );
      }

      setRows(result.applications ?? []);

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(
    id: string,
    applicationStatus: string
  ) {
    const application = rows.find(row => row.id === id);

    if (!application) {
      setMessage("Application not found.");
      return;
    }

    if (application.application_status === applicationStatus) {
      return;
    }

    if (
      applicationStatus === "CANCELLED" &&
      !window.confirm(
        `Cancel the test-drive application for ${application.customer_name}?`
      )
    ) {
      return;
    }

    setSavingId(id);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        "/api/owner-test-drive-applications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            id,
            application_status: applicationStatus
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Status update failed."
        );
      }

      await load();

      setMessage(
        `Application updated to ${applicationStatus}.`
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update application."
      );
    } finally {
      setSavingId("");
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Secure Test Drive Applications
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only applications with masked identity and
        driving licence information.
      </p>

      <div className="mb-8 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-5 py-3 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh Applications"}
        </button>

        <Link
          href="/admin/test-drives"
          className="rounded bg-zinc-700 px-5 py-3"
        >
          Legacy Test Drives
        </Link>
      </div>

      <p role="status" className="mb-6 text-yellow-300">
        {message}
      </p>

      <div className="space-y-5">
        {rows.map(row => (
          <section
            key={row.id}
            className="rounded-xl bg-zinc-900 p-6"
          >
            <h2 className="text-xl font-bold">
              {row.customer_name}
            </h2>

            <p>Vehicle: {row.vehicle}</p>
            <p>Phone: {row.phone}</p>
            <p>Preferred Date: {row.preferred_date}</p>

            <p>
              {row.identity_type}: ****{row.identity_last4}
            </p>

            <p>
              Driving Licence: ****{row.licence_last4}
            </p>

            <p>Licence Class: {row.licence_class}</p>
            <p>Licence Expiry: {row.licence_expiry}</p>

            <p>
              Verification: {row.verification_status}
            </p>

            <label className="mt-5 block">
              Application Status

              <select
                value={row.application_status}
                disabled={savingId === row.id}
                onChange={e =>
                  updateStatus(row.id, e.target.value)
                }
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              >
                {STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </section>
        ))}
      </div>

      {!loading && rows.length === 0 && !message && (
        <p>No secure applications found.</p>
      )}
    </main>
  );
}
