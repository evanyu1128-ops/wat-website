import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("test_drives")
    .update({
      status: body.status,
      sales_person: body.sales_person,
      notes: body.notes,
      follow_up_date: body.follow_up_date,
    })
    .eq("test_drives", body.test_drives);

  if (!error) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type: "TEST_DRIVE",
          description:
            body.customer_name +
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
