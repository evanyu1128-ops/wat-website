"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function OwnerOperationsNavigation() {
  const pathname = usePathname();

  if (
    pathname === "/admin/login" ||
    pathname === "/admin/operations"
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Owner operations navigation"
      className="border-b border-zinc-800 bg-zinc-950 px-4 py-3 text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">

        <Link
          href="/admin/operations"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-white"
        >
          Operations Centre
        </Link>

        <Link
          href="/admin"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Dashboard
        </Link>

        <Link
          href="/admin/inventory"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Inventory
        </Link>

        <Link
          href="/admin/customers"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Customers
        </Link>

        <Link
          href="/admin/compliance"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Compliance
        </Link>

        <Link
          href="/admin/test-drive-applications"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Test Drives
        </Link>

        <Link
          href="/admin/analytics-alerts"
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-white"
        >
          Monitoring
        </Link>

      </div>
    </nav>
  );
}
