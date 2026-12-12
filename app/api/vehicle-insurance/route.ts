import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

const FIELDS = [
  "provider",
  "insurance_type",
  "product_name",
  "policy_number",
  "cover_note_number",
  "coverage_type",
  "sum_insured_type",
  "sum_insured",
  "ncd_percent",
  "basic_premium",
  "gross_premium",
  "total_premium",
  "compulsory_excess",
  "voluntary_excess",
  "flood_cover",
  "windscreen_cover",
  "windscreen_sum_insured",
  "policy_start_date",
  "policy_expiry_date",
  "payment_status",
  "renewal_status",
  "internal_notes"
] as const;

const NUMERIC = new Set<string>([
  "sum_insured",
  "ncd_percent",
  "basic_premium",
  "gross_premium",
  "total_premium",
  "compulsory_excess",
  "voluntary_excess",
  "windscreen_sum_insured"
]);

const BOOLEAN = new Set<string>([
  "flood_cover",
  "windscreen_cover"
]);

const DATE = new Set<string>([
  "policy_start_date",
  "policy_expiry_date"
]);

function unauthorized() {
  return NextResponse.json(
    {
      success: false,
      error: "Owner authorization required."
    },
    { status: 401 }
  );
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return unauthorized();

  const stockNo = new URL(request.url)
    .searchParams.get("stock_no");

  if (!stockNo) {
    return NextResponse.json(
      { success: false, error: "Stock number required." },
      { status: 400 }
    );
  }

  const { data, error } = await client
    .from("wat_vehicle_insurance")
    .select("*")
    .eq("stock_no", stockNo)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { success: true, insurance: data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return unauthorized();

  try {
    const body = await request.json();

    const stockNo = String(body.stock_no ?? "")
      .trim()
      .toUpperCase();

    if (!/^STK[A-Z0-9_-]{1,30}$/.test(stockNo)) {
      return NextResponse.json(
        { success: false, error: "Invalid stock number." },
        { status: 400 }
      );
    }

    const { data: vehicle, error: vehicleError } =
      await client
        .from("vehicles_inventory")
        .select("stock_no")
        .eq("stock_no", stockNo)
        .maybeSingle();

    if (vehicleError || !vehicle) {
      return NextResponse.json(
        { success: false, error: "Vehicle not found." },
        { status: 404 }
      );
    }

    if (
      body.renewal_mode !== undefined &&
      typeof body.renewal_mode !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid renewal mode." },
        { status: 400 }
      );
    }

    const renewalMode = body.renewal_mode === true;

    const updates: Record<string, unknown> = {
      stock_no: stockNo,
      updated_at: new Date().toISOString()
    };

    for (const field of FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];

      if (BOOLEAN.has(field)) {
        if (value !== null && typeof value !== "boolean") {
          return NextResponse.json(
            { success: false, error: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        updates[field] = value;
      } else if (NUMERIC.has(field)) {
        if (value === "" || value === null) {
          updates[field] = null;
        } else {
          const number = Number(value);

          if (!Number.isFinite(number) || number < 0) {
            return NextResponse.json(
              { success: false, error: `Invalid ${field}.` },
              { status: 400 }
            );
          }

          updates[field] = number;
        }
      } else if (DATE.has(field)) {
        if (value === "" || value === null) {
          updates[field] = null;
        } else if (
          typeof value === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(value) &&
          !Number.isNaN(Date.parse(value))
        ) {
          updates[field] = value;
        } else {
          return NextResponse.json(
            { success: false, error: `Invalid ${field}.` },
            { status: 400 }
          );
        }
      } else {
        updates[field] =
          value === "" || value === null
            ? null
            : String(value).trim();
      }
    }

    const coverage = updates.coverage_type;

    if (
      coverage != null &&
      !["COMPREHENSIVE", "TPFT", "THIRD_PARTY"]
        .includes(String(coverage))
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid coverage type." },
        { status: 400 }
      );
    }

    const ncd = updates.ncd_percent;

    if (
      ncd != null &&
      ![0, 25, 30, 38.33, 45, 55].includes(Number(ncd))
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid NCD percentage." },
        { status: 400 }
      );
    }

    const start = updates.policy_start_date;
    const expiry = updates.policy_expiry_date;

    if (
      typeof start === "string" &&
      typeof expiry === "string" &&
      expiry < start
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Expiry date cannot precede start date."
        },
        { status: 400 }
      );
    }

    const { data: existing, error: existingError } = await client
      .from("wat_vehicle_insurance")
      .select(`
        id,
        policy_number,
        policy_start_date,
        policy_expiry_date
      `)
      .eq("stock_no", stockNo)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json(
        { success: false, error: existingError.message },
        { status: 500 }
      );
    }

    const identityFields = [
      "policy_number",
      "policy_start_date",
      "policy_expiry_date"
    ] as const;

    const identityChanged = existing
      ? identityFields.some(field =>
          updates[field] !== undefined &&
          updates[field] !== existing[field]
        )
      : false;

    if (existing && identityChanged && !renewalMode) {
      return NextResponse.json(
        {
          success: false,
          error: "Policy identity or dates changed. Use Renew Policy to confirm replacement."
        },
        { status: 409 }
      );
    }

    if (renewalMode && !existing) {
      return NextResponse.json(
        {
          success: false,
          error: "No existing policy to renew. Use Save Insurance."
        },
        { status: 400 }
      );
    }

    if (renewalMode && !identityChanged) {
      return NextResponse.json(
        {
          success: false,
          error: "Renewal requires a changed policy number or coverage period."
        },
        { status: 400 }
      );
    }

    if (
      renewalMode &&
      (
        !updates.policy_number ||
        !updates.policy_start_date ||
        !updates.policy_expiry_date
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Renewal requires policy number, start date and expiry date."
        },
        { status: 400 }
      );
    }

    // PostgreSQL trigger archives OLD policy atomically
    // when the current policy is updated.
    const { data, error } = await client
      .from("wat_vehicle_insurance")
      .upsert(updates, { onConflict: "stock_no" })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      insurance: data
    });

  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to save insurance." },
      { status: 500 }
    );
  }
}
