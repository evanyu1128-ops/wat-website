import { NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";
import {
  TRADE_STATUSES,
  validId,
  optionalAmount,
  optionalText,
  optionalDate
} from "../../../lib/owner-application-validation";

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  try {
    const raw = await request.text();

    if (Buffer.byteLength(raw, "utf8") > 8192) {
      return fail("Request too large.", 413);
    }

    const body = JSON.parse(raw);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return fail("Invalid request.", 400);
    }

    if (!validId(body.id)) {
      return fail("Invalid trade-in ID.", 400);
    }

    if (!TRADE_STATUSES.includes(body.status)) {
      return fail("Invalid trade-in status.", 400);
    }

    const updates = {
      status: body.status,
      offer_amount: optionalAmount(body.offer_amount),
      follow_up_date: optionalDate(body.follow_up_date),
      notes: optionalText(body.notes, 5000)
    };

    const { data, error } = await client
      .from("trade_ins")
      .update(updates)
      .eq("id", body.id)
      .select(
        "id,status,offer_amount,follow_up_date,notes"
      )
      .maybeSingle();

    if (error) {
      console.error("TRADE_IN_UPDATE_ERROR", error.code);
      return fail("Unable to update trade-in.", 500);
    }

    if (!data) {
      return fail("Trade-in application not found.", 404);
    }

    return NextResponse.json(
      {
        success: true,
        application: data
      },
      {
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    if (error instanceof SyntaxError) {
      return fail("Invalid JSON.", 400);
    }

    if (error instanceof Error) {
      return fail(error.message, 400);
    }

    return fail("Invalid trade-in update.", 400);
  }
}
