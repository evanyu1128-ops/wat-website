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


  const loans =
    await ownerClient
      .from("loan_applications")
      .select("*");

  const testDrives =
    await ownerClient
      .from("test_drives")
      .select("*");

  const tradeIns =
    await ownerClient
      .from("trade_ins")
      .select("*");

  const inventory =
    await ownerClient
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
