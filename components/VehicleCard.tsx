import Link from "next/link";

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
        <h3 className="mb-2 text-2xl font-bold">
          {title}
        </h3>

        <p className="mb-4 text-3xl font-bold">
          {price}
        </p>

        <div className="text-zinc-400">
          <p>Year: {year}</p>
          <p>Mileage: {mileage}</p>
        </div>

        <Link
          href="/vehicles/bmw-x5"
          className="mt-6 block w-full rounded-lg bg-white px-4 py-3 text-center font-semibold text-black"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
