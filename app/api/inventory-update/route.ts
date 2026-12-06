import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("vehicles_inventory")
    .update({
      status: body.status,
    })
    .eq("id", body.id);

  if (!error) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type: "INVENTORY",
          description:
            body.stock_no +
            " " +
            body.make +
            " " +
            body.model +
            " -> " +
            body.status,
        },
      ]);
  }

  if (error) {
    return NextResponse.json(error,{
      status:500,
    });
  }

  return NextResponse.json({
    success:true,
  });
}
