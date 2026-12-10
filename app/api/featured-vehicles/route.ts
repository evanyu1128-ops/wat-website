import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const result =
    await supabase
      .from("vehicles_inventory")
      .select(PUBLIC_VEHICLE_FIELDS)
      .eq(
        "featured_vehicle",
        true
      )
      .eq(
        "show_vehicle",
        true
      )
      .neq("public_status", "HIDDEN");

  return NextResponse.json(
    result.data || []
  );
}
