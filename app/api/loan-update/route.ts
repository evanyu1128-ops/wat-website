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

  const { error } = await supabase
    .from("loan_applications")
    .update({
      finance_status: body.finance_status,
      approved_amount: body.approved_amount,
      bank_reference_no: body.bank_reference_no,
      notes: body.notes,
    })
    .eq("id", body.id);

  await supabase
    .from("activities")
    .insert([
      {
        activity_type: "LOAN",
        description:
          body.customer_name +
          " → " +
          body.finance_status,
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
