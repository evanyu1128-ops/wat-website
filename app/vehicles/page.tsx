import Navbar from "../../components/Navbar";

export default function VehiclesPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-10">
        <h1 className="mb-8 text-5xl font-bold">
          Vehicle Inventory
        </h1>

        <p className="text-zinc-400">
          Browse our available vehicles.
        </p>
      </div>
    </main>
  );
}
