"use client";
import PublicAnalyticsTracker from "../components/PublicAnalyticsTracker";

import { useEffect,useState } from "react";

import Navbar from "../components/Navbar";
import VehicleCard from "../components/VehicleCard";
import DealerProfile from "../components/DealerProfile";
import DealerContact from "../components/DealerContact";
import EnquiryForm from "../components/EnquiryForm";
import Footer from "../components/Footer";
import LocationSection from "../components/LocationSection";

import Image from "next/image";

import {
  usePublicLanguage
} from "./components/PublicLanguageProvider";

function HomeContent() {

  const { lang } =
    usePublicLanguage();

  const [featured,setFeatured] =
    useState<any[]>([]);

  useEffect(() => {

    async function load() {

      const r =
        await fetch(
          "/api/featured-vehicles"
        );

      const d =
        await r.json();

      setFeatured(d || []);

    }

    load();

  }, []);

  return (

    <main className="min-h-screen bg-black text-white">
      <PublicAnalyticsTracker eventType="HOME_VIEW" />

      <Navbar />

      <section className="relative h-[700px]">

        <Image
          src="/hero.jpg"
          alt="Wangsa Auto Trading 王勝車行"
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">

          <h1 className="mb-6 text-7xl font-bold">
            Wangsa Auto Trading 王勝車行
          </h1>

          <p className="mb-10 text-2xl text-zinc-200">
            {
              lang==="ms"
              ? "Kenderaan Terpakai Premium"
              : "Premium Pre-Owned Vehicles"
            }
          </p>

          <a
            href="/vehicles"
            className="rounded-xl bg-white px-8 py-4 font-bold text-black"
          >
            {
              lang==="ms"
              ? "Lihat Inventori"
              : "Browse Inventory"
            }
          </a>

        </div>

      </section>

      <section className="px-10 py-20">

        <h2 className="mb-10 text-5xl font-bold">

          {
            lang==="ms"
            ? "Kenderaan Pilihan"
            : "Featured Vehicles"
          }

        </h2>

        <div className="grid gap-8 md:grid-cols-3">

          {featured.map((vehicle) => (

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
              mileage="N/A"
              image={
                vehicle.hero_image ||
                "/hero.jpg"
              }
              status={vehicle.public_status}
            />

          ))}

        </div>

      </section>

      <DealerProfile />
      <DealerContact />
      <EnquiryForm />
      <LocationSection />
      <Footer />

    </main>

  );

}

export default function Home() {

  return <HomeContent />;

}
