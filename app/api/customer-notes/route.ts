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
