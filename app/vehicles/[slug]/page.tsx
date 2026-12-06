import Navbar from "../../../components/Navbar";
import LoanCalculator from "../../../components/LoanCalculator";
import InsuranceCalculator from "../../../components/InsuranceCalculator";
import TestDriveBooking from "../../../components/TestDriveBooking";
import TradeInValuation from "../../../components/TradeInValuation";
import LoanApplication from "../../../components/LoanApplication";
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

${vehicle.make} ${vehicle.model}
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
            alt={vehicle.model}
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

        <h1 className="mt-8 text-5xl font-bold">
          {vehicle.make} {vehicle.model}
        </h1>

        <p className="mt-2 text-xl text-zinc-400">
          {vehicle.variant}
        </p>

        <p className="mt-4 text-4xl font-bold">
          {vehicle.price}
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Stock No</div>
            <div>{vehicle.stockNo}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Plate No</div>
            <div>{vehicle.plateNo}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Year</div>
            <div>{vehicle.year}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Mileage</div>
            <div>{vehicle.mileage}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Vehicle Type</div>
            <div>{vehicle.type}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Transmission</div>
            <div>{vehicle.transmission}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Fuel Type</div>
            <div>{vehicle.fuelType}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Engine</div>
            <div>{vehicle.engineCapacity}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Seats</div>
            <div>{vehicle.seats}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Colour</div>
            <div>{vehicle.colour}</div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Loan</div>
            <div>
              {vehicle.loanAvailable ? "Available" : "No"}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-4">
            <div className="text-zinc-400">Insurance</div>
            <div>
              {vehicle.insuranceAvailable ? "Available" : "No"}
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">Vehicle Highlights</h2>

          <div className="grid gap-3 md:grid-cols-2">
            {vehicle.highlights.map((item:string)=>(
              <div key={item} className="rounded-lg bg-zinc-800 p-3">
                ✓ {item}
              </div>
            ))}
          </div>
        </div>

        <LoanCalculator vehiclePrice={vehicle.price} />

        <InsuranceCalculator
          vehiclePrice={vehicle.price}
          engineCapacity={vehicle.engineCapacity}
        />

        <TestDriveBooking
          vehicleName={vehicle.make + " " + vehicle.model}
        />

        <TradeInValuation />

        <LoanApplication
          vehicleName={vehicle.make + " " + vehicle.model}
          vehiclePrice={vehicle.price}
        />

        <div className="mt-10">
          <h2 className="mb-4 text-2xl font-bold">Vehicle Condition Report</h2>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Engine</div>
              <div>{vehicle.engineCondition}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Transmission</div>
              <div>{vehicle.transmissionCondition}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Air Conditioning</div>
              <div>{vehicle.airconCondition}</div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Owners</div>
              <div>{vehicle.ownershipCount}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Accident Free</div>
              <div>{vehicle.accidentFree ? "Yes" : "No"}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Flood Free</div>
              <div>{vehicle.floodFree ? "Yes" : "No"}</div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Spare Key</div>
              <div>{vehicle.spareKeyAvailable ? "Yes" : "No"}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Service Records</div>
              <div>{vehicle.serviceRecordAvailable ? "Available" : "No"}</div>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <div className="text-zinc-400">Road Tax Expiry</div>
              <div>{vehicle.roadTaxExpiry}</div>
            </div>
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
