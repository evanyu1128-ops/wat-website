"use client";
import PublicAnalyticsTracker from "./PublicAnalyticsTracker";

import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { publicPageText, publicText } from "../lib/public-translations";
import TestDriveBooking from "./TestDriveBooking";

type Props = {
  vehicle: {
    stock_no: string;
    make: string;
    model: string;
    variant: string | null;
    year: number | null;
    price: number | null;
    show_price: boolean;
    plate_no: string | null;
    engine_cc: number | null;
    transmission: string | null;
    fuel_type: string | null;
    insurance_company: string | null;
    roadtax_expiry: string | null;
    puspakom_result: string | null;
  };
};

export default function PublicVehicleDetailsContent({
  vehicle
}: Props) {
  const { lang } = usePublicLanguage();
  const text = publicPageText(lang);
  const common = publicText(lang);

  const fields = [
    [text.stockNo, vehicle.stock_no],
    [text.plate, vehicle.plate_no],
    [common.year, vehicle.year],
    [text.engine, vehicle.engine_cc],
    [text.transmission, vehicle.transmission],
    [text.fuel, vehicle.fuel_type],
    [text.insurance, vehicle.insurance_company],
    [text.roadTax, vehicle.roadtax_expiry],
    [text.puspakom, vehicle.puspakom_result]
  ];

  return (
    <>
      <PublicAnalyticsTracker eventType="VEHICLE_VIEW" stockNo={vehicle.stock_no} />
      <h1 className="text-5xl font-bold">
        {vehicle.make} {vehicle.model}
      </h1>

      <div className="mt-2 text-zinc-400">
        {vehicle.variant || ""}
      </div>

      <div className="mt-4 text-4xl font-bold">
        {vehicle.show_price && vehicle.price != null
          ? `RM ${vehicle.price}`
          : common.contactOffer}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {fields.map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded bg-zinc-900 p-4"
          >
            {label}: {value ?? common.notAvailable}
          </div>
        ))}
      </div>

      <TestDriveBooking vehicleName={vehicle.stock_no} />
    </>
  );
}
