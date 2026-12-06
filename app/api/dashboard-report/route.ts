import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const loans =
    await supabase
      .from("loan_applications")
      .select("*");

  const testDrives =
    await supabase
      .from("test_drives")
      .select("*");

  const tradeIns =
    await supabase
      .from("trade_ins")
      .select("*");

  const inventory =
    await supabase
      .from("vehicles_inventory")
      .select("*");

  const sold =
    inventory.data?.filter(
      x => x.status === "SOLD"
    ).length || 0;

  const delivered =
    inventory.data?.filter(
      x => x.status === "DELIVERED"
    ).length || 0;

  const reserved =
    inventory.data?.filter(
      x => x.status === "RESERVED"
    ).length || 0;

  return NextResponse.json({
    loans:
      loans.data?.length || 0,

    testDrives:
      testDrives.data?.length || 0,

    tradeIns:
      tradeIns.data?.length || 0,

    sold,
    delivered,
    reserved
  });
}
