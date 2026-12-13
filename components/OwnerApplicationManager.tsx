"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { ownerFetch } from "../lib/owner-fetch";

type ApplicationKind = "LOAN" | "TRADE_IN";

type ApplicationRow = {
  id: string;
  customer_name: string | null;
  phone: string | null;
  vehicle?: string | null;
  finance_type?: string | null;
  finance_status?: string | null;
  approved_amount?: number | string | null;
  bank_reference_no?: string | null;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  mileage?: number | null;
  status?: string | null;
  offer_amount?: number | string | null;
  follow_up_date?: string | null;
  notes?: string | null;
};

const LOAN_STATUSES = [
  "NEW_APPLICATION",
  "CUSTOMER_CONTACTED",
  "DOCUMENTS_PENDING",
  "SUBMITTED_TO_BANK",
  "BANK_APPROVED",
  "BANK_REJECTED",
  "CUSTOMER_ACCEPTED",
  "CUSTOMER_DECLINED",
  "VEHICLE_DELIVERED",
  "CLOSED"
];

const TRADE_STATUSES = [
  "NEW",
  "INSPECTED",
  "VALUED",
  "OFFER_SENT",
  "ACCEPTED",
  "REJECTED",
  "CLOSED"
];

export default function OwnerApplicationManager({
  kind
}: {
  kind: ApplicationKind;
}) {
  const isLoan = kind === "LOAN";

  const table = isLoan
    ? "loan_applications"
    : "trade_ins";

  const endpoint = isLoan
    ? "/api/loan-update"
    : "/api/trade-in-update";

  const statuses = isLoan
    ? LOAN_STATUSES
    : TRADE_STATUSES;

  const [rows, setRows] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        setPageError("Unable to load applications: " + error.message);
      } else {
        setRows(data ?? []);
      }

      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [table]);

  function updateRow(
    id: string,
    field: keyof ApplicationRow,
    value: string
  ) {
    if (saving[id]) return;

    setRows(current =>
      current.map(row =>
        row.id === id
          ? { ...row, [field]: value }
          : row
      )
    );

    setMessages(current => ({
      ...current,
      [id]: ""
    }));
  }

  async function saveRow(row: ApplicationRow) {
    if (saving[row.id]) return;

    const status = isLoan
      ? row.finance_status
      : row.status;

    if (!status || !statuses.includes(status)) {
      setMessages(current => ({
        ...current,
        [row.id]: "Invalid application status."
      }));

      setErrors(current => ({
        ...current,
        [row.id]: true
      }));

      return;
    }

    const amountValue = isLoan
      ? row.approved_amount
      : row.offer_amount;

    const amount =
      amountValue === "" ||
      amountValue === null ||
      amountValue === undefined
        ? null
        : Number(amountValue);

    if (
      amount !== null &&
      (!Number.isFinite(amount) || amount < 0)
    ) {
      setMessages(current => ({
        ...current,
        [row.id]: "Enter a valid non-negative amount."
      }));

      setErrors(current => ({
        ...current,
        [row.id]: true
      }));

      return;
    }

    setSaving(current => ({
      ...current,
      [row.id]: true
    }));

    setMessages(current => ({
      ...current,
      [row.id]: "Saving..."
    }));

    setErrors(current => ({
      ...current,
      [row.id]: false
    }));

    try {
      const payload = isLoan
        ? {
            id: row.id,
            customer_name: row.customer_name,
            finance_status: status,
            approved_amount: amount,
            bank_reference_no: row.bank_reference_no || null,
            notes: row.notes || null
          }
        : {
            id: row.id,
            customer_name: row.customer_name,
            status,
            offer_amount: amount,
            follow_up_date: row.follow_up_date || null,
            notes: row.notes || null
          };

      const response = await ownerFetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const body = await response.json().catch(() => null);

      if (!response.ok || body?.success !== true) {
        throw new Error(
          body?.error?.message ||
          body?.error ||
          `Save failed (HTTP ${response.status}).`
        );
      }

      const { data: verified, error: verifyError } =
        await supabase
          .from(table)
          .select("*")
          .eq("id", row.id)
          .maybeSingle();

      if (verifyError || !verified) {
        throw new Error(
          "Save response received, but database verification failed."
        );
      }

      const verifiedStatus = isLoan
        ? verified.finance_status
        : verified.status;

      const verifiedAmount = isLoan
        ? verified.approved_amount
        : verified.offer_amount;

      const normalizedAmount = (
        value: unknown
      ): number | null => {
        if (
          value === null ||
          value === undefined ||
          value === ""
        ) {
          return null;
        }

        const number = Number(value);

        return Number.isFinite(number)
          ? number
          : null;
      };

      const verifiedNotes =
        String(verified.notes ?? "").trim();

      const expectedNotes =
        String(payload.notes ?? "").trim();

      const verifiedReference =
        String(
          isLoan
            ? verified.bank_reference_no ?? ""
            : verified.follow_up_date ?? ""
        ).trim();

      const expectedReference =
        String(
          isLoan
            ? row.bank_reference_no ?? ""
            : row.follow_up_date ?? ""
        ).trim();

      if (
        verifiedStatus !== status ||
        normalizedAmount(verifiedAmount) !== amount ||
        verifiedNotes !== expectedNotes ||
        verifiedReference !== expectedReference
      ) {
        throw new Error(
          "Saved values do not match the database. Please review."
        );
      }

      setRows(current =>
        current.map(item =>
          item.id === row.id ? verified : item
        )
      );

      setMessages(current => ({
        ...current,
        [row.id]: "Saved and verified successfully."
      }));

    } catch (error) {
      setErrors(current => ({
        ...current,
        [row.id]: true
      }));

      setMessages(current => ({
        ...current,
        [row.id]:
          error instanceof Error
            ? error.message
            : "Unable to save application."
      }));

    } finally {
      setSaving(current => ({
        ...current,
        [row.id]: false
      }));
    }
  }

  return (
    <main className="min-h-screen bg-black px-4 py-8 text-white md:px-10">
      <div className="mx-auto max-w-7xl">

        <h1 className="mb-3 text-3xl font-bold md:text-5xl">
          {isLoan ? "Loan Applications" : "Trade-In Requests"}
        </h1>

        <p className="mb-8 text-sm text-zinc-400">
          Owner management workspace. Changes are verified
          against the database after saving.
        </p>

        {loading && (
          <p role="status">Loading applications...</p>
        )}

        {pageError && (
          <p role="alert" className="mb-6 text-red-400">
            {pageError}
          </p>
        )}

        {!loading && !pageError && rows.length === 0 && (
          <p>No applications found.</p>
        )}

        <div className="space-y-6">
          {rows.map(row => (
            <section
              key={row.id}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-5 md:p-7"
            >
              <h2 className="mb-4 text-xl font-bold">
                {row.customer_name || "Unnamed Applicant"}
              </h2>

              <div className="mb-6 grid gap-2 text-sm text-zinc-300 md:grid-cols-2">
                {isLoan ? (
                  <>
                    <p>Vehicle: {row.vehicle || "N/A"}</p>
                    <p>Finance: {row.finance_type || "N/A"}</p>
                  </>
                ) : (
                  <>
                    <p>
                      Vehicle: {row.make || ""} {row.model || ""}
                    </p>
                    <p>Year: {row.year ?? "N/A"}</p>
                    <p>Mileage: {row.mileage ?? "N/A"}</p>
                  </>
                )}

                <p>Phone: {row.phone || "N/A"}</p>
              </div>

              <fieldset
                disabled={Boolean(saving[row.id])}
                className="space-y-5 disabled:opacity-60"
              >
                <div>
                  <label
                    htmlFor={`status-${row.id}`}
                    className="mb-2 block text-sm font-semibold"
                  >
                    Application Status
                  </label>

                  <select
                    id={`status-${row.id}`}
                    value={
                      isLoan
                        ? row.finance_status || "NEW_APPLICATION"
                        : row.status || "NEW"
                    }
                    onChange={event =>
                      updateRow(
                        row.id,
                        isLoan ? "finance_status" : "status",
                        event.target.value
                      )
                    }
                    className="w-full rounded bg-zinc-800 p-3 md:max-w-md"
                  >
                    {statuses.map(value => (
                      <option key={value} value={value}>
                        {value.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`amount-${row.id}`}
                      className="mb-2 block text-sm font-semibold"
                    >
                      {isLoan ? "Approved Amount (RM)" : "Offer Amount (RM)"}
                    </label>

                    <input
                      id={`amount-${row.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        isLoan
                          ? row.approved_amount ?? ""
                          : row.offer_amount ?? ""
                      }
                      onChange={event =>
                        updateRow(
                          row.id,
                          isLoan ? "approved_amount" : "offer_amount",
                          event.target.value
                        )
                      }
                      className="w-full rounded bg-zinc-800 p-3"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`reference-${row.id}`}
                      className="mb-2 block text-sm font-semibold"
                    >
                      {isLoan ? "Bank Reference" : "Follow-Up Date"}
                    </label>

                    <input
                      id={`reference-${row.id}`}
                      type={isLoan ? "text" : "date"}
                      value={
                        isLoan
                          ? row.bank_reference_no ?? ""
                          : row.follow_up_date ?? ""
                      }
                      onChange={event =>
                        updateRow(
                          row.id,
                          isLoan ? "bank_reference_no" : "follow_up_date",
                          event.target.value
                        )
                      }
                      className="w-full rounded bg-zinc-800 p-3"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`notes-${row.id}`}
                    className="mb-2 block text-sm font-semibold"
                  >
                    Notes
                  </label>

                  <textarea
                    id={`notes-${row.id}`}
                    rows={3}
                    value={row.notes ?? ""}
                    onChange={event =>
                      updateRow(
                        row.id,
                        "notes",
                        event.target.value
                      )
                    }
                    className="w-full rounded bg-zinc-800 p-3"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void saveRow(row)}
                  disabled={Boolean(saving[row.id])}
                  className="rounded bg-green-600 px-6 py-3 font-semibold hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving[row.id] ? "Saving..." : "Save Changes"}
                </button>
              </fieldset>

              {messages[row.id] && (
                <p
                  role="status"
                  aria-live="polite"
                  className={
                    "mt-4 text-sm " +
                    (
                      errors[row.id]
                        ? "text-red-400"
                        : "text-green-400"
                    )
                  }
                >
                  {messages[row.id]}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
