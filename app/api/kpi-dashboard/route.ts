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

  const inventory =
    await supabase
      .from("vehicles_inventory")
      .select("*");

  const approvedLoans =
    loans.data?.filter(
      x => x.finance_status === "BANK_APPROVED"
    ).length || 0;

  const attendedTests =
    testDrives.data?.filter(
      x => x.status === "ATTENDED"
    ).length || 0;

  const reserved =
    inventory.data?.filter(
      x => x.status === "RESERVED"
    ).length || 0;

  const delivered =
    inventory.data?.filter(
      x => x.status === "DELIVERED"
    ).length || 0;

  const sold =
    inventory.data?.filter(
      x => x.status === "SOLD"
    ).length || 0;

  const inventoryValue =
    inventory.data?.reduce(
      (a,b) => a + (b.price || 0),
      0
    ) || 0;

  return NextResponse.json({
    approvedLoans,
    attendedTests,
    reserved,
    delivered,
    sold,
    inventoryValue
  });
}
