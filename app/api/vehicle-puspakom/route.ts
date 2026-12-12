import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

const TYPES = ["B5", "B7", "B2", "OTHER"];
const RESULTS = ["PENDING", "PASS", "FAIL", "CANCELLED"];
const PAYMENTS = ["PENDING", "PAID", "CANCELLED"];

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(value + "T00:00:00Z");

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  const stockNo = new URL(request.url)
    .searchParams.get("stock_no");

  if (!stockNo || !/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
    return fail("Valid stock number required.", 400);
  }

  const { data, error } = await client
    .from("wat_puspakom_inspections")
    .select("*")
    .eq("stock_no", stockNo)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("PUSPAKOM_LOAD_ERROR", error);
    return fail("Unable to load inspections.", 500);
  }

  return NextResponse.json(
    {
      success: true,
      inspections: data ?? []
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  try {
    const body = await request.json();

    const stockNo = String(body.stock_no ?? "")
      .trim()
      .toUpperCase();

    if (!/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
      return fail("Invalid stock number.", 400);
    }

    const { data: vehicle, error: vehicleError } =
      await client
        .from("vehicles_inventory")
        .select("stock_no")
        .eq("stock_no", stockNo)
        .maybeSingle();

    if (vehicleError) {
      return fail(vehicleError.message, 500);
    }

    if (!vehicle) {
      return fail("Vehicle not found.", 404);
    }

    const inspectionType = String(
      body.inspection_type ?? ""
    ).toUpperCase();

    const inspectionResult = String(
      body.inspection_result ?? "PENDING"
    ).toUpperCase();

    if (!TYPES.includes(inspectionType)) {
      return fail("Invalid inspection type.", 400);
    }

    if (!RESULTS.includes(inspectionResult)) {
      return fail("Invalid inspection result.", 400);
    }

    const updates: Record<string, unknown> = {
      stock_no: stockNo,
      inspection_type: inspectionType,
      inspection_result: inspectionResult,
      updated_at: new Date().toISOString()
    };

    const textFields = [
      "inspection_reference",
      "inspection_centre",
      "inspector_notes",
      "internal_notes"
    ];

    for (const field of textFields) {
      const value = body[field];

      if (value == null || value === "") {
        updates[field] = null;
      } else if (typeof value === "string") {
        updates[field] = value.trim().slice(0, 2000);
      } else {
        return fail(`Invalid ${field}.`, 400);
      }
    }

    const dateFields = [
      "inspection_date",
      "expiry_date",
      "reinspection_date"
    ];

    for (const field of dateFields) {
      const value = body[field];

      if (value == null || value === "") {
        updates[field] = null;
      } else if (
        typeof value === "string" &&
        validDate(value)
      ) {
        updates[field] = value;
      } else {
        return fail(`Invalid ${field}.`, 400);
      }
    }

    if (
      typeof updates.inspection_date === "string" &&
      typeof updates.expiry_date === "string" &&
      updates.expiry_date < updates.inspection_date
    ) {
      return fail(
        "Expiry date cannot precede inspection date.",
        400
      );
    }

    const fee = body.inspection_fee;

    if (fee == null || fee === "") {
      updates.inspection_fee = null;
    } else {
      const amount = Number(fee);

      if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
      ) {
        return fail("Invalid inspection fee.", 400);
      }

      updates.inspection_fee = amount;
    }

    const payment = body.payment_status;

    if (payment == null || payment === "") {
      updates.payment_status = null;
    } else if (PAYMENTS.includes(String(payment))) {
      updates.payment_status = String(payment);
    } else {
      return fail("Invalid payment status.", 400);
    }

    if (typeof body.reinspection_required !== "boolean") {
      return fail("Invalid reinspection required value.", 400);
    }

    updates.reinspection_required = body.reinspection_required;

    let result;

    if (body.id != null && body.id !== "") {
      const id = String(body.id);

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      ) {
        return fail("Invalid inspection ID.", 400);
      }

      result = await client
        .from("wat_puspakom_inspections")
        .update(updates)
        .eq("id", id)
        .eq("stock_no", stockNo)
        .select()
        .maybeSingle();

    } else {
      result = await client
        .from("wat_puspakom_inspections")
        .insert(updates)
        .select()
        .single();
    }

    if (result.error) {
      console.error("PUSPAKOM_SAVE_ERROR", result.error);
      return fail(result.error.message, 500);
    }

    if (!result.data) {
      return fail("Inspection not found or not updated.", 404);
    }

    return NextResponse.json(
      {
        success: true,
        inspection: result.data
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    console.error("PUSPAKOM_API_ERROR", error);
    return fail("Unable to save inspection.", 500);
  }
}
