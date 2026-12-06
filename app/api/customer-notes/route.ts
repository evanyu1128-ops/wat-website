import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  await supabase
    .from("activities")
    .insert([
      {
        customer_id: body.customerId,
        activity_type: "NOTE",
        description: body.note,
      },
    ]);

  const { error } = await supabase
    .from("customer_notes")
    .insert([
      {
        customer_id: body.customerId,
        note: body.note,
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
