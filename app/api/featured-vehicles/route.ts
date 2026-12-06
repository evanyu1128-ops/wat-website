import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const result =
    await supabase
      .from("vehicles_inventory")
      .select("*")
      .eq(
        "featured_vehicle",
        true
      )
      .eq(
        "show_vehicle",
        true
      );

  return NextResponse.json(
    result.data || []
  );
}
