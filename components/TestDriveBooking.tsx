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

  const canSubmit =
    name.trim() &&
    phone.trim() &&
    date.trim();

  const whatsappUrl =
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
    );

  return (
    <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Book A Test Drive
      </h2>

      <div className="grid gap-4">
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

        <input
          type="date"
          value={date}
          onChange={(e)=>setDate(e.target.value)}
          className="rounded-lg bg-zinc-800 p-3"
        />

        {canSubmit ? (
          <a
            href={whatsappUrl}
            target="_blank"
            className="rounded-lg bg-white px-5 py-3 text-center font-bold text-black"
          >
            Book Test Drive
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
