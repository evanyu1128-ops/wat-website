import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const keyColumn =
    body.table === "test_drives"
      ? "test_drives"
      : "id";

  const { error } = await supabase
    .from(body.table)
    .update({
      status: body.status,
    })
    .eq(
      keyColumn,
      body.id
    );

  if (error) {
    return NextResponse.json(error,{
      status:500,
    });
  }

  return NextResponse.json({
    success:true,
  });
}
