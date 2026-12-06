import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";
import { vehicles } from "../../data/vehicles";

export default function VehiclesPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="px-10 py-16">
        <h1 className="mb-4 text-6xl font-bold">
          Vehicle Inventory
        </h1>

        <p className="mb-12 text-zinc-400">
          Browse our available vehicles.
        </p>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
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
