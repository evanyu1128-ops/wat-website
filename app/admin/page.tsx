import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-10 text-5xl font-bold">
        Wangsa Auto Trading Admin Portal
      </h1>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-6">

        <Link
          href="/admin/leads"
          className="rounded-xl bg-zinc-900 p-6"
        >
          CRM Leads
        </Link>

        <Link
          href="/admin/customers"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Customers
        </Link>

        <Link
          href="/admin/loan-applications"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Loan Applications
        </Link>

        <Link
          href="/admin/test-drives"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Test Drives
        </Link>

        <Link
          href="/admin/trade-ins"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Trade Ins
        </Link>

        <Link
          href="/admin/activities"
          className="rounded-xl bg-zinc-900 p-6"
        >
          Activities
        </Link>

      </div>
    </main>
  );
}
