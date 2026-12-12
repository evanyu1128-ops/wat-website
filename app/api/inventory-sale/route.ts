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
  "engine_model", "engine_type", "aspiration", "registration_state", "registration_type", "horsepower", "torque_nm", "number_of_gears", "first_registration_date", "ownership_transfer_date",
  "body_type", "drive_type", "source_channel", "accident_history", "flood_history", "service_history_status", "spare_key_status", "warranty_status", "trade_in_status", "seat_capacity", "mileage_km", "ownership_count", "horsepower", "torque_nm", "number_of_gears",
  "status", "customer_name", "sold_date", "sale_price",
  "reserved_by", "reserved_date", "booking_reference",
  "delivered_date", "delivery_notes",
  "show_vehicle", "show_price", "show_mileage",
  "show_documents", "show_finance", "featured_vehicle",
  "public_status"
] as const;

const NUMERIC = new Set([
  "actual_margin", "engine_cc", "expected_margin", "horsepower", "insurance_premium", "mileage_km", "number_of_gears", "ownership_count", "price", "purchase_cost", "recon_cost", "roadtax_cost", "sale_price", "seat_capacity", "torque_nm"
]);

const DATES = new Set([
  "purchase_date", "insurance_expiry", "roadtax_expiry",
  "puspakom_expiry", "inspection_date", "warranty_expiry",
  "sold_date", "reserved_date", "delivered_date", "first_registration_date", "ownership_transfer_date"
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


    // Vehicle Master Phase 2 validation.


    if (
      updates.body_type !== undefined &&
      updates.body_type !== null &&
      !new Set(["SEDAN", "SUV", "MPV", "HATCHBACK", "COUPE", "CONVERTIBLE", "PICKUP", "WAGON", "VAN", "COMMERCIAL", "OTHER"]).has(
        String(updates.body_type).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid body_type." },
        { status: 400 }
      );
    }


    if (
      updates.drive_type !== undefined &&
      updates.drive_type !== null &&
      !new Set(["FWD", "RWD", "AWD", "4WD", "OTHER"]).has(
        String(updates.drive_type).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid drive_type." },
        { status: 400 }
      );
    }


    if (
      updates.source_channel !== undefined &&
      updates.source_channel !== null &&
      !new Set(["CARSOME", "TRADE_IN", "WALK_IN", "AUCTION", "DIRECT_OWNER", "MUDAH", "FACEBOOK", "DEALER", "FLEET", "OTHER"]).has(
        String(updates.source_channel).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid source_channel." },
        { status: 400 }
      );
    }


    if (
      updates.accident_history !== undefined &&
      updates.accident_history !== null &&
      !new Set(["YES", "NO", "NA", "UNKNOWN", "MINOR_REPAIR", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.accident_history).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid accident_history." },
        { status: 400 }
      );
    }


    if (
      updates.flood_history !== undefined &&
      updates.flood_history !== null &&
      !new Set(["YES", "NO", "NA", "UNKNOWN", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.flood_history).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid flood_history." },
        { status: 400 }
      );
    }


    if (
      updates.service_history_status !== undefined &&
      updates.service_history_status !== null &&
      !new Set(["YES", "NO", "NA", "PARTIAL", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.service_history_status).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid service_history_status." },
        { status: 400 }
      );
    }


    if (
      updates.spare_key_status !== undefined &&
      updates.spare_key_status !== null &&
      !new Set(["YES", "NO", "NA", "UNKNOWN", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.spare_key_status).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid spare_key_status." },
        { status: 400 }
      );
    }


    if (
      updates.warranty_status !== undefined &&
      updates.warranty_status !== null &&
      !new Set(["YES", "NO", "NA", "EXPIRED", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.warranty_status).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid warranty_status." },
        { status: 400 }
      );
    }


    if (
      updates.trade_in_status !== undefined &&
      updates.trade_in_status !== null &&
      !new Set(["YES", "NO", "NA", "SUBJECT_TO_INSPECTION", "CONTACT", "CALL", "WALK_IN", "HIDDEN"]).has(
        String(updates.trade_in_status).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid trade_in_status." },
        { status: 400 }
      );
    }


    if (
      updates.seat_capacity !== undefined &&
      updates.seat_capacity !== null &&
      (
        typeof updates.seat_capacity !== "number" ||
        !Number.isInteger(updates.seat_capacity) ||
        updates.seat_capacity < 0 ||
        updates.seat_capacity > 30
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid seat_capacity." },
        { status: 400 }
      );
    }


    if (
      updates.mileage_km !== undefined &&
      updates.mileage_km !== null &&
      (
        typeof updates.mileage_km !== "number" ||
        !Number.isInteger(updates.mileage_km) ||
        updates.mileage_km < 0 ||
        updates.mileage_km > 9999999
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid mileage_km." },
        { status: 400 }
      );
    }


    if (
      updates.ownership_count !== undefined &&
      updates.ownership_count !== null &&
      (
        typeof updates.ownership_count !== "number" ||
        !Number.isInteger(updates.ownership_count) ||
        updates.ownership_count < 0 ||
        updates.ownership_count > 100
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid ownership_count." },
        { status: 400 }
      );
    }

    // Vehicle Master Phase 3 validation.

    if (
      updates.engine_type !== undefined &&
      updates.engine_type !== null &&
      !new Set(["PETROL", "DIESEL", "HYBRID", "ELECTRIC", "OTHER"]).has(
        String(updates.engine_type).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid engine_type." },
        { status: 400 }
      );
    }


    if (
      updates.aspiration !== undefined &&
      updates.aspiration !== null &&
      !new Set(["NATURALLY_ASPIRATED", "TURBOCHARGED", "SUPERCHARGED", "TWIN_TURBO", "NOT_APPLICABLE", "UNKNOWN"]).has(
        String(updates.aspiration).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid aspiration." },
        { status: 400 }
      );
    }


    if (
      updates.registration_state !== undefined &&
      updates.registration_state !== null &&
      !new Set(["JOHOR", "SELANGOR", "KUALA_LUMPUR", "PUTRAJAYA", "NEGERI_SEMBILAN", "MELAKA", "PERAK", "PENANG", "KEDAH", "PERLIS", "KELANTAN", "TERENGGANU", "PAHANG", "SABAH", "SARAWAK", "LABUAN", "UNKNOWN"]).has(
        String(updates.registration_state).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid registration_state." },
        { status: 400 }
      );
    }


    if (
      updates.registration_type !== undefined &&
      updates.registration_type !== null &&
      !new Set(["PRIVATE", "COMPANY", "RENTAL", "GOVERNMENT", "DEMO", "TRADE_PLATE", "UNREGISTERED", "OTHER"]).has(
        String(updates.registration_type).toUpperCase()
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid registration_type." },
        { status: 400 }
      );
    }


    if (
      updates.horsepower !== undefined &&
      updates.horsepower !== null &&
      (
        typeof updates.horsepower !== "number" ||
        !Number.isInteger(updates.horsepower) ||
        updates.horsepower < 0 ||
        updates.horsepower > 3000
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid horsepower." },
        { status: 400 }
      );
    }


    if (
      updates.torque_nm !== undefined &&
      updates.torque_nm !== null &&
      (
        typeof updates.torque_nm !== "number" ||
        !Number.isInteger(updates.torque_nm) ||
        updates.torque_nm < 0 ||
        updates.torque_nm > 10000
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid torque_nm." },
        { status: 400 }
      );
    }


    if (
      updates.number_of_gears !== undefined &&
      updates.number_of_gears !== null &&
      (
        typeof updates.number_of_gears !== "number" ||
        !Number.isInteger(updates.number_of_gears) ||
        updates.number_of_gears < 0 ||
        updates.number_of_gears > 30
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid number_of_gears." },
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
