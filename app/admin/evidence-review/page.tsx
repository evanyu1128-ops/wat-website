"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";

const DEFAULT_ID =
  "229e224f-2044-4381-b5f2-18419b2f040d";

const CHECKS = [
  ["registration_matches", "Registration number matches"],
  ["chassis_matches", "Chassis number matches"],
  ["engine_matches", "Engine number matches"],
  ["reference_matches", "Inspection reference matches"],
  ["date_matches", "Inspection date matches"],
  ["result_matches", "Inspection result matches"]
] as const;

type Review = {
  id: string;
  review_decision: string;
  review_notes: string;
  reviewed_at: string;
};

type ReviewData = {
  inspection: {
    id: string;
    stock_no: string;
    inspection_type: string;
    inspection_result: string;
    inspection_date: string | null;
    inspection_reference: string | null;
    document_storage_path: string | null;
    document_verified: boolean;
  };
  security: {
    integrity_status: string;
    malware_scan_status: string;
    review_status: string;
    expected_sha256: string;
  };
  reviews: Review[];
};

export default function EvidenceReviewPage() {
  const [inspectionId, setInspectionId] = useState(DEFAULT_ID);
  const [data, setData] = useState<ReviewData | null>(null);
  const [checks, setChecks] =
    useState<Record<string, boolean | null>>({});
  const [decision, setDecision] = useState("NEEDS_INFO");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function getToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  async function load() {
    setLoading(true);
    setData(null);
    setMessage("");

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const response = await fetch(
        `/api/evidence-review?inspection_id=${encodeURIComponent(inspectionId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: "no-store"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Load failed.");
      }

      setData(result);
      setChecks({});
      setDecision("NEEDS_INFO");
      setNotes("");
      setMessage("Evidence review loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Load failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function previewPdf() {
    if (!data?.inspection.document_storage_path) return;

    try {
      const { data: signed, error } = await supabase.storage
        .from("wat-private-documents")
        .createSignedUrl(
          data.inspection.document_storage_path,
          60
        );

      if (error || !signed?.signedUrl) {
        throw error ?? new Error("Unable to open PDF.");
      }

      window.open(
        signed.signedUrl,
        "_blank",
        "noopener,noreferrer"
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to preview PDF."
      );
    }
  }

  async function saveReview() {
    if (!data || saving) return;

    if (
      decision === "MATCH" &&
      data.inspection.inspection_result !== "PASS"
    ) {
      setMessage("Inspection must be PASS before MATCH.");
      return;
    }

    if (
      decision === "MATCH" &&
      CHECKS.some(([field]) => checks[field] !== true)
    ) {
      setMessage("All six checks must pass for MATCH.");
      return;
    }

    if (notes.trim().length < 10) {
      setMessage("Enter at least 10 characters of review notes.");
      return;
    }

    const confirmed = window.confirm(
      `Record ${decision} review for ${data.inspection.stock_no}?\n\n` +
      "This records a review only. It does not approve the document."
    );

    if (!confirmed) return;

    setSaving(true);

    try {
      const token = await getToken();

      if (!token) throw new Error("Owner login required.");

      const payload: Record<string, unknown> = {
        inspection_id: data.inspection.id,
        decision,
        notes: notes.trim()
      };

      for (const [field] of CHECKS) {
        payload[field] = checks[field] ?? null;
      }

      const response = await fetch("/api/evidence-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Review failed.");
      }

      setMessage("Review recorded. Approval remains BLOCKED.");

      await load();

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to record review."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        PUSPAKOM Evidence Review
      </h1>

      <p className="mb-6 text-zinc-400">
        Compare uploaded evidence against the recorded inspection.
        Review does not constitute official PUSPAKOM verification.
      </p>

      <div className="flex flex-wrap gap-3">
        <input
          aria-label="Inspection ID"
          value={inspectionId}
          onChange={e => setInspectionId(e.target.value)}
          className="min-w-0 flex-1 rounded bg-zinc-800 p-3"
        />

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded bg-blue-600 px-6 py-3"
        >
          {loading ? "Loading..." : "Load Review"}
        </button>
      </div>

      {data && (
        <>
          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-4 text-2xl font-bold">
              Inspection & Security
            </h2>

            <p>Vehicle: {data.inspection.stock_no}</p>
            <p>Inspection: {data.inspection.inspection_type}</p>
            <p>Result: {data.inspection.inspection_result}</p>
            <p>Integrity: {data.security.integrity_status}</p>
            <p>Malware: {data.security.malware_scan_status}</p>
            <p>Review: {data.security.review_status}</p>

            <p className="mt-3 break-all text-sm">
              SHA-256: {data.security.expected_sha256}
            </p>

            <button
              type="button"
              onClick={previewPdf}
              className="mt-5 rounded bg-blue-600 px-5 py-3"
            >
              Preview Private PDF
            </button>

            <p className="mt-4 font-bold text-yellow-300">
              Document approval remains BLOCKED.
            </p>
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Document Comparison
            </h2>

            <div className="space-y-5">
              {CHECKS.map(([field, label]) => (
                <label key={field} className="block">
                  {label}

                  <select
                    value={
                      checks[field] === true
                        ? "YES"
                        : checks[field] === false
                        ? "NO"
                        : "UNKNOWN"
                    }
                    onChange={e =>
                      setChecks(current => ({
                        ...current,
                        [field]:
                          e.target.value === "YES"
                            ? true
                            : e.target.value === "NO"
                            ? false
                            : null
                      }))
                    }
                    className="mt-2 w-full rounded bg-zinc-800 p-3"
                  >
                    <option value="UNKNOWN">Not Checked</option>
                    <option value="YES">Matches</option>
                    <option value="NO">Does Not Match</option>
                  </select>
                </label>
              ))}
            </div>


            {data.inspection.inspection_result !== "PASS" && (
              <div
                role="alert"
                className="mt-6 rounded border border-amber-700 bg-amber-950 p-4 text-amber-200"
              >
                Inspection must be PASS before MATCH can be recorded.
                Current inspection result:
                {" "}
                <strong>{data.inspection.inspection_result}</strong>.
                NEEDS_INFO and MISMATCH remain available.
              </div>
            )}

            <label className="mt-6 block">
              Review Decision

              <select
                value={decision}
                onChange={e => setDecision(e.target.value)}
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              >
                <option value="NEEDS_INFO">NEEDS INFO</option>
                <option value="MISMATCH">MISMATCH</option>
                <option
                  value="MATCH"
                  disabled={data.inspection.inspection_result !== "PASS"}
                >
                  MATCH
                </option>
              </select>
            </label>

            <label className="mt-6 block">
              Review Notes

              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={5}
                maxLength={5000}
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              />
            </label>

            <button
              type="button"
              onClick={saveReview}
              disabled={saving}
              className="mt-6 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
            >
              {saving ? "Recording..." : "Record Review"}
            </button>
          </section>

          <section className="mt-8 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-5 text-2xl font-bold">
              Review History ({data.reviews.length})
            </h2>

            {data.reviews.map(review => (
              <div
                key={review.id}
                className="mb-4 rounded bg-zinc-800 p-4"
              >
                <p className="font-bold">
                  {review.review_decision}
                </p>

                <p>{review.review_notes}</p>

                <p className="mt-2 text-sm text-zinc-400">
                  {review.reviewed_at}
                </p>
              </div>
            ))}
          </section>
        </>
      )}

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
