import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const customers =
    await supabase
      .from("customers")
      .select("*", { count:"exact", head:true });

  const loans =
    await supabase
      .from("loan_applications")
      .select("*", { count:"exact", head:true });

  const testDrives =
    await supabase
      .from("test_drives")
      .select("*", { count:"exact", head:true });

  const tradeIns =
    await supabase
      .from("trade_ins")
      .select("*", { count:"exact", head:true });

  const activities =
    await supabase
      .from("activities")
      .select("*", { count:"exact", head:true });

  const inventory =
    await supabase
      .from("vehicles_inventory")
      .select("*", { count:"exact", head:true });

  return NextResponse.json({
    customers: customers.count || 0,
    loans: loans.count || 0,
    testDrives: testDrives.count || 0,
    tradeIns: tradeIns.count || 0,
    activities: activities.count || 0,
    inventory: inventory.count || 0,
  });
}
