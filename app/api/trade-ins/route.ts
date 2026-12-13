import { NextResponse } from "next/server";
import {
  publicSubmissionClient,
  readPublicSubmission,
  checkPublicSubmissionLimit,
  text,
  validPhone
} from "../../../lib/public-submission-security";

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
  try {
    const limit = checkPublicSubmissionLimit(
      request,
      "TRADE_IN"
    );

    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please try again later."
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limit.retryAfter),
            "Cache-Control": "no-store"
          }
        }
      );
    }

    const body = await readPublicSubmission(request);

    const customerName = text(body.customerName, 150);
    const phone = text(body.phone, 25);
    const make = text(body.make, 100);
    const model = text(body.model, 100);
    const year = Number(body.year);
    const mileage = Number(body.mileage);

    const currentYear = new Date().getUTCFullYear();

    if (
      customerName.length < 2 ||
      customerName.length > 150 ||
      !validPhone(phone) ||
      !make ||
      !model ||
      make.length > 100 ||
      model.length > 100 ||
      !Number.isInteger(year) ||
      year < 1950 ||
      year > currentYear + 1 ||
      !Number.isFinite(mileage) ||
      mileage < 0 ||
      mileage > 2000000
    ) {
      return fail("Invalid trade-in application.", 400);
    }

    const trusted = publicSubmissionClient();

    const { data, error } = await trusted
      .from("trade_ins")
      .insert({
        make,
        model,
        year,
        mileage,
        customer_name: customerName,
        phone
      })
      .select("id")
      .single();

    if (error || !data) {
      return fail("Unable to submit trade-in application.", 500);
    }

    return NextResponse.json(
      {
        success: true,
        application_id: data.id
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "REQUEST_TOO_LARGE"
    ) {
      return fail("Request too large.", 413);
    }

    return fail("Invalid trade-in application request.", 400);
  }
}
