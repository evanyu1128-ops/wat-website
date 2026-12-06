export default function VehicleCard({
  title,
  price,
  year,
  mileage,
}: {
  title: string;
  price: string;
  year: string;
  mileage: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl bg-zinc-900 transition hover:bg-zinc-800">
      <div className="h-56 bg-zinc-700"></div>

      <div className="p-6">
        <h3 className="mb-2 text-2xl font-bold">{title}</h3>

        <p className="mb-4 text-3xl font-bold text-white">
          {price}
        </p>

        <div className="text-zinc-400">
          <p>Year: {year}</p>
          <p>Mileage: {mileage}</p>
        </div>

        <button className="mt-6 w-full rounded-lg bg
cd /Users/evanxy/Projects/wat-website

cat > app/vehicles/page.tsx <<'EOF'
import Navbar from "../../components/Navbar";
import VehicleCard from "../../components/VehicleCard";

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
          <VehicleCard
            title="BMW X5"
            price="RM 245,000"
            year="2022"
            mileage="42,000 KM"
          />

          <VehicleCard
            title="Toyota Alphard"
            price="RM 188,000"
            year="2021"
            mileage="38,000 KM"
          />

          <VehicleCard
            title="Mercedes C200"
            price="RM 128,000"
            year="2020"
            mileage="75,000 KM"
          />

          <VehicleCard
            title="Toyota Hilux"
            price="RM 165,000"
            year="2022"
            mileage="35,000 KM"
          />

          <VehicleCard
            title="Mazda CX-5"
            price="RM 115,000"
            year="2021"
            mileage="61,000 KM"
          />

          <VehicleCard
            title="Honda Civic"
            price="RM 108,000"
            year="2020"
            mileage="58,000 KM"
          />
        </div>
      </section>
    </main>
  );
}
