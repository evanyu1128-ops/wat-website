import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("trade_ins")
    .insert([
      {
        make: body.make,
        model: body.model,
        year: body.year,
        mileage: body.mileage,
        customer_name: body.customerName,
        phone: body.phone,
      },
    ]);

  if (error) {
    return NextResponse.json(error, {
      status: 500,
    });
  }

  return NextResponse.json({
    success: true,
  });
}
