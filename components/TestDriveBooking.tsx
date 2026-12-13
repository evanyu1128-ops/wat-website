"use client";

import Link from "next/link";

export default function TestDriveBooking({
  vehicleName
}: {
  vehicleName: string;
}) {
  const destination =
    `/test-drive?vehicle=${encodeURIComponent(vehicleName)}`;

  return (
    <section className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-4 text-2xl font-bold">
        Book a Test Drive
      </h2>

      <p className="mb-5 text-zinc-400">
        Complete the secure Malaysian test-drive application,
        including driving licence details and consent.
      </p>

      <Link
        href={destination}
        className="inline-block rounded-lg bg-white px-6 py-3 font-bold text-black"
      >
        Continue to Secure Booking
      </Link>
    </section>
  );
}
