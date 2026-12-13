"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";
import { ownerFetch } from "../../../lib/owner-fetch";

export default function AtomicNoteTestPage() {
  const [customerId, setCustomerId] = useState("");
  const [message, setMessage] = useState("");
  const [running, setRunning] = useState(false);

  async function run() {
    if (running) return;

    setRunning(true);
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

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(customerId)
      ) {
        throw new Error("Enter a valid synthetic customer UUID.");
      }

      const note = `WAT ATOMIC TEST ${crypto.randomUUID()}`;

      const response = await ownerFetch(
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

      const body = await response.json();

      if (!response.ok || !body.success) {
        throw new Error(
          body.error || "Atomic note submission failed."
        );
      }

      const [noteResult, activityResult] = await Promise.all([
        supabase
          .from("customer_notes")
          .select("id,customer_id,note")
          .eq("id", body.note_id)
          .maybeSingle(),

        supabase
          .from("activities")
          .select("id,customer_id,activity_type,description")
          .eq("id", body.activity_id)
          .maybeSingle()
      ]);

      if (
        noteResult.error ||
        activityResult.error ||
        noteResult.data?.note !== note ||
        activityResult.data?.description !== note ||
        activityResult.data?.activity_type !== "NOTE" ||
        noteResult.data?.customer_id !== customerId ||
        activityResult.data?.customer_id !== customerId
      ) {
        throw new Error(
          "Atomic write completed but verification failed."
        );
      }

      setMessage(
        `PASS: Atomic note and activity verified. Note ID: ${body.note_id}`
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Atomic note test failed."
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        Atomic Customer Note Verification
      </h1>

      <p className="mb-6 text-zinc-400">
        Use a dedicated synthetic customer only.
        This test creates one note and one activity.
        It does not delete existing records.
      </p>

      <label className="mb-2 block" htmlFor="customer-id">
        Synthetic Customer UUID
      </label>

      <input
        id="customer-id"
        value={customerId}
        onChange={event => setCustomerId(event.target.value)}
        className="mb-5 w-full max-w-xl rounded bg-zinc-800 p-3"
        placeholder="Synthetic customer UUID"
      />

      <button
        type="button"
        onClick={() => void run()}
        disabled={running}
        className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
      >
        {running ? "Verifying..." : "Run Atomic Note Test"}
      </button>

      <p role="status" className="mt-6 break-words text-yellow-300">
        {message}
      </p>
    </main>
  );
}
