import { PUBLIC_VEHICLE_FIELDS } from "../../../lib/public-vehicle-fields";
import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET(
  request: Request
) {

  const url =
    new URL(request.url);

  const stockNo =
    url.searchParams.get(
      "stock_no"
    );

  const result =
    await supabase
      .from("vehicles_inventory")
      .select(PUBLIC_VEHICLE_FIELDS)
      .eq(
        "stock_no",
        stockNo
      )
      .eq("show_vehicle", true)
      .neq("public_status", "HIDDEN")
      .single();

  return NextResponse.json(
    result.data
  );

}
