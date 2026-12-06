"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

export default function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [customer,setCustomer] =
    useState<any>(null);

  useEffect(() => {
    async function load() {
      const { id } = await params;

      const { data } = await supabase
        .from("customers")
        .select("*")
        .eq("id", id)
        .single();

      setCustomer(data);
    }

    load();
  }, [params]);

  if (!customer) {
    return (
      <main className="min-h-screen bg-black p-10 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="text-5xl font-bold">
        {customer.full_name}
      </h1>

      <div className="mt-8 grid gap-4 md:grid-cols-2">

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Phone
          </div>

          <div>
            {customer.phone}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Customer Type
          </div>

          <div>
            {customer.customer_type}
          </div>
        </div>

      </div>
    </main>
  );
}
