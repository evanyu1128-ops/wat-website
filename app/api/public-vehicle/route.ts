import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";
import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { sanitizePublicVehicle } from "../../../lib/sanitize-public-vehicle";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const stockNo = url.searchParams.get("stock_no");

  if (!stockNo) {
    return NextResponse.json(
      { error: "Stock number required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("wat_public_vehicles")
    .select(PUBLIC_VEHICLE_FIELDS)
    .eq("stock_no", stockNo)
    .eq("show_vehicle", true)
    .neq("public_status", "HIDDEN")
    .maybeSingle();

  if (error) {
    console.error("PUBLIC_VEHICLE_ERROR", error);

    return NextResponse.json(
      { error: "Unable to load vehicle." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Vehicle not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    sanitizePublicVehicle(data),
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
