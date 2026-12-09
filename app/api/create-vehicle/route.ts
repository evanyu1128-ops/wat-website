import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(
  request: Request
) {

  const body =
    await request.json();

  const result =
    await supabase
      .from("vehicles_inventory")
      .insert([
        {
          stock_no: body.stock_no,
          make: body.make,
          model: body.model,
          year: body.year,
          colour: body.colour,
          price: body.price,

          status: "AVAILABLE",

          public_status: "AVAILABLE",

          show_vehicle: true,
          show_price: true,
          show_mileage: true,
          show_finance: true,

          featured_vehicle: false
        }
      ])
      .select()
      .single();

  return NextResponse.json(result);
}
