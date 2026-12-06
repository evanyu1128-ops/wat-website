import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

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
      },
    ]);

  if (error) {
    return NextResponse.json(
      { success: false, error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
  });
}
