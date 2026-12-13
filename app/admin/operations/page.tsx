"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Module = {
  title: string;
  href: string;
  description: string;
};

type Group = {
  title: string;
  modules: Module[];
};

const GROUPS: Group[] = [
  {
    title: "Daily Dealership Operations",
    modules: [
      {
        title: "Main Dashboard",
        href: "/admin",
        description: "Dealership overview"
      },
      {
        title: "Vehicle Inventory",
        href: "/admin/inventory",
        description: "Vehicle stock management"
      },
      {
        title: "Customers",
        href: "/admin/customers",
        description: "Customer records"
      },
      {
        title: "Leads",
        href: "/admin/leads",
        description: "Sales opportunities"
      },
      {
        title: "Test Drive Applications",
        href: "/admin/test-drive-applications",
        description: "Secure applications and appointments"
      },
      {
        title: "Legacy Test Drives",
        href: "/admin/test-drives",
        description: "Existing appointment records"
      },
      {
        title: "Loan Applications",
        href: "/admin/loan-applications",
        description: "Financing requests"
      },
      {
        title: "Trade-Ins",
        href: "/admin/trade-ins",
        description: "Vehicle trade-in requests"
      }
    ]
  },
  {
    title: "Vehicle Compliance",
    modules: [
      {
        title: "Compliance Dashboard",
        href: "/admin/compliance",
        description: "Vehicle compliance overview"
      },
      {
        title: "Insurance",
        href: "/admin/insurance",
        description: "Insurance management"
      },
      {
        title: "Road Tax",
        href: "/admin/roadtax",
        description: "Road tax and renewals"
      },
      {
        title: "PUSPAKOM",
        href: "/admin/puspakom",
        description: "Inspection management"
      },
      {
        title: "PUSPAKOM Evidence",
        href: "/admin/puspakom-evidence",
        description: "Private inspection evidence"
      },
      {
        title: "Evidence Security",
        href: "/admin/evidence-security",
        description: "Integrity and malware scanning"
      },
      {
        title: "Evidence Review",
        href: "/admin/evidence-review",
        description: "Controlled document review"
      },
      {
        title: "Private Documents",
        href: "/admin/private-documents",
        description: "Protected document management"
      }
    ]
  },
  {
    title: "Vehicle Media",
    modules: [
      {
        title: "Vehicle Gallery",
        href: "/admin/vehicle-gallery",
        description: "Image uploads and publication"
      },
      {
        title: "Documents",
        href: "/admin/documents",
        description: "Document workspace"
      }
    ]
  },
  {
    title: "Analytics and Reporting",
    modules: [
      {
        title: "Visitor Analytics",
        href: "/admin/visitor-analytics",
        description: "Visitors and vehicle interest"
      },
      {
        title: "Recent and Archive",
        href: "/admin/analytics-tiers",
        description: "Six-month reporting periods"
      },
      {
        title: "Six-Year History",
        href: "/admin/analytics-history",
        description: "Historical monthly summaries"
      },
      {
        title: "Analytics Export",
        href: "/admin/analytics-export",
        description: "Download aggregate reports"
      },
      {
        title: "Scheduler Alerts",
        href: "/admin/analytics-alerts",
        description: "Background job warnings"
      },
      {
        title: "Scheduler Health",
        href: "/admin/analytics-scheduler-health",
        description: "Monthly Cron monitoring"
      },
      {
        title: "Monthly Rotation",
        href: "/admin/analytics-rotation",
        description: "Verified aggregation"
      },
      {
        title: "Reconciliation",
        href: "/admin/analytics-reconciliation",
        description: "Source-to-summary verification"
      },
      {
        title: "Reports",
        href: "/admin/reports",
        description: "Dealership reporting"
      },
      {
        title: "KPI Dashboard",
        href: "/admin/kpi",
        description: "Business performance"
      },
      {
        title: "Conversion Funnel",
        href: "/admin/funnel",
        description: "Lead conversion"
      },
      {
        title: "Activities",
        href: "/admin/activities",
        description: "Operational activity"
      }
    ]
  }
];

export default function OwnerOperationsPage() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function verifyOwner() {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          throw new Error("Owner login required.");
        }

        const { data, error } = await supabase
          .from("wat_admin_users")
          .select("role,active")
          .eq("user_id", userData.user.id)
          .maybeSingle();

        if (
          error ||
          data?.role !== "OWNER" ||
          data.active !== true
        ) {
          throw new Error("Owner authorization required.");
        }

        if (!cancelled) {
          setAuthorized(true);
        }

      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Authorization failed."
          );
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    void verifyOwner();

    return () => {
      cancelled = true;
    };
  }, []);

  if (checking) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        Checking owner authorization...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        <h1 className="mb-4 text-2xl font-bold">
          Access Restricted
        </h1>

        <p role="alert" className="text-amber-300">
          {message}
        </p>

        <Link
          href="/admin/login"
          className="mt-6 inline-block rounded bg-blue-600 px-5 py-3"
        >
          Owner Login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black p-5 text-white md:p-10">
      <div className="mx-auto max-w-7xl">

        <header className="mb-10">
          <h1 className="text-3xl font-bold md:text-5xl">
            WAT Owner Operations Centre
          </h1>

          <p className="mt-4 text-zinc-400">
            Central access to dealership operations,
            compliance, vehicle media and reporting.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded bg-blue-600 px-5 py-3"
            >
              Main Dashboard
            </Link>

            <Link
              href="/"
              className="rounded bg-zinc-700 px-5 py-3"
            >
              Public Website
            </Link>
          </div>
        </header>

        {GROUPS.map(group => (
          <section key={group.title} className="mb-10">

            <h2 className="mb-5 text-2xl font-bold">
              {group.title}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.modules.map(module => (
                <Link
                  key={module.href}
                  href={module.href}
                  className="flex min-h-32 flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition-colors hover:border-blue-500 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-blue-400"
                >
                  <h3 className="text-lg font-bold">
                    {module.title}
                  </h3>

                  <p className="mt-3 text-sm text-zinc-400">
                    {module.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <footer className="border-t border-zinc-800 pt-6 text-sm text-zinc-400">
          Owner-only navigation. Individual APIs retain
          their existing authorization requirements.
          Automatic analytics deletion remains disabled.
        </footer>

      </div>
    </main>
  );
}
