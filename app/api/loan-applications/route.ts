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
      "LOAN"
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
    const vehicle = text(body.vehicle, 150);
    const employer = text(body.employer, 150);
    const preferredBank = text(body.preferredBank, 100);
    const financeType = text(body.financeType, 100);
    const monthlyIncome = Number(body.monthlyIncome);

    if (
      customerName.length < 2 ||
      customerName.length > 150 ||
      !validPhone(phone) ||
      !vehicle ||
      vehicle.length > 150 ||
      !Number.isFinite(monthlyIncome) ||
      monthlyIncome <= 0 ||
      monthlyIncome > 100000000
    ) {
      return fail("Invalid loan application.", 400);
    }

    const trusted = publicSubmissionClient();

    const { data, error } = await trusted
      .from("loan_applications")
      .insert({
        vehicle,
        customer_name: customerName,
        phone,
        monthly_income: monthlyIncome,
        employer,
        preferred_bank: preferredBank,
        finance_type: financeType,
        finance_status: "NEW_APPLICATION"
      })
      .select("id")
      .single();

    if (error || !data) {
      return fail("Unable to submit loan application.", 500);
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

    return fail("Invalid loan application request.", 400);
  }
}
