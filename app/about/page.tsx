import Navbar from "../../components/Navbar";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-5xl px-10 py-16">
        <h1 className="mb-8 text-5xl font-bold">
          About Wangsa Auto Trading 王勝車行
        </h1>

        <p className="mb-6 text-lg text-zinc-300">
          Wangsa Auto Trading is a Batu Pahat based dealership
          with over 40 years of experience in vehicle sales and
          customer service.
        </p>

        <p className="mb-6 text-zinc-400">
          We assist customers with vehicle sourcing,
          financing applications, insurance arrangements,
          trade-ins, ownership transfers, inspections and
          test drives.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-zinc-900 p-6">
            New & Used Vehicle Sales
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            Financing Assistance
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            Insurance Assistance
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            Trade-In Evaluations
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            PUSPAKOM Assistance
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            JPJ Ownership Transfer
          </div>
        </div>
      </div>
    </main>
  );
}
