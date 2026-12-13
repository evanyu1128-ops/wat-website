import TestDriveBooking from "../../../components/TestDriveBooking";
import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { Suspense } from "react";
import Navbar from "../../../components/Navbar";
import VehicleGallery from "../../../components/VehicleGallery";
import { notFound } from "next/navigation";
import { supabase } from "../../../lib/supabase";

async function getVehicle(
  stockNo:string
) {

  const result =
    await supabase
      .from("wat_public_vehicles")
      .select(PUBLIC_VEHICLE_FIELDS)
      .eq(
        "stock_no",
        stockNo
      )
      .eq("show_vehicle", true)
      .neq("public_status", "HIDDEN")
      .single();

  return result.data;

}

async function VehicleDetails({
  params,
}:{
  params: Promise<{slug:string}>
}) {

  const { slug } =
    await params;

  const vehicle =
    await getVehicle(slug);

  if (!vehicle) {
    notFound();
  }

  const price =
    vehicle.show_price
      ? `RM ${vehicle.price}`
      : "Contact For Best Offer";

  return (

    <main className="min-h-screen bg-black text-white">

      <Navbar />

      <section className="mx-auto max-w-7xl p-10">

        <VehicleGallery
          stockNo={vehicle.stock_no}
          heroImage={
            vehicle.hero_image ||
            "/hero.jpg"
          }
        />

        <h1 className="text-5xl font-bold">
          {vehicle.make} {vehicle.model}
        </h1>

        <div className="mt-2 text-zinc-400">
          {vehicle.variant || ""}
        </div>

        <div className="mt-4 text-4xl font-bold">
          {price}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">

          <div className="rounded bg-zinc-900 p-4">
            Stock No: {vehicle.stock_no}
          </div>



          <div className="rounded bg-zinc-900 p-4">
            Plate: {vehicle.plate_no || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Year: {vehicle.year}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Engine: {vehicle.engine_cc || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Transmission:
            {" "}
            {vehicle.transmission || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Fuel:
            {" "}
            {vehicle.fuel_type || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Insurance:
            {" "}
            {vehicle.insurance_company || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Road Tax:
            {" "}
            {vehicle.roadtax_expiry || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            PUSPAKOM:
            {" "}
            {vehicle.puspakom_result || "N/A"}
          </div>

        </div>
 <TestDriveBooking vehicleName={vehicle.stock_no} />
 </section>
 </main>

  );

}


export default function VehiclePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black p-10 text-white">
          Loading vehicle details...
        </main>
      }
    >
      <VehicleDetails params={params} />
    </Suspense>
  );
}
