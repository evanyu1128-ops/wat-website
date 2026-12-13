"use client";
import { ownerFetch } from "../../../../lib/owner-fetch";

import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

export default function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [customer,setCustomer] = useState<any>(null);

  const [loans,setLoans] = useState<any[]>([]);
  const [testDrives,setTestDrives] = useState<any[]>([]);
  const [tradeIns,setTradeIns] = useState<any[]>([]);
  const [notes,setNotes] = useState<any[]>([]);
  const [tasks,setTasks] = useState<any[]>([]);
  const [vehicles,setVehicles] = useState<any[]>([]);
const [reservedVehicles,setReservedVehicles] = useState<any[]>([]);
const [activities,setActivities] = useState<any[]>([]);
const [clv,setClv] = useState(0);

  const [newNote,setNewNote] = useState("");
  const [newTask,setNewTask] = useState("");

  async function loadData() {
    const { id } = await params;

 const { data: sessionData, error: sessionError } =
 await supabase.auth.getSession();

 if (sessionError || !sessionData.session?.access_token) {
   window.location.replace("/admin/login");
   return;
 }

 const { data: userData, error: userError } =
 await supabase.auth.getUser();

 if (userError || !userData.user) {
   await supabase.auth.signOut();
   window.location.replace("/admin/login");
   return;
 }

 const { data: owner, error: ownerError } =
 await supabase
   .from("wat_admin_users")
   .select("role,active")
   .eq("user_id", userData.user.id)
   .single();

 if (
   ownerError ||
   owner?.role !== "OWNER" ||
   !owner.active
 ) {
   console.error("CUSTOMER_360_AUTH_ERROR", ownerError);
   await supabase.auth.signOut();
   window.location.replace("/admin/login");
   return;
 }


    const customerResult =
      await supabase
        .from("customers")
        .select("*")
        .eq("id", id)
        .single();

    const customerData =
      customerResult.data;

    setCustomer(customerData);

    if (!customerData) return;

    const customerId =
      customerData.id;

    const phone =
      customerData.phone;

    const loansResult =
      await supabase
        .from("loan_applications")
        .select("*")
        .eq("phone", phone);

    const testDriveResult =
      await supabase
        .from("test_drives")
        .select("*")
        .eq("phone", phone);

    const tradeInResult =
      await supabase
        .from("trade_ins")
        .select("*")
        .eq("phone", phone);

    const notesResult =
      await supabase
        .from("customer_notes")
        .select("*")
        .eq("customer_id", customerId)
        .order("created_at", {
          ascending:false,
        });

    const tasksResult =
      await supabase
        .from("customer_tasks")
        .select("*")
        .eq("customer_id", customerId)
        .order("created_at", {
          ascending:false,
        });

    const vehiclesResult =
      await supabase
        .from("vehicles_inventory")
        .select("*")
        .eq(
          "customer_name",
          customerData.full_name
        )
        .eq(
          "status",
          "SOLD"
        );

    setLoans(loansResult.data ?? []);
    setTestDrives(testDriveResult.data ?? []);
    setTradeIns(tradeInResult.data ?? []);
    setNotes(notesResult.data ?? []);
    setTasks(tasksResult.data ?? []);

    const reservedVehiclesResult =
      await supabase
        .from("vehicles_inventory")
        .select("*")
        .eq(
          "reserved_by",
          customerData.full_name
        );


setVehicles(
      vehiclesResult.data ?? []
    );

    setReservedVehicles(
      reservedVehiclesResult.data ?? []
    );
  }

  useEffect(() => {
    loadData();
  }, [params]);

  async function addNote() {
    if (!newNote.trim()) return;

    await ownerFetch(
      "/api/customer-notes",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
          customerId: customer.id,
          note:newNote,
        }),
      }
    );

    setNewNote("");
    loadData();
  }

  async function addTask() {
    if (!newTask.trim()) return;

    await ownerFetch(
      "/api/customer-tasks",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
          customerId: customer.id,
          task:newTask,
        }),
      }
    );

    setNewTask("");
    loadData();
  }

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

      <div className="mt-8 grid gap-4 md:grid-cols-3">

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
            Loan Applications
          </div>

          <div className="text-3xl font-bold">
            {loans.length}
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 p-6">
          <div className="text-zinc-400">
            Test Drives
          </div>

          <div className="text-3xl font-bold">
            {testDrives.length}
          </div>
        </div>

      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Customer Notes
        </h2>

        <div className="mb-4 flex gap-2">
          <input
            value={newNote}
            onChange={(e)=>
              setNewNote(
                e.target.value
              )
            }
            placeholder="Add note..."
            className="flex-1 rounded bg-zinc-800 p-3"
          />

          <button
            onClick={addNote}
            className="rounded bg-blue-600 px-4"
          >
            Add
          </button>
        </div>

        {notes.map((note)=>(
          <div
            key={note.id ?? JSON.stringify(note)}
            className="mb-2 rounded bg-zinc-800 p-3"
          >
            {note.note}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Customer Tasks
        </h2>

        <div className="mb-4 flex gap-2">
          <input
            value={newTask}
            onChange={(e)=>
              setNewTask(
                e.target.value
              )
            }
            placeholder="Add task..."
            className="flex-1 rounded bg-zinc-800 p-3"
          />

          <button
            onClick={addTask}
            className="rounded bg-green-600 px-4"
          >
            Add
          </button>
        </div>

        {tasks.map((task)=>(
          <div
            key={task.id ?? JSON.stringify(task)}
            className="mb-2 rounded bg-zinc-800 p-3"
          >
            {task.task}
            {" "}
            ({task.status})
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Loan History
        </h2>

        {loans.map((l)=>(
          <div key={l.id ?? JSON.stringify(l)}>
            {l.vehicle}
            {" - "}
            {l.finance_type}
            {" - "}
            {l.finance_status}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Test Drive History
        </h2>

        {testDrives.map((t)=>(
          <div key={t.id ?? JSON.stringify(t)}>
            {t.vehicle}
            {" - "}
            {t.preferred_date}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Trade Ins
        </h2>

        {tradeIns.map((t)=>(
          <div key={t.id ?? JSON.stringify(t)}>
            {t.make}
            {" "}
            {t.model}
            {" "}
            ({t.year})
          </div>
        ))}
      </div>




      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Activity Timeline
        </h2>

        {activities.map((a:any)=>(
          <div
            key={a.id ?? JSON.stringify(a)}
            className="mb-3 rounded bg-zinc-800 p-3"
          >
            <div>
              {a.activity_type}
            </div>

            <div>
              {a.description}
            </div>

            <div>
              {a.created_at}
            </div>
          </div>
        ))}
      </div>


      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Reserved Vehicles
        </h2>

        {reservedVehicles.map((v:any)=>(
          <div
            key={v.id ?? JSON.stringify(v)}
            className="mb-3 rounded bg-zinc-800 p-3"
          >
            <div>
              {v.stock_no}
            </div>

            <div>
              {v.make} {v.model}
            </div>

            <div>
              Reserved By:
              {" "}
              {v.reserved_by}
            </div>

            <div>
              Booking:
              {" "}
              {v.booking_reference}
            </div>

            <div>
              {v.status}
            </div>
          </div>
        ))}
      </div>


      <div className="mt-8 rounded-xl bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Purchased Vehicles
        </h2>

        {vehicles.map((v:any)=>(
          <div
            key={v.id ?? JSON.stringify(v)}
            className="mb-3 rounded bg-zinc-800 p-3"
          >
            <div>
              {v.stock_no}
            </div>

            <div>
              {v.make} {v.model}
            </div>

            <div>
              RM {v.sale_price || v.price}
            </div>

            <div>
              {v.status}

            {v.sold_date && (
              <div>
                Sold:
                {" "}
                {v.sold_date}
              </div>
            )}
            </div>
          </div>
        ))}
      </div>


    </main>
  );
}
