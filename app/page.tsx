import Navbar from "../components/Navbar";
import VehicleCard from "../components/VehicleCard";
import { vehicles } from "../data/vehicles";

export default function Home() {
  const featured = vehicles.slice(0, 3);

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="px-10 py-24 text-center">
        <h1 className="mb-6 text-7xl font-bold">
          Premium Pre-Owned Vehicles
        </h1>

        <p className="mb-10 text-xl text-zinc-400">
          Quality vehicles. Trusted dealership.
        </p>

        <a
          href="/vehicles"
          className="inline-block rounded-lg bg-white px-8 py-4 font-bold text-black"
        >
          Browse Inventory
        </a>
      </section>

      <section className="px-10 py-20">
        <h2 className="mb-10 text-5xl font-bold">
          Featured Vehicles
        </h2>

        <div className="grid gap-8 md:grid-cols-3">
          {featured.map((vehicle) => (
            <VehicleCard
              key={vehicle.slug}
              slug={vehicle.slug}
              title={vehicle.title}
              price={vehicle.price}
              year={vehicle.year}
              mileage={vehicle.mileage}
              image={vehicle.image}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
