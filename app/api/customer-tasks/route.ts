import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("customer_tasks")
    .insert([
      {
        customer_id: body.customerId,
        task: body.task,
        due_date: body.dueDate,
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
