import Navbar from "../../../components/Navbar";

export default function VehicleDetailsPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="mx-auto max-w-7xl px-10 py-12">
        <div className="h-[500px] rounded-2xl bg-zinc-700"></div>

        <div className="mt-10">
          <h1 className="text-5xl font-bold">
            2022 BMW X5
          </h1>

          <p className="mt-4 text-4xl font-bold">
            RM 245,000
          </p>

          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-zinc-400">Year</p>
              <p>2022</p>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-zinc-400">Mileage</p>
              <p>42,000 KM</p>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-zinc-400">Transmission</p>
              <p>Automatic</p>
            </div>

            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-zinc-400">Fuel</p>
              <p>Petrol</p>
            </div>
          </div>

          <div className="mt-10 rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-4 text-2xl font-bold">
              Description
            </h2>

            <p className="text-zinc-300">
              Well maintained BMW X5. Full service history.
              Financing available. Trade-ins welcome.
            </p>
          </div>

          <div className="mt-10 flex gap-4">
            <button className="rounded-lg bg-white px-6 py-4 font-bold text-black">
              Call Dealer
            </button>

            <button className="rounded-lg border border-white px-6 py-4">
              WhatsApp Dealer
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
