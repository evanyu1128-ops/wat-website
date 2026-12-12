import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return NextResponse.json(
      {
        success: false,
        error: "Owner authorization required."
      },
      { status: 401 }
    );
  }

  const stockNo = new URL(request.url)
    .searchParams.get("stock_no");

  if (!stockNo || !/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
    return NextResponse.json(
      {
        success: false,
        error: "Valid stock number required."
      },
      { status: 400 }
    );
  }

  const { data, error } = await client
    .from("wat_roadtax_history")
    .select(`
      id,
      stock_no,
      roadtax_number,
      jpj_reference,
      registration_number,
      roadtax_duration_months,
      roadtax_start_date,
      roadtax_expiry_date,
      renewal_date,
      roadtax_fee,
      payment_status,
      renewal_status,
      archived_at
    `)
    .eq("stock_no", stockNo)
    .order("archived_at", { ascending: false });

  if (error) {
    console.error("ROADTAX_HISTORY_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load road tax history."
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      history: data ?? []
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
