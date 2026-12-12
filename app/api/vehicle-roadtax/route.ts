import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

const TEXT_FIELDS = [
  "roadtax_number",
  "jpj_reference",
  "registration_number",
  "registration_state",
  "internal_notes"
] as const;

const DATE_FIELDS = [
  "roadtax_start_date",
  "roadtax_expiry_date",
  "renewal_date"
] as const;

const OPTIONS: Record<string, string[]> = {
  roadtax_duration_months: ["6", "12"],
  payment_status: ["PENDING", "PAID", "CANCELLED"],
  renewal_status: ["NOT_DUE", "DUE", "RENEWED", "EXPIRED"],
  jpj_submission_status: [
    "NOT_SUBMITTED", "PENDING", "SUBMITTED",
    "APPROVED", "REJECTED"
  ],
  ownership_transfer_status: [
    "NOT_STARTED", "PENDING", "COMPLETED", "REJECTED"
  ],
  delivery_method: [
    "MYJPJ_DIGITAL", "PHYSICAL", "NOT_APPLICABLE"
  ]
};

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

function validDate(value: string): boolean {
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

  if (!client) return fail("Owner authorization required.", 401);

  const stockNo = new URL(request.url)
    .searchParams.get("stock_no");

  if (!stockNo || !/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
    return fail("Valid stock number required.", 400);
  }

  const { data, error } = await client
    .from("wat_vehicle_roadtax")
    .select("*")
    .eq("stock_no", stockNo)
    .maybeSingle();

  if (error) return fail(error.message, 500);

  return NextResponse.json(
    { success: true, roadtax: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return fail("Owner authorization required.", 401);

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

    if (vehicleError) return fail(vehicleError.message, 500);
    if (!vehicle) return fail("Vehicle not found.", 404);

    if (
      body.renewal_mode !== undefined &&
      typeof body.renewal_mode !== "boolean"
    ) {
      return fail("Invalid renewal mode.", 400);
    }

    const renewalMode = body.renewal_mode === true;

    const updates: Record<string, unknown> = {
      stock_no: stockNo,
      updated_at: new Date().toISOString()
    };

    for (const field of TEXT_FIELDS) {
      const value = body[field];

      if (value == null || value === "") {
        updates[field] = null;
      } else if (typeof value === "string") {
        updates[field] = value.trim().slice(0, 2000);
      } else {
        return fail(`Invalid ${field}.`, 400);
      }
    }

    for (const field of DATE_FIELDS) {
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

    for (const [field, allowed] of Object.entries(OPTIONS)) {
      const value = body[field];

      if (value == null || value === "") {
        updates[field] = null;
      } else if (allowed.includes(String(value))) {
        updates[field] =
          field === "roadtax_duration_months"
            ? Number(value)
            : String(value);
      } else {
        return fail(`Invalid ${field}.`, 400);
      }
    }

    const fee = body.roadtax_fee;

    if (fee == null || fee === "") {
      updates.roadtax_fee = null;
    } else {
      const amount = Number(fee);

      if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
      ) {
        return fail("Invalid road tax fee.", 400);
      }

      updates.roadtax_fee = amount;
    }

    const start = updates.roadtax_start_date;
    const expiry = updates.roadtax_expiry_date;

    if (
      typeof start === "string" &&
      typeof expiry === "string" &&
      expiry < start
    ) {
      return fail(
        "Road tax expiry cannot precede start date.",
        400
      );
    }


    // Validate the declared road tax duration against the dates.
    // Allow a one-day tolerance for inclusive expiry conventions.
    const duration = updates.roadtax_duration_months;

    if (
      typeof duration === "number" &&
      typeof start === "string" &&
      typeof expiry === "string"
    ) {
      const [year, month, day] = start.split("-").map(Number);

      const expected = new Date(
        Date.UTC(year, month - 1, 1)
      );

      expected.setUTCMonth(expected.getUTCMonth() + duration);

      const lastDay = new Date(
        Date.UTC(
          expected.getUTCFullYear(),
          expected.getUTCMonth() + 1,
          0
        )
      ).getUTCDate();

      expected.setUTCDate(Math.min(day, lastDay));

      const actualExpiry = new Date(expiry + "T00:00:00Z");

      const difference = Math.abs(
        actualExpiry.getTime() - expected.getTime()
      ) / 86400000;

      if (difference > 1) {
        return fail(
          `Road tax duration is ${duration} months, but expiry date does not match the start date.`,
          400
        );
      }
    }

    const { data: existing, error: existingError } = await client
      .from("wat_vehicle_roadtax")
      .select(`
        id,
        roadtax_number,
        roadtax_start_date,
        roadtax_expiry_date
      `)
      .eq("stock_no", stockNo)
      .maybeSingle();

    if (existingError) {
      return fail(existingError.message, 500);
    }

    const identityFields = [
      "roadtax_number",
      "roadtax_start_date",
      "roadtax_expiry_date"
    ] as const;

    const identityChanged = existing
      ? identityFields.some(field =>
          updates[field] !== undefined &&
          updates[field] !== existing[field]
        )
      : false;

    if (existing && identityChanged && !renewalMode) {
      return fail(
        "Road tax number or coverage dates changed. Use Renew Road Tax to confirm replacement.",
        409
      );
    }

    if (renewalMode && !existing) {
      return fail(
        "No existing road tax record. Use Save Road Tax.",
        400
      );
    }

    if (renewalMode && !identityChanged) {
      return fail(
        "Renewal requires a changed road tax number or coverage period.",
        400
      );
    }

    if (
      renewalMode &&
      (
        !updates.roadtax_number ||
        !updates.roadtax_start_date ||
        !updates.roadtax_expiry_date
      )
    ) {
      return fail(
        "Renewal requires road tax number, start date and expiry date.",
        400
      );
    }

    // PostgreSQL trigger archives the previous road tax record
    // atomically during the UPDATE transaction.
    const { data, error } = await client
      .from("wat_vehicle_roadtax")
      .upsert(updates, { onConflict: "stock_no" })
      .select()
      .single();

    if (error) return fail(error.message, 500);

    return NextResponse.json(
      { success: true, roadtax: data },
      { headers: { "Cache-Control": "no-store" } }
    );

  } catch (error) {
    console.error("ROADTAX_SAVE_ERROR", error);
    return fail("Unable to save road tax.", 500);
  }
}
