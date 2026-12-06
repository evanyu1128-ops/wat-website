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
          customer_type: "LOAN_APPLICANT",
        },
      ],
      {
        onConflict: "phone",
      }
    );

  const { error } = await supabase
    .from("loan_applications")
    .insert([
      {
        vehicle: body.vehicle,
        customer_name: body.customerName,
        phone: body.phone,
        monthly_income: body.monthlyIncome,
        employer: body.employer,
        preferred_bank: body.preferredBank,
        finance_type: body.financeType,
        finance_status: "NEW_APPLICATION",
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
