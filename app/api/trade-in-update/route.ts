import { getOwnerClient } from "../../../lib/owner-auth";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
 const supabase = await getOwnerClient(request);

 if (!supabase) {
   return NextResponse.json(
     {
       success: false,
       error: "Owner authorization required."
     },
     {
       status: 401,
       headers: {
         "Cache-Control": "no-store"
       }
     }
   );
 }

  const body = await request.json();

  const existingActivity =
    await supabase
      .from("activities")
      .select("id")
      .eq(
        "description",
        body.customer_name +
        " -> " +
        body.status +
        (
          body.offer_amount
            ? " RM" + body.offer_amount
            : ""
        )
      )
      .limit(1);

  const { error } = await supabase
    .from("trade_ins")
    .update({
      status: body.status,
      offer_amount: body.offer_amount,
      notes: body.notes,
      follow_up_date: body.follow_up_date,
    })
    .eq("id", body.id);

  if (
    !existingActivity.data ||
    existingActivity.data.length === 0
  ) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type:"TRADE_IN",
          description:
            body.customer_name +
            " -> " +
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
