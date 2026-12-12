"use client";

import { useEffect,useState } from "react";
import { supabase } from "../../../lib/supabase";

const STATUSES = [
  "AVAILABLE",
  "RESERVED",
  "BOOKED",
  "DELIVERED",
  "SOLD",
];

export default function InventoryPage() {

  const [newVehicle,setNewVehicle] =
    useState({
      stock_no:"",
      make:"",
      model:"",
      year:"",
      colour:"",
      price:""
    });


async function createVehicle() {
  try {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session?.access_token) {
      alert("Please sign in as owner first.");
      window.location.href = "/admin/login";
      return;
    }

    const response = await fetch("/api/create-vehicle", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sessionData.session.access_token}`
      },
      body: JSON.stringify(newVehicle)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      alert("Create Vehicle Failed: " + (result.error || "Unknown error"));
      return;
    }

    alert("Vehicle Created Successfully: " + result.vehicle.stock_no);

    setNewVehicle({
      stock_no: "",
      make: "",
      model: "",
      year: "",
      colour: "",
      price: ""
    });

    await loadData();

  } catch (error) {
    console.error("CREATE_VEHICLE_ERROR", error);
    alert("Unable to create vehicle. Check the browser console.");
  }
}



  const [rows,setRows] =
    useState<any[]>([]);


async function loadData() {
  try {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData.session?.access_token) {
      setRows([]);
      window.location.href = "/admin/login";
      return;
    }

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setRows([]);
      window.location.href = "/admin/login";
      return;
    }

    const { data: owner, error: ownerError } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", userData.user.id)
      .single();

    if (ownerError || owner?.role !== "OWNER" || !owner.active) {
      setRows([]);
      alert("Owner access required.");
      window.location.href = "/admin/login";
      return;
    }

    const { data, error } = await supabase
      .from("vehicles_inventory")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("INVENTORY_LOAD_ERROR", error);
      setRows([]);
      alert("Unable to load inventory: " + error.message);
      return;
    }

    setRows(data ?? []);

  } catch (error) {
    console.error("INVENTORY_LOAD_ERROR", error);
    setRows([]);
    alert("Unable to load inventory.");
  }
}


  useEffect(() => {
    loadData();
  }, []);

  function updateRow(
    id:string,
    field:string,
    value:any
  ) {
    setRows((current)=>
      current.map((r)=>
        r.id===id
          ? {
              ...r,
              [field]:value,
            }
          : r
      )
    );
  }


async function saveRow(row:any) {
  try {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session?.access_token) {
      alert("Please sign in as owner.");
      window.location.href = "/admin/login";
      return;
    }

    const response = await fetch("/api/inventory-sale", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sessionData.session.access_token}`
      },
      body: JSON.stringify(row)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      alert("Save Failed: " + (result.error || "Unknown error"));
      return;
    }

    alert("Vehicle Saved Successfully: " + result.vehicle.stock_no);

    await loadData();

  } catch (error) {
    console.error("VEHICLE_SAVE_ERROR", error);
    alert("Unable to save vehicle.");
  }
}


  return (
    <main className="min-h-screen bg-black p-10 text-white">


      <div className="mb-8 rounded-xl border border-green-700 p-6">

        <h2 className="mb-4 text-2xl font-bold">
          Add Vehicle
        </h2>

        <div className="grid gap-3 md:grid-cols-3">

          <input
            placeholder="Stock No"
            value={newVehicle.stock_no}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                stock_no:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

          <input
            placeholder="Make"
            value={newVehicle.make}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                make:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

          <input
            placeholder="Model"
            value={newVehicle.model}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                model:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

          <input
            placeholder="Year"
            value={newVehicle.year}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                year:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

          <input
            placeholder="Colour"
            value={newVehicle.colour}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                colour:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

          <input
            placeholder="Price"
            value={newVehicle.price}
            onChange={(e)=>
              setNewVehicle({
                ...newVehicle,
                price:e.target.value
              })
            }
            className="rounded bg-zinc-800 p-3"
          />

        </div>

        <button
          onClick={createVehicle}
          className="mt-4 rounded bg-green-600 px-6 py-3 font-bold"
        >
          Create Vehicle
        </button>

      </div>


 <h1 className="mb-8 text-5xl font-bold">
        Vehicle Inventory
      </h1>

      {rows.map((row)=>(

        <div
          key={row.id}
          className="mb-6 rounded-xl bg-zinc-900 p-6"
        >
          <div className="font-bold">
            {row.stock_no}
          </div>

          <div>
            {row.make} {row.model}
          </div>

          <div>
            Price RM {row.price}
          </div>


          <div className="mt-6 rounded-xl border border-zinc-700 p-4">
<h2 className="mb-4 text-xl font-bold">Vehicle Identity & Financial Details</h2>
<div className="grid gap-4 md:grid-cols-2">

<label className="block text-sm">
  VIN Number
  <input
    type="text"

    value={row.vin_no ?? ""}
    onChange={(e) => updateRow(row.id, "vin_no", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Chassis Number
  <input
    type="text"

    value={row.chassis_no ?? ""}
    onChange={(e) => updateRow(row.id, "chassis_no", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Engine Number
  <input
    type="text"

    value={row.engine_no ?? ""}
    onChange={(e) => updateRow(row.id, "engine_no", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Plate Number
  <input
    type="text"

    value={row.plate_no ?? ""}
    onChange={(e) => updateRow(row.id, "plate_no", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>



<label className="block text-sm">
  Transmission
  <select
    value={row.transmission ?? ""}
    onChange={(e) =>
      updateRow(row.id, "transmission", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Select Transmission</option>
    {row.transmission &&
      !["AUTO","MANUAL","CVT","DCT","TIPTRONIC",
        "STEPTRONIC","EV_SINGLE_SPEED"].includes(
          String(row.transmission).toUpperCase()
        ) && (
          <option value={row.transmission}>
            Existing: {row.transmission}
          </option>
        )}
    {[
      "AUTO",
      "MANUAL",
      "CVT",
      "DCT",
      "TIPTRONIC",
      "STEPTRONIC",
      "EV_SINGLE_SPEED"
    ].map((v) => (
      <option key={v} value={v}>{v}</option>
    ))}
  </select>
</label>




<label className="block text-sm">
  Fuel Type
  <select
    value={row.fuel_type ?? ""}
    onChange={(e) =>
      updateRow(row.id, "fuel_type", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Select Fuel Type</option>
    {row.fuel_type &&
      !["PETROL","DIESEL","HYBRID","PHEV",
        "ELECTRIC","OTHER"].includes(
          String(row.fuel_type).toUpperCase()
        ) && (
          <option value={row.fuel_type}>
            Invalid existing value: {row.fuel_type}
          </option>
        )}
    {[
      "PETROL",
      "DIESEL",
      "HYBRID",
      "PHEV",
      "ELECTRIC",
      "OTHER"
    ].map((v) => (
      <option key={v} value={v}>{v}</option>
    ))}
  </select>
</label>




<label className="block text-sm">
  Engine Capacity (CC)
  <input
    type="number"
    min="0"
    max="20000"
    step="1"
    value={row.engine_cc ?? ""}
    onChange={(e) =>
      updateRow(row.id, "engine_cc", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>



<label className="block text-sm">
  Supplier Name
  <input
    type="text"

    value={row.supplier_name ?? ""}
    onChange={(e) => updateRow(row.id, "supplier_name", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Purchase Cost (RM)
  <input
    type="number"
    step="any"
    value={row.purchase_cost ?? ""}
    onChange={(e) => updateRow(row.id, "purchase_cost", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Recon Cost (RM)
  <input
    type="number"
    step="any"
    value={row.recon_cost ?? ""}
    onChange={(e) => updateRow(row.id, "recon_cost", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Expected Margin (RM)
  <input
    type="number"
    step="any"
    value={row.expected_margin ?? ""}
    onChange={(e) => updateRow(row.id, "expected_margin", e.target.value)}
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>

</div>
</div>




          <div className="mt-6 rounded-xl border border-blue-700 p-4">

            <div className="mb-3 text-lg font-bold">
              Vehicle Master Editor
            </div>

            <input
              value={row.variant || ""}
              onChange={(e)=>updateRow(row.id,"variant",e.target.value)}
              placeholder="Variant"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.supplier_name || ""}
              onChange={(e)=>updateRow(row.id,"supplier_name",e.target.value)}
              placeholder="Supplier Name"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.supplier_contact || ""}
              onChange={(e)=>updateRow(row.id,"supplier_contact",e.target.value)}
              placeholder="Supplier Contact"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              type="date"
              value={row.purchase_date || ""}
              onChange={(e)=>updateRow(row.id,"purchase_date",e.target.value)}
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.insurance_company || ""}
              onChange={(e)=>updateRow(row.id,"insurance_company",e.target.value)}
              placeholder="Insurance Company"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.insurance_policy_no || ""}
              onChange={(e)=>updateRow(row.id,"insurance_policy_no",e.target.value)}
              placeholder="Insurance Policy Number"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              type="date"
              value={row.insurance_expiry || ""}
              onChange={(e)=>updateRow(row.id,"insurance_expiry",e.target.value)}
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.insurance_premium || ""}
              onChange={(e)=>updateRow(row.id,"insurance_premium",e.target.value)}
              placeholder="Insurance Premium"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.roadtax_no || ""}
              onChange={(e)=>updateRow(row.id,"roadtax_no",e.target.value)}
              placeholder="Road Tax Number"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              type="date"
              value={row.roadtax_expiry || ""}
              onChange={(e)=>updateRow(row.id,"roadtax_expiry",e.target.value)}
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.roadtax_cost || ""}
              onChange={(e)=>updateRow(row.id,"roadtax_cost",e.target.value)}
              placeholder="Road Tax Cost"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.puspakom_type || ""}
              onChange={(e)=>updateRow(row.id,"puspakom_type",e.target.value)}
              placeholder="PUSPAKOM Type"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              value={row.puspakom_result || ""}
              onChange={(e)=>updateRow(row.id,"puspakom_result",e.target.value)}
              placeholder="PUSPAKOM Result"
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

            <input
              type="date"
              value={row.puspakom_expiry || ""}
              onChange={(e)=>updateRow(row.id,"puspakom_expiry",e.target.value)}
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />

          </div>


          <section className="mt-6 rounded-xl border border-blue-700 p-5">
<h2 className="mb-5 text-xl font-bold">Engine Specifications & JPJ Registration</h2>
<div className="grid gap-4 md:grid-cols-2">

<label className="block text-sm">
  Engine Model
  <input
    type="text"
    value={row.engine_model ?? ""}
    onChange={(e) =>
      updateRow(row.id, "engine_model", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Engine Type
  <select
    value={row.engine_type ?? ""}
    onChange={(e) =>
      updateRow(row.id, "engine_type", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>
    {["PETROL","DIESEL","HYBRID","ELECTRIC","OTHER"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}
  </select>
</label>


<label className="block text-sm">
  Aspiration
  <select
    value={row.aspiration ?? ""}
    onChange={(e) =>
      updateRow(row.id, "aspiration", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>
    {["NATURALLY_ASPIRATED","TURBOCHARGED","SUPERCHARGED","TWIN_TURBO","NOT_APPLICABLE","UNKNOWN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}
  </select>
</label>


<label className="block text-sm">
  Registration State
  <select
    value={row.registration_state ?? ""}
    onChange={(e) =>
      updateRow(row.id, "registration_state", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>
    {["JOHOR","SELANGOR","KUALA_LUMPUR","PUTRAJAYA","NEGERI_SEMBILAN","MELAKA","PERAK","PENANG","KEDAH","PERLIS","KELANTAN","TERENGGANU","PAHANG","SABAH","SARAWAK","LABUAN","UNKNOWN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}
  </select>
</label>


<label className="block text-sm">
  Registration Type
  <select
    value={row.registration_type ?? ""}
    onChange={(e) =>
      updateRow(row.id, "registration_type", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>
    {["PRIVATE","COMPANY","RENTAL","GOVERNMENT","DEMO","TRADE_PLATE","UNREGISTERED","OTHER"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}
  </select>
</label>


<label className="block text-sm">
  Horsepower
  <input
    type="number"
    min="0"
    max="3000"
    step="1"
    value={row.horsepower ?? ""}
    onChange={(e) =>
      updateRow(row.id, "horsepower", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Torque Nm
  <input
    type="number"
    min="0"
    max="10000"
    step="1"
    value={row.torque_nm ?? ""}
    onChange={(e) =>
      updateRow(row.id, "torque_nm", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Number Of Gears
  <input
    type="number"
    min="0"
    max="30"
    step="1"
    value={row.number_of_gears ?? ""}
    onChange={(e) =>
      updateRow(row.id, "number_of_gears", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  First Registration Date
  <input
    type="date"
    value={row.first_registration_date ?? ""}
    onChange={(e) =>
      updateRow(row.id, "first_registration_date", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Ownership Transfer Date
  <input
    type="date"
    value={row.ownership_transfer_date ?? ""}
    onChange={(e) =>
      updateRow(row.id, "ownership_transfer_date", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>

</div>
</section>

<section className="mt-6 rounded-xl border border-blue-700 p-5">
<h2 className="mb-5 text-xl font-bold">
Vehicle Specifications & Condition
</h2>
<div className="grid gap-4 md:grid-cols-2">

<label className="block text-sm">
  Body Type
  <select
    value={row.body_type ?? ""}
    onChange={(e) =>
      updateRow(row.id, "body_type", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["SEDAN","SUV","MPV","HATCHBACK","COUPE","CONVERTIBLE","PICKUP","WAGON","VAN","COMMERCIAL","OTHER"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Drive Type
  <select
    value={row.drive_type ?? ""}
    onChange={(e) =>
      updateRow(row.id, "drive_type", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["FWD","RWD","AWD","4WD","OTHER"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Source Channel
  <select
    value={row.source_channel ?? ""}
    onChange={(e) =>
      updateRow(row.id, "source_channel", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["CARSOME","TRADE_IN","WALK_IN","AUCTION","DIRECT_OWNER","MUDAH","FACEBOOK","DEALER","FLEET","OTHER"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Accident History
  <select
    value={row.accident_history ?? ""}
    onChange={(e) =>
      updateRow(row.id, "accident_history", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","UNKNOWN","MINOR_REPAIR","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Flood History
  <select
    value={row.flood_history ?? ""}
    onChange={(e) =>
      updateRow(row.id, "flood_history", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","UNKNOWN","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Service History Status
  <select
    value={row.service_history_status ?? ""}
    onChange={(e) =>
      updateRow(row.id, "service_history_status", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","PARTIAL","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Spare Key Status
  <select
    value={row.spare_key_status ?? ""}
    onChange={(e) =>
      updateRow(row.id, "spare_key_status", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","UNKNOWN","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Warranty Status
  <select
    value={row.warranty_status ?? ""}
    onChange={(e) =>
      updateRow(row.id, "warranty_status", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","EXPIRED","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Trade In Status
  <select
    value={row.trade_in_status ?? ""}
    onChange={(e) =>
      updateRow(row.id, "trade_in_status", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  >
    <option value="">Not Specified</option>

    {["YES","NO","NA","SUBJECT_TO_INSPECTION","CONTACT","CALL","WALK_IN","HIDDEN"].map((option) => (
      <option key={option} value={option}>
        {option.replaceAll("_", " ")}
      </option>
    ))}

  </select>
</label>


<label className="block text-sm">
  Seat Capacity
  <input
    type="number"
    min="0"
    max="30"
    step="1"
    value={row.seat_capacity ?? ""}
    onChange={(e) =>
      updateRow(row.id, "seat_capacity", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Mileage Km
  <input
    type="number"
    min="0"
    max="9999999"
    step="1"
    value={row.mileage_km ?? ""}
    onChange={(e) =>
      updateRow(row.id, "mileage_km", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>


<label className="block text-sm">
  Ownership Count
  <input
    type="number"
    min="0"
    max="100"
    step="1"
    value={row.ownership_count ?? ""}
    onChange={(e) =>
      updateRow(row.id, "ownership_count", e.target.value)
    }
    className="mt-2 w-full rounded bg-zinc-800 p-3"
  />
</label>

</div>
</section>

<div className="mt-6 rounded-xl border border-zinc-700 p-4">

            <div className="mb-3 text-lg font-bold">
              Owner Controls
            </div>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.show_vehicle ?? true}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "show_vehicle",
                    e.target.checked
                  )
                }
              />
              Show Vehicle
            </label>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.show_price ?? true}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "show_price",
                    e.target.checked
                  )
                }
              />
              Show Price
            </label>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.show_mileage ?? true}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "show_mileage",
                    e.target.checked
                  )
                }
              />
              Show Mileage
            </label>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.show_documents ?? false}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "show_documents",
                    e.target.checked
                  )
                }
              />
              Show Documents
            </label>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.show_finance ?? true}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "show_finance",
                    e.target.checked
                  )
                }
              />
              Show Finance
            </label>

            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={row.featured_vehicle ?? false}
                onChange={(e)=>
                  updateRow(
                    row.id,
                    "featured_vehicle",
                    e.target.checked
                  )
                }
              />
              Featured Vehicle
            </label>

            <select
              value={
                row.public_status ||
                "AVAILABLE"
              }
              onChange={(e)=>
                updateRow(
                  row.id,
                  "public_status",
                  e.target.value
                )
              }
              className="mt-3 rounded bg-zinc-800 p-2"
            >
              <option>
                AVAILABLE
              </option>

              <option>
                RESERVED
              </option>

              <option>
                SOLD
              </option>

              <option>
                HIDDEN
              </option>

            </select>

          </div>






          <select
            value={row.status}
            onChange={(e)=>
              updateRow(
                row.id,
                "status",
                e.target.value
              )
            }
            className="mt-4 rounded bg-zinc-800 p-2"
          >
            {STATUSES.map((s)=>(
              <option
                key={s}
                value={s}
              >
                {s}
              </option>
            ))}
          </select>

          <input
            value={
              row.customer_name || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "customer_name",
                e.target.value
              )
            }
            placeholder="Customer Name"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            type="date"
            value={
              row.sold_date || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "sold_date",
                e.target.value
              )
            }
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            value={
              row.sale_price || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "sale_price",
                e.target.value
              )
            }
            placeholder="Sale Price"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />


          <input
            value={
              row.reserved_by || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "reserved_by",
                e.target.value
              )
            }
            placeholder="Reserved By"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            type="date"
            value={
              row.reserved_date || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "reserved_date",
                e.target.value
              )
            }
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            value={
              row.booking_reference || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "booking_reference",
                e.target.value
              )
            }
            placeholder="Booking Reference"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />



          <input
            value={
              row.registration_no || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "registration_no",
                e.target.value
              )
            }
            placeholder="Registration Number"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <input
            type="date"
            value={
              row.delivered_date || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "delivered_date",
                e.target.value
              )
            }
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />

          <textarea
            value={
              row.delivery_notes || ""
            }
            onChange={(e)=>
              updateRow(
                row.id,
                "delivery_notes",
                e.target.value
              )
            }
            placeholder="Delivery Notes"
            className="mt-4 w-full rounded bg-zinc-800 p-3"
          />


          <button
            onClick={() => saveRow(row)}
            className="mt-4 rounded bg-green-600 px-4 py-2"
          >
            Save
          </button>

        </div>

      ))}

    </main>
  );
}
