import { NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

const STATUSES = new Set([
  "NEW_APPLICATION",
  "CUSTOMER_CONTACTED",
  "DOCUMENTS_PENDING",
  "SUBMITTED_TO_BANK",
  "BANK_APPROVED",
  "BANK_REJECTED",
  "CUSTOMER_ACCEPTED",
  "CUSTOMER_DECLINED",
  "VEHICLE_DELIVERED",
  "CLOSED"
]);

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
    const body = await request.json();

    const id = String(body.id ?? "");
    const status = String(body.finance_status ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
      !STATUSES.has(status)
    ) {
      return fail("Invalid loan update.", 400);
    }

    const rawAmount = body.approved_amount;

    const amount =
      rawAmount === null ||
      rawAmount === undefined ||
      rawAmount === ""
        ? null
        : Number(rawAmount);

    if (
      amount !== null &&
      (!Number.isFinite(amount) || amount < 0)
    ) {
      return fail("Invalid approved amount.", 400);
    }

    const reference =
      body.bank_reference_no == null
        ? null
        : String(body.bank_reference_no).trim();

    const notes =
      body.notes == null
        ? null
        : String(body.notes).trim();

    if (
      (reference && reference.length > 150) ||
      (notes && notes.length > 5000)
    ) {
      return fail("Loan update exceeds allowed length.", 400);
    }

    const updates = {
      finance_status: status,
      approved_amount: amount,
      bank_reference_no: reference || null,
      notes: notes || null
    };

    const { data, error } = await client
      .from("loan_applications")
      .update(updates)
      .eq("id", id)
      .select(
        "id,finance_status,approved_amount,bank_reference_no,notes"
      )
      .maybeSingle();

    if (error) {
      return fail("Unable to update loan application.", 500);
    }

    if (!data) {
      return fail("Loan application not found.", 404);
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

  } catch {
    return fail("Invalid loan update request.", 400);
  }
}
