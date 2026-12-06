import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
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
