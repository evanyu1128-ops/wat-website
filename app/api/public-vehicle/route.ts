import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET(
  request: Request
) {

  const url =
    new URL(request.url);

  const stockNo =
    url.searchParams.get(
      "stock_no"
    );

  const result =
    await supabase
      .from("vehicles_inventory")
      .select("*")
      .eq(
        "stock_no",
        stockNo
      )
      .single();

  return NextResponse.json(
    result.data
  );

}
