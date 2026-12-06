export default function DealerProfile() {
  return (
    <section className="bg-zinc-950 px-10 py-20 text-white">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-6 text-5xl font-bold">
          Why Choose WAT Automotive
        </h2>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-xl bg-zinc-900 p-6">
            <h3 className="mb-3 text-xl font-bold">
              Quality Vehicles
            </h3>

            <p className="text-zinc-400">
              Carefully selected and inspected stock.
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            <h3 className="mb-3 text-xl font-bold">
              Financing Support
            </h3>

            <p className="text-zinc-400">
              Assistance with financing applications.
            </p>
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            <h3 className="mb-3 text-xl font-bold">
              Trade Ins Welcome
            </h3>

            <p className="text-zinc-400">
              Competitive trade-in valuations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
