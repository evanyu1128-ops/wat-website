import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

const STATUSES = [
  "NEW",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED"
];

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return fail("Owner authorization required.", 401);

  const { data, error } = await client
    .from("wat_test_drive_applications")
    .select(`
      id,
      customer_name,
      phone,
      vehicle,
      preferred_date,
      identity_type,
      identity_last4,
      licence_last4,
      licence_class,
      licence_expiry,
      consent_given,
      consent_at,
      verification_status,
      application_status,
      created_at
    `)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return fail("Unable to load applications.", 500);

  return NextResponse.json(
    { success: true, applications: data ?? [] },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) return fail("Owner authorization required.", 401);

  try {
    const body = await request.json();

    const id = String(body.id ?? "");
    const status = String(body.application_status ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return fail("Invalid application ID.", 400);
    }

    if (!STATUSES.includes(status)) {
      return fail("Invalid application status.", 400);
    }

    const { data, error } = await client
      .from("wat_test_drive_applications")
      .update({ application_status: status })
      .eq("id", id)
      .select("id,application_status")
      .maybeSingle();

    if (error) return fail(error.message, 500);
    if (!data) return fail("Application not found.", 404);

    return NextResponse.json(
      { success: true, application: data },
      { headers: { "Cache-Control": "no-store" } }
    );

  } catch {
    return fail("Invalid application request.", 400);
  }
}
