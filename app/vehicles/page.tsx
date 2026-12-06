"use client";

import { useState } from "react";
import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";
import { vehicles } from "../../data/vehicles";
import { makes } from "../../data/makes";
import { prices } from "../../data/prices";

export default function VehiclesPage() {
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [showSold, setShowSold] = useState(false);

  const filteredVehicles = vehicles.filter((v) => {
    const matchSearch =
      (v.make + " " + v.model).toLowerCase().includes(search.toLowerCase());

    const matchMake =
      make === "All" ||
      v.make.toLowerCase().includes(make.toLowerCase());

    const price = Number(
      v.price.replace("RM", "").replace(/,/g, "").trim()
    );

    let matchPrice = true;

    if (priceRange === "Under 120000") {
      matchPrice = price < 120000;
    }

    if (priceRange === "120000-180000") {
      matchPrice =
        price >= 120000 &&
        price <= 180000;
    }

    if (priceRange === "Above 180000") {
      matchPrice = price > 180000;
    }

    const matchStatus =
      showSold || v.status !== "Sold";

    return (
      matchSearch &&
      matchMake &&
      matchPrice &&
      matchStatus
    );
  });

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

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <input
            type="text"
            placeholder="Search vehicles..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <select
            value={make}
            onChange={(e) =>
              setMake(e.target.value)
            }
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          >
            {makes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) =>
              setPriceRange(e.target.value)
            }
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          >
            {prices.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>

        <label className="mb-6 flex items-center gap-3">
          <input
            type="checkbox"
            checked={showSold}
            onChange={(e) =>
              setShowSold(e.target.checked)
            }
          />
          Show Sold Vehicles
        </label>

        <div className="mb-6 text-zinc-400">
          {filteredVehicles.length} vehicle(s) found
        </div>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.slug}
              slug={vehicle.slug}
              title={vehicle.make + " " + vehicle.model}
              price={vehicle.price}
              year={vehicle.year}
              mileage={vehicle.mileage}
              image={vehicle.image}
              status={vehicle.status}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
