import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";
import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { sanitizePublicVehicle } from "../../../lib/sanitize-public-vehicle";

export async function GET() {
  const { data, error } = await supabase
    .from("wat_public_vehicles")
    .select(PUBLIC_VEHICLE_FIELDS)
    .eq("featured_vehicle", true)
    .eq("show_vehicle", true)
    .neq("public_status", "HIDDEN");

  if (error) {
    console.error("FEATURED_VEHICLES_ERROR", error);

    return NextResponse.json(
      { error: "Unable to load featured vehicles." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    (data ?? []).map(sanitizePublicVehicle),
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
