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
    })
    .eq("id", body.id);

  if (!error) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type: "VEHICLE_SALE",
          description:
            body.stock_no +
            " sold to " +
            body.customer_name +
            " RM" +
            body.sale_price,
        },
      ]);
  }

  if (error) {
    return NextResponse.json(error,{
      status:500,
    });
  }

  return NextResponse.json({
    success:true,
  });
}
