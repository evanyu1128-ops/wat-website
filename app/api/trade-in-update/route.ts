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

  if (body.status) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type: "TRADE_IN",
          description:
            body.customer_name +
            " → " +
            body.status +
            (
              body.offer_amount
                ? " RM" + body.offer_amount
                : ""
            ),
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
