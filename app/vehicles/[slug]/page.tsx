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
    "https://wa.me/60197585987?text=" +
    encodeURIComponent(
      `Hi Wangsa Auto Trading,

I am interested in:

${vehicle.title}
${vehicle.price}`
    );

  const isSold =
    vehicle.status === "Sold";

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

        <div className="mt-6">
          <span
            className={
              vehicle.status === "Available"
                ? "rounded-full bg-green-600 px-4 py-2 text-sm font-bold"
                : vehicle.status === "Reserved"
                ? "rounded-full bg-yellow-500 px-4 py-2 text-sm font-bold"
                : "rounded-full bg-red-600 px-4 py-2 text-sm font-bold"
            }
          >
            {vehicle.status}
          </span>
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
            {vehicle.status}
          </div>
        </div>

        <div className="mt-10 flex gap-4">
          {isSold ? (
            <button
              disabled
              className="cursor-not-allowed rounded-lg bg-red-700 px-6 py-4 font-bold text-white opacity-80"
            >
              Vehicle Sold
            </button>
          ) : (
            <a
              href={whatsapp}
              target="_blank"
              className="rounded-lg bg-white px-6 py-4 font-bold text-black"
            >
              Enquire About This Vehicle
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
