"use client";

import Link from "next/link";
import PublicVehicleThumbnail from "./PublicVehicleThumbnail";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import {
  publicText,
  publicVehicleStatus
} from "../lib/public-translations";

type Props = {
  title: string;
  price: string;
  year: number | string | null;
  mileage: string;
  image: string;
  slug: string;
  status: string;
};

export default function VehicleCard({
  title,
  price,
  year,
  mileage,
  image,
  slug,
  status
}: Props) {
  const { lang } = usePublicLanguage();
  const text = publicText(lang);

  const normalizedStatus = (status || "").toUpperCase();

  const badgeColor =
    normalizedStatus === "AVAILABLE"
      ? "bg-green-600"
      : normalizedStatus === "RESERVED"
      ? "bg-amber-500"
      : "bg-red-600";

  const displayPrice =
    price === "Contact For Best Offer"
      ? text.contactOffer
      : price;

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-zinc-900 transition-colors hover:bg-zinc-800">

      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-zinc-800">

        <PublicVehicleThumbnail
          stockNo={slug}
          fallback={image || "/hero.jpg"}
          alt={title}
          className="h-full w-full object-cover"
        />

        {normalizedStatus && (
          <span
            className={`absolute right-3 top-3 z-10 max-w-[85%] rounded-full px-3 py-1 text-center text-xs font-bold text-white ${badgeColor}`}
          >
            {publicVehicleStatus(status, lang)}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">

        <h3 className="mb-2 break-words text-xl font-bold sm:text-2xl">
          {title}
        </h3>

        <p className="mb-4 break-words text-xl font-bold sm:text-2xl">
          {displayPrice}
        </p>

        <div className="space-y-1 text-sm text-zinc-400">
          <p>
            {text.year}: {year ?? text.notAvailable}
          </p>

          <p>
            {text.mileage}: {mileage || text.notAvailable}
          </p>
        </div>

        <Link
          href={`/vehicles/${encodeURIComponent(slug)}`}
          className="mt-auto block w-full rounded-lg bg-white px-4 py-3 pt-3 text-center font-semibold text-black"
        >
          {text.viewDetails}
        </Link>
      </div>
    </article>
  );
}
