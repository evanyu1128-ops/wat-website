"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { ownerFetch } from "../../../lib/owner-fetch";

type TestResult = {
  customer_id: string;
  note_id: string;
  activity_id: string;
  customer_name: string;
};

export default function AtomicNoteTestPage() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<TestResult | null>(null);
  const lock = useRef(false);

  async function run() {
    if (lock.current) return;

    lock.current = true;
    setRunning(true);
    setMessage("");
    setResult(null);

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

      const runId = crypto.randomUUID().slice(0, 8);
      const customerName = `WAT SYNTHETIC ATOMIC ${runId}`;
      const phone = "0190000000";

      const customerResponse = await ownerFetch(
        "/api/customers",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName: customerName,
            phone,
            email: `wat-atomic-${runId}@example.invalid`
          })
        }
      );

      const customerBody = await customerResponse.json();

      if (
        customerResponse.status !== 201 ||
        customerBody.success !== true ||
        !customerBody.customer?.id
      ) {
        throw new Error(
          customerBody.error || "Synthetic customer creation failed."
        );
      }

      const customerId = customerBody.customer.id;
      const note = `WAT ATOMIC TEST ${runId}`;

      const noteResponse = await ownerFetch(
        "/api/customer-notes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            customerId,
            note
          })
        }
      );

      const noteBody = await noteResponse.json();

      if (
        noteResponse.status !== 201 ||
        noteBody.success !== true ||
        !noteBody.note_id ||
        !noteBody.activity_id
      ) {
        throw new Error(
          noteBody.error || "Atomic note submission failed."
        );
      }

      const [customerResult, noteResult, activityResult] =
        await Promise.all([
          supabase
            .from("customers")
            .select("id,full_name")
            .eq("id", customerId)
            .maybeSingle(),

          supabase
            .from("customer_notes")
            .select("id,customer_id,note")
            .eq("id", noteBody.note_id)
            .maybeSingle(),

          supabase
            .from("activities")
            .select("id,customer_id,activity_type,description")
            .eq("id", noteBody.activity_id)
            .maybeSingle()
        ]);

      if (
        customerResult.error ||
        noteResult.error ||
        activityResult.error ||
        customerResult.data?.full_name !== customerName ||
        noteResult.data?.customer_id !== customerId ||
        noteResult.data?.note !== note ||
        activityResult.data?.customer_id !== customerId ||
        activityResult.data?.activity_type !== "NOTE" ||
        activityResult.data?.description !== note
      ) {
        throw new Error(
          "Synthetic records created, but atomic verification failed."
        );
      }

      setResult({
        customer_id: customerId,
        note_id: noteBody.note_id,
        activity_id: noteBody.activity_id,
        customer_name: customerName
      });

      setMessage(
        "PASS: Synthetic customer, note and activity verified."
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Atomic workflow test failed."
      );
    } finally {
      lock.current = false;
      setRunning(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <div className="mx-auto max-w-4xl">

        <h1 className="mb-5 text-4xl font-bold">
          Atomic Customer Note Verification
        </h1>

        <p className="mb-6 text-zinc-400">
          Creates one synthetic customer, one note and one activity.
          Existing customer records are not modified.
          Test records remain until controlled cleanup.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void run()}
            disabled={running}
            className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
          >
            {running ? "Running..." : "Run Synthetic Atomic Test"}
          </button>

          <Link
            href="/admin/operations"
            className="rounded bg-zinc-700 px-6 py-3"
          >
            Operations Centre
          </Link>
        </div>

        <p role="status" className="mt-6 text-yellow-300">
          {message}
        </p>

        {result && (
          <section className="mt-8 space-y-3 rounded-xl bg-zinc-900 p-6">
            <h2 className="text-xl font-bold text-green-400">
              Verified Synthetic Records
            </h2>

            <p>Customer: {result.customer_name}</p>
            <p className="break-all">
              Customer ID: {result.customer_id}
            </p>
            <p className="break-all">
              Note ID: {result.note_id}
            </p>
            <p className="break-all">
              Activity ID: {result.activity_id}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
