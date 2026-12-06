"use client";

import { useState } from "react";

export default function TradeInValuation() {
  const [make,setMake] = useState("");
  const [model,setModel] = useState("");
  const [year,setYear] = useState("");
  const [mileage,setMileage] = useState("");
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");

  const [loading,setLoading] = useState(false);
  const [success,setSuccess] = useState(false);

  async function submitTradeIn() {
    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/trade-ins",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              make,
              model,
              year,
              mileage,
              customerName: name,
              phone,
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
`Trade-In Valuation Request

Customer:
${name}

Phone:
${phone}

Vehicle Make:
${make}

Vehicle Model:
${model}

Year:
${year}

Mileage:
${mileage}`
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
        Trade-In Valuation
      </h2>

      <div className="grid gap-4">

        <input
          value={make}
          onChange={(e)=>setMake(e.target.value)}
          placeholder="Vehicle Make"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={model}
          onChange={(e)=>setModel(e.target.value)}
          placeholder="Vehicle Model"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={year}
          onChange={(e)=>setYear(e.target.value)}
          placeholder="Year"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={mileage}
          onChange={(e)=>setMileage(e.target.value)}
          placeholder="Mileage"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={name}
          onChange={(e)=>setName(e.target.value)}
          placeholder="Full Name"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={phone}
          onChange={(e)=>setPhone(e.target.value)}
          placeholder="Mobile Number"
          className="rounded-lg bg-zinc-800 p-3"
        />

        {success && (
          <div className="rounded-lg bg-green-700 p-3">
            Trade-in request submitted.
          </div>
        )}

        <button
          disabled={
            !make ||
            !model ||
            !year ||
            !mileage ||
            !name ||
            !phone ||
            loading
          }
          onClick={submitTradeIn}
          className="rounded-lg bg-white px-5 py-3 font-bold text-black disabled:bg-zinc-700 disabled:text-white"
        >
          {loading
            ? "Submitting..."
            : "Request Trade-In Valuation"}
        </button>

      </div>
    </div>
  );
}
