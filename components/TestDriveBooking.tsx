"use client";

import Link from "next/link";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { publicPageText } from "../lib/public-translations";

export default function TestDriveBooking({
  vehicleName
}: {
  vehicleName: string;
}) {
  const { lang } = usePublicLanguage();
  const text = publicPageText(lang);

  const destination =
    `/test-drive?vehicle=${encodeURIComponent(vehicleName)}`;

  return (
    <section className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-4 text-2xl font-bold">
        {text.bookDrive}
      </h2>

      <p className="mb-5 text-zinc-400">
{text.bookingDescription}
      </p>

      <Link
        href={destination}
        className="inline-block rounded-lg bg-white px-6 py-3 font-bold text-black"
      >
        {text.secureBooking}
      </Link>
    </section>
  );
}
