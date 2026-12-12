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

  const totalLoans =
    loans.data?.length || 0;

  const approvedLoans =
    loans.data?.filter(
      x => x.finance_status === "BANK_APPROVED"
    ).length || 0;

  const totalTests =
    testDrives.data?.length || 0;

  const attendedTests =
    testDrives.data?.filter(
      x => x.status === "ATTENDED"
    ).length || 0;

  const totalTradeIns =
    tradeIns.data?.length || 0;

  const acceptedTradeIns =
    tradeIns.data?.filter(
      x => x.status === "ACCEPTED"
    ).length || 0;

  const sold =
    inventory.data?.filter(
      x => x.status === "SOLD"
    ).length || 0;

  return NextResponse.json({
    totalLoans,
    approvedLoans,
    totalTests,
    attendedTests,
    totalTradeIns,
    acceptedTradeIns,
    sold
  });
}
