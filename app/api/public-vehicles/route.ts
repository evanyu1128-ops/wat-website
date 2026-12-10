import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const result =
    await supabase
      .from("vehicles_inventory")
      .select(PUBLIC_VEHICLE_FIELDS)
      .eq("show_vehicle", true)
      .neq("public_status", "HIDDEN");

  const vehicles =
    (result.data || [])
      .filter(
        x => x.public_status !== "HIDDEN"
      )
      .sort((a,b) => {

        if (
          a.featured_vehicle &&
          !b.featured_vehicle
        ) return -1;

        if (
          !a.featured_vehicle &&
          b.featured_vehicle
        ) return 1;

        return 0;

      });

  return NextResponse.json(
    vehicles
  );
}
