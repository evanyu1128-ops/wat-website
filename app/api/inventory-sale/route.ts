import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const FIELDS = [
  "make", "model", "variant", "year", "colour", "price",
  "vin_no", "chassis_no", "engine_no", "plate_no",
  "registration_no", "transmission", "fuel_type", "engine_cc",
  "supplier_name", "supplier_contact", "purchase_date",
  "purchase_cost", "recon_cost", "expected_margin", "actual_margin",
  "insurance_company", "insurance_policy_no",
  "insurance_expiry", "insurance_premium",
  "roadtax_no", "roadtax_expiry", "roadtax_cost",
  "puspakom_type", "puspakom_result", "puspakom_expiry",
  "inspection_date", "warranty_expiry",
  "status", "customer_name", "sold_date", "sale_price",
  "reserved_by", "reserved_date", "booking_reference",
  "delivered_date", "delivery_notes",
  "show_vehicle", "show_price", "show_mileage",
  "show_documents", "show_finance", "featured_vehicle",
  "public_status"
] as const;

const NUMERIC = new Set([
  "price", "engine_cc", "purchase_cost", "recon_cost",
  "expected_margin", "actual_margin", "insurance_premium",
  "roadtax_cost", "sale_price"
]);

const DATES = new Set([
  "purchase_date", "insurance_expiry", "roadtax_expiry",
  "puspakom_expiry", "inspection_date", "warranty_expiry",
  "sold_date", "reserved_date", "delivered_date"
]);

const BOOLEANS = new Set([
  "show_vehicle", "show_price", "show_mileage",
  "show_documents", "show_finance", "featured_vehicle"
]);

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Owner login required." },
        { status: 401 }
      );
    }

    const token = authorization.slice(7);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        },
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    );

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { success: false, error: "Invalid owner session." },
        { status: 401 }
      );
    }

    const { data: owner, error: ownerError } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", authData.user.id)
      .single();

    if (
      ownerError ||
      owner?.role !== "OWNER" ||
      !owner.active
    ) {
      return NextResponse.json(
        { success: false, error: "Owner access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    if (
      typeof body.id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(body.id)
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid vehicle ID." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};

    for (const field of FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];

      if (BOOLEANS.has(field)) {
        if (typeof value !== "boolean") {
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
      } else if (DATES.has(field)) {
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
          value === null || value === ""
            ? null
            : String(value).trim();
      }
    }


    const allowedTransmissions = new Set([
      "AUTO", "MANUAL", "CVT", "DCT",
      "TIPTRONIC", "STEPTRONIC", "EV_SINGLE_SPEED"
    ]);

    const allowedFuelTypes = new Set([
      "PETROL", "DIESEL", "HYBRID",
      "PHEV", "ELECTRIC", "OTHER"
    ]);

    if (typeof updates.transmission === "string") {
      updates.transmission = updates.transmission.toUpperCase();

      if (!allowedTransmissions.has(updates.transmission as string)) {
        return NextResponse.json(
          { success: false, error: "Invalid transmission." },
          { status: 400 }
        );
      }
    }

    if (typeof updates.fuel_type === "string") {
      updates.fuel_type = updates.fuel_type.toUpperCase();

      if (!allowedFuelTypes.has(updates.fuel_type as string)) {
        return NextResponse.json(
          { success: false, error: "Invalid fuel type." },
          { status: 400 }
        );
      }
    }

    if (
      updates.engine_cc !== undefined &&
      updates.engine_cc !== null &&
      (
        typeof updates.engine_cc !== "number" ||
        !Number.isInteger(updates.engine_cc) ||
        updates.engine_cc > 20000
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid engine capacity." },
        { status: 400 }
      );
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, error: "No changes supplied." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("vehicles_inventory")
      .update(updates)
      .eq("id", body.id)
      .select("id,stock_no")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Vehicle not updated." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      vehicle: data
    });

  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to save vehicle." },
      { status: 500 }
    );
  }
}
