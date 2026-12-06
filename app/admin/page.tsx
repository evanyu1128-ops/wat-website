export default function AdminPage() {
  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-10 text-5xl font-bold">
        Wangsa Auto Trading Admin Portal
      </h1>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">Leads</div>
          <div className="mt-2 text-4xl font-bold">0</div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">Loan Applications</div>
          <div className="mt-2 text-4xl font-bold">0</div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">Customers</div>
          <div className="mt-2 text-4xl font-bold">0</div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">Vehicles</div>
          <div className="mt-2 text-4xl font-bold">0</div>
        </div>

      </div>
    </main>
  );
}
