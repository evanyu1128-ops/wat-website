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
