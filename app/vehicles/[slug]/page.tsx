import Navbar from "../../../components/Navbar";
import { notFound } from "next/navigation";

async function getVehicle(
  stockNo:string
) {

  const res =
    await fetch(
      `http://localhost:3001/api/public-vehicle?stock_no=${stockNo}`,
      {
        cache:"no-store"
      }
    );

  if (!res.ok) {
    return null;
  }

  return res.json();

}

export default async function VehiclePage({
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

        <img
          src={
            vehicle.hero_image ||
            "/hero.jpg"
          }
          alt={vehicle.model}
          className="mb-6 w-full rounded-2xl"
        />

        <h1 className="text-5xl font-bold">
          {vehicle.make}
          {" "}
          {vehicle.model}
        </h1>

        <div className="mt-2 text-zinc-400">
          {vehicle.variant || ""}
        </div>

        <div className="mt-4 text-4xl font-bold">
          {price}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">

          <div className="rounded bg-zinc-900 p-4">
            Stock No:
            {" "}
            {vehicle.stock_no}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Plate:
            {" "}
            {vehicle.plate_no || "N/A"}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Year:
            {" "}
            {vehicle.year}
          </div>

          <div className="rounded bg-zinc-900 p-4">
            Engine:
            {" "}
            {vehicle.engine_cc || "N/A"}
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

      </section>

    </main>

  );

}
