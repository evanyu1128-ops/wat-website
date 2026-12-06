"use client";

import { useState } from "react";

export default function TradeInValuation() {
  const [make,setMake] = useState("");
  const [model,setModel] = useState("");
  const [year,setYear] = useState("");
  const [mileage,setMileage] = useState("");
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");

  const canSubmit =
    make &&
    model &&
    year &&
    mileage &&
    name &&
    phone;

  const whatsappUrl =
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
    );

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

        {canSubmit ? (
          <a
            href={whatsappUrl}
            target="_blank"
            className="rounded-lg bg-white px-5 py-3 text-center font-bold text-black"
          >
            Request Trade-In Valuation
          </a>
        ) : (
          <button
            disabled
            className="rounded-lg bg-zinc-700 px-5 py-3"
          >
            Complete All Fields
          </button>
        )}

      </div>
    </div>
  );
}
