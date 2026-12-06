"use client";

import { useState } from "react";
import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";
import { vehicles } from "../../data/vehicles";

export default function VehiclesPage() {
  const [search, setSearch] = useState("");

  const filteredVehicles = vehicles.filter((v) =>
    v.title.toLowerCase().includes(search.toLowerCase())
  );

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

        <input
          type="text"
          placeholder="Search vehicles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-10 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4 text-white"
        />

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.slug}
              title={vehicle.title}
              price={vehicle.price}
              year={vehicle.year}
              mileage={vehicle.mileage}
              image={vehicle.image}
              slug={vehicle.slug}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
