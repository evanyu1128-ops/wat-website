import { connection } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  await connection();

  const ownerClient = await getOwnerClient(request);

  if (!ownerClient) {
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


  const customers =
    await ownerClient
      .from("customers")
      .select("*", { count:"exact", head:true });

  const loans =
    await ownerClient
      .from("loan_applications")
      .select("*", { count:"exact", head:true });

  const testDrives =
    await ownerClient
      .from("test_drives")
      .select("*", { count:"exact", head:true });

  const tradeIns =
    await ownerClient
      .from("trade_ins")
      .select("*", { count:"exact", head:true });

  const activities =
    await ownerClient
      .from("activities")
      .select("*", { count:"exact", head:true });

  const inventory =
    await ownerClient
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
