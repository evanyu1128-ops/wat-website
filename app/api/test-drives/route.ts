import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  await supabase
    .from("customers")
    .upsert(
      [
        {
          full_name: body.customerName,
          phone: body.phone,
          customer_type: "TEST_DRIVE",
        },
      ],
      {
        onConflict: "phone",
      }
    );

  const { error } = await supabase
    .from("test_drives")
    .insert([
      {
        vehicle: body.vehicle,
        customer_name: body.customerName,
        phone: body.phone,
        preferred_date: body.preferredDate,
      },
    ]);

  if (error) {
    return NextResponse.json(error,{
      status:500,
    });
  }

  return NextResponse.json({
    success:true,
  });
}
