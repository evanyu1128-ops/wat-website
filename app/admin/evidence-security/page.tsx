"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Audit = {
  id: string;
  scan_result: string;
  scanner_name: string;
  scanner_version: string;
  file_size_bytes: number;
  sha256: string;
  scanned_at: string;
};

type Security = {
  stock_no: string;
  integrity_status: string;
  malware_scan_status: string;
  review_status: string;
  scanner_version: string | null;
  scanned_at: string | null;
  expected_sha256: string;
  calculated_sha256: string | null;
  file_size_bytes: number | null;
};

type Result = {
  inspection: {
    inspection_result: string;
    document_verified: boolean;
  };
  security: Security;
  audit: Audit[];
  audit_count: number;
  latest_audit_matches: boolean;
  hashes_match: boolean;
  scan_age_hours: number | null;
  scan_recent: boolean;
  ready_for_manual_review: boolean;
  approval_allowed: boolean;
};

const DEFAULT_INSPECTION =
  "229e224f-2044-4381-b5f2-18419b2f040d";

export default function EvidenceSecurityPage() {
  const [inspectionId, setInspectionId] =
    useState(DEFAULT_INSPECTION);

  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    setResult(null);
    setMessage("");

    try {
      const { data: sessionData } =
        await supabase.auth.getSession();

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("Owner login required.");
      }

      const response = await fetch(
        `/api/evidence-scan-history?inspection_id=${encodeURIComponent(inspectionId.trim())}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to load evidence history."
        );
      }

      setResult(data);
      setMessage("Evidence security history loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load evidence."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Evidence Security & Scan Audit
      </h1>

      <p className="mb-6 text-zinc-400">
        Owner-only integrity, malware scanning and audit history.
        This page cannot approve documents.
      </p>

      <div className="flex flex-wrap gap-3">
        <label className="min-w-0 flex-1">
          Inspection ID

          <input
            value={inspectionId}
            onChange={e => setInspectionId(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          />
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={load}
            disabled={loading || !inspectionId.trim()}
            className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Security History"}
          </button>
        </div>
      </div>

      {result && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Current Security Status
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <p>Vehicle: {result.security.stock_no}</p>
              <p>Integrity: {result.security.integrity_status}</p>
              <p>Malware: {result.security.malware_scan_status}</p>
              <p>Review: {result.security.review_status}</p>
              <p>Inspection: {result.inspection.inspection_result}</p>
              <p>
                Document Verified:
                {" "}
                {result.inspection.document_verified ? "YES" : "NO"}
              </p>
              <p>
                Hashes Match:
                {" "}
                {result.hashes_match ? "YES" : "NO"}
              </p>
              <p>
                Latest Audit Matches:
                {" "}
                {result.latest_audit_matches ? "YES" : "NO"}
              </p>
              <p>
                Scan Age:
                {" "}
                {result.scan_age_hours ?? "N/A"} hours
              </p>
              <p>
                Scan Recent:
                {" "}
                {result.scan_recent ? "YES" : "NO"}
              </p>
            </div>

            <p className="mt-5 break-all text-sm">
              SHA-256: {result.security.expected_sha256}
            </p>

            <div className="mt-6 rounded bg-zinc-800 p-4">
              <p className="font-bold">
                Manual Review Readiness:
                {" "}
                {result.ready_for_manual_review
                  ? "READY FOR REVIEW"
                  : "NOT READY"}
              </p>

              <p className="mt-2 font-bold text-yellow-300">
                Approval: BLOCKED
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                A clean scan does not establish document authenticity.
                Explicit review and approval controls are not enabled.
              </p>
            </div>
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Scan Audit History ({result.audit_count})
            </h2>

            {result.audit.length === 0 && (
              <p className="text-zinc-400">
                No scan audit records found.
              </p>
            )}

            <div className="space-y-4">
              {result.audit.map(record => (
                <div
                  key={record.id}
                  className="rounded-lg bg-zinc-800 p-5"
                >
                  <p className="font-bold">
                    Result: {record.scan_result}
                  </p>

                  <p>Scanner: {record.scanner_version}</p>
                  <p>File Size: {record.file_size_bytes} bytes</p>
                  <p>Scanned: {record.scanned_at}</p>

                  <p className="mt-3 break-all text-sm">
                    SHA-256: {record.sha256}
                  </p>

                  <p className="mt-2 break-all text-xs text-zinc-400">
                    Audit ID: {record.id}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <div className="mt-8">
        <Link
          href="/admin/puspakom-evidence"
          className="underline"
        >
          Return to PUSPAKOM Evidence
        </Link>
      </div>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
