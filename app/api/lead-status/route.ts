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
