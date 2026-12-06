"use client";

import { useState } from "react";

export default function TestDriveBooking({
  vehicleName,
}: {
  vehicleName: string;
}) {
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");
  const [date,setDate] = useState("");

  const [loading,setLoading] = useState(false);
  const [success,setSuccess] = useState(false);

  async function submitBooking() {
    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/test-drives",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              vehicle: vehicleName,
              customerName: name,
              phone,
              preferredDate: date,
            }),
          }
        );

      if (!response.ok) {
        throw new Error();
      }

      setSuccess(true);

      window.open(
        "https://wa.me/60197585987?text=" +
        encodeURIComponent(
`Test Drive Booking

Vehicle:
${vehicleName}

Customer:
${name}

Phone:
${phone}

Preferred Date:
${date}`
        ),
        "_blank"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Book A Test Drive
      </h2>

      <div className="grid gap-4">

        <input
          value={name}
          onChange={(e)=>
            setName(e.target.value)
          }
          placeholder="Full Name"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={phone}
          onChange={(e)=>
            setPhone(e.target.value)
          }
          placeholder="Mobile Number"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          type="date"
          value={date}
          onChange={(e)=>
            setDate(e.target.value)
          }
          className="rounded-lg bg-zinc-800 p-3"
        />

        {success && (
          <div className="rounded-lg bg-green-700 p-3">
            Test drive booking saved.
          </div>
        )}

        <button
          disabled={
            !name ||
            !phone ||
            !date ||
            loading
          }
          onClick={submitBooking}
          className="rounded-lg bg-white px-5 py-3 font-bold text-black disabled:bg-zinc-700 disabled:text-white"
        >
          {loading
            ? "Submitting..."
            : "Book Test Drive"}
        </button>

      </div>
    </div>
  );
}
