"use client";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";


import {
  publicText,
  publicVehicleStatus
} from "../lib/public-translations";
// WAT_PUBLIC_CARD_I18N_V1

import PublicVehicleThumbnail from "./PublicVehicleThumbnail";
import Link from "next/link";
import Image from "next/image";


export default function VehicleCard({
  title,
  price,
  year,
  mileage,
  image,
  slug,
  status,
}: {
  title: string;
  price: string;
  year: string;
  mileage: string;
  image: string;
  slug: string;
  status: string;
}) {
  const { lang } = usePublicLanguage();
  const text = publicText(lang);




  const badgeColor =
    status === "Available"
      ? "bg-green-600"
      : status === "Reserved"
      ? "bg-yellow-500"
      : "bg-red-600";

  const translatedStatus =
    lang === "ms"
      ? status === "Available"
        ? "Tersedia"
        : status === "Reserved"
        ? "Ditempah"
        : status === "Sold"
        ? "Dijual"
        : status
      : status;

  return (
    <div className="overflow-hidden rounded-2xl bg-zinc-900 transition hover:scale-[1.02] hover:bg-zinc-800">

      <div className="relative h-64">

        <PublicVehicleThumbnail
  stockNo={slug}
  fallback={image}
  alt={title}
  className="object-cover"
/>

        <div
          className={`absolute right-4 top-4 rounded-full px-3 py-1 text-sm font-bold text-white ${badgeColor}`}
        >
          {translatedStatus}
        </div>

      </div>

      <div className="p-6">

        <h3 className="mb-2 text-2xl font-bold">
          {title}
        </h3>

        <p className="mb-4 text-3xl font-bold">
          {price}
        </p>

        <div className="text-zinc-400">
          <p>
            {lang === "ms" ? "Tahun" : "Year"}:
            {" "}
            {year}
          </p>

          <p>
            {lang === "ms" ? "Perbatuan" : "Mileage"}:
            {" "}
            {mileage}
          </p>
        </div>

        <Link
          href={`/vehicles/${slug}`}
          className="mt-6 block w-full rounded-lg bg-white px-4 py-3 text-center font-semibold text-black"
        >
          {lang === "ms"
            ? "Lihat Butiran"
            : "View Details"}
        </Link>

      </div>

    </div>
  );
}
