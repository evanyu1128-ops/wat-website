export default function AdminPage() {
  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="text-5xl font-bold">
        Wangsa Auto Trading Admin Portal
      </h1>

      <div className="mt-10 grid gap-4 md:grid-cols-3">

        <div className="rounded-xl bg-zinc-900 p-6">
          Leads
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Customers
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Vehicles
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Loans
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Insurance
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          Reports
        </div>

      </div>
    </main>
  );
}
