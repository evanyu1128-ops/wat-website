"use client";
import PublicAnalyticsTracker from "../../components/PublicAnalyticsTracker";

import { useEffect,useState } from "react";

import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";
import { usePublicLanguage } from "../components/PublicLanguageProvider";
import { publicText } from "../../lib/public-translations";
// WAT_PUBLIC_INVENTORY_I18N_V1


export default function VehiclesPage() {
 const { lang } = usePublicLanguage();
 const text = publicText(lang);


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
      <PublicAnalyticsTracker eventType="INVENTORY_VIEW" />

      <Navbar />

      <section className="px-10 py-16">

        <h1 className="mb-4 text-6xl font-bold">
          {text.vehicleInventory}
        </h1>

        <p className="mb-8 text-zinc-400">
          {text.browseVehicles}
        </p>

        {loading && (
          <div>{text.loading}</div>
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
