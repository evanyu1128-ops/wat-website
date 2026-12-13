"use client";

import { useEffect,useState } from "react";

import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";

export default function VehiclesPage() {

  const [vehicles,setVehicles] =
    useState<any[]>([]);

  const [loading,setLoading] =
    useState(true);

  useEffect(() => {

    async function load() {

      const r =
        await fetch(
          "/api/public-vehicles"
        );

      const d =
        await r.json();

      setVehicles(d || []);
      setLoading(false);

    }

    load();

  }, []);

  return (

    <main className="min-h-screen bg-black text-white">

      <Navbar />

      <section className="px-10 py-16">

        <h1 className="mb-4 text-6xl font-bold">
          Vehicle Inventory
        </h1>

        <p className="mb-8 text-zinc-400">
          Browse our available vehicles.
        </p>

        {loading && (
          <div>Loading...</div>
        )}

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">

          {vehicles.map((vehicle) => (

            <VehicleCard
              key={vehicle.id}
              slug={vehicle.stock_no}
              title={
                vehicle.make +
                " " +
                vehicle.model
              }
              price={
                vehicle.show_price
                ? `RM ${vehicle.price}`
                : "Contact For Best Offer"
              }
              year={vehicle.year}
              mileage={
                vehicle.show_mileage
                ? "Available"
                : "Hidden"
              }
              image={vehicle.hero_image || "/hero.jpg"}
              status={
                vehicle.public_status
              }
            />

          ))}

        </div>

      </section>

    </main>

  );

}
