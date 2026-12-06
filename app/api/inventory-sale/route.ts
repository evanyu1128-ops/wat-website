import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("vehicles_inventory")
    .update({
      status: body.status,
      customer_name: body.customer_name,
      sold_date: body.sold_date,
      sale_price: body.sale_price,
      reserved_by: body.reserved_by,
      reserved_date: body.reserved_date,
      booking_reference: body.booking_reference,
      delivered_date: body.delivered_date,
      delivery_notes: body.delivery_notes,
      registration_no: body.registration_no,
    })
    .eq("id", body.id);

  if (!error) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type:"DELIVERY",
          description:
            body.stock_no +
            " -> " +
            body.status,
        },
      ]);
  }

  return NextResponse.json({
    success: !error,
    error,
  });
}
