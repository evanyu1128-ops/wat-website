import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("trade_ins")
    .update({
      status: body.status,
      offer_amount: body.offer_amount,
      notes: body.notes,
      follow_up_date: body.follow_up_date,
    })
    .eq("id", body.id);

  if (error) {
    return NextResponse.json(error,{
      status:500,
    });
  }

  return NextResponse.json({
    success:true,
  });
}
