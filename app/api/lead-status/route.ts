import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const updateField =
    body.table === "loan_applications"
      ? "finance_status"
      : "status";

  const { error } = await supabase
    .from(body.table)
    .update({
      [updateField]: body.status,
    })
    .eq("id", body.id);

  if (error) {
    return NextResponse.json(error, {
      status: 500,
    });
  }

  return NextResponse.json({
    success: true,
  });
}
