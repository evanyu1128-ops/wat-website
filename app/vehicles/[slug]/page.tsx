import Navbar from "../../../components/Navbar";
import Image from "next/image";
import { vehicles } from "../../../data/vehicles";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return vehicles.map((vehicle) => ({
    slug: vehicle.slug,
  }));
}

export default async function VehiclePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const vehicle = vehicles.find(
    (v) => v.slug === slug
  );

  if (!vehicle) {
    notFound();
  }

  const whatsapp =
    "https://wa.me/60123456789?text=" +
    encodeURIComponent(
      "Hi WAT Automotive, I am interested in " + vehicle.title
    );

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="mx-auto max-w-7xl px-10 py-12">
        <div className="relative h-[500px] overflow-hidden rounded-2xl">
          <Image
            src={vehicle.image}
            alt={vehicle.title}
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
        </div>

        <h1 className="mt-10 text-5xl font-bold">
          {vehicle.title}
        </h1>

        <p className="mt-4 text-4xl font-bold">
          {vehicle.price}
        </p>

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-zinc-900 p-4">
            Year: {vehicle.year}
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            Mileage: {vehicle.mileage}
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            Available
          </div>
        </div>

        <div className="mt-10 flex gap-4">
          <a
            href="tel:+60123456789"
            className="rounded-lg bg-white px-6 py-4 font-bold text-black"
          >
            Call Dealer
          </a>

          <a
            href={whatsapp}
            target="_blank"
            className="rounded-lg border border-white px-6 py-4"
          >
            WhatsApp Dealer
          </a>
        </div>
      </section>
    </main>
  );
}
