import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";
import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { sanitizePublicVehicle } from "../../../lib/sanitize-public-vehicle";

export async function GET() {
  const { data, error } = await supabase
    .from("wat_public_vehicles")
    .select(PUBLIC_VEHICLE_FIELDS)
    .eq("show_vehicle", true)
    .neq("public_status", "HIDDEN");

  if (error) {
    console.error("PUBLIC_VEHICLES_ERROR", error);

    return NextResponse.json(
      { error: "Unable to load vehicles." },
      { status: 500 }
    );
  }

  const vehicles = (data ?? [])
    .sort((a, b) =>
      Number(b.featured_vehicle) - Number(a.featured_vehicle)
    )
    .map(sanitizePublicVehicle);

  return NextResponse.json(vehicles, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
