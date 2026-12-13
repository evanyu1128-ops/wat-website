import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  validateTestDriveIdentity,
  type TestDriveIdentityInput
} from "../../../lib/malaysian-test-drive-validation";

import {
  checkTestDriveRateLimit
} from "../../../lib/test-drive-rate-limit";

// WAT_TEST_DRIVE_RATE_LIMIT_V1

const MAX_BODY_BYTES = 8192;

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

    // Development-level per-process rate limiting.
    // Do not store raw IP addresses or identity numbers.

    const forwarded = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");

    const clientIp =
      realIp?.trim() ||
      forwarded?.split(",")[0]?.trim() ||
      "unknown";

    const limit = checkTestDriveRateLimit(clientIp);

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

    const contentLength = Number(
      request.headers.get("content-length") ?? 0
    );

    if (contentLength > MAX_BODY_BYTES) {
      return fail("Request too large.", 413);
    }

    const raw = await request.text();

    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return fail("Request too large.", 413);
    }

    const body = JSON.parse(raw);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return fail("Invalid application.", 400);
    }


    // Automated submissions often populate hidden form fields.
    if (
      typeof body.website === "string" &&
      body.website.trim().length > 0
    ) {
      return fail("Invalid application request.", 400);
    }

    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    const vehicle =
      typeof body.vehicle === "string"
        ? body.vehicle.trim()
        : "";

    const preferredDate =
      typeof body.preferredDate === "string"
        ? body.preferredDate
        : "";

    if (
      customerName.length < 2 ||
      customerName.length > 150
    ) {
      return fail("Invalid customer name.", 400);
    }

    if (!/^\+?[0-9\s-]{8,20}$/.test(phone)) {
      return fail("Invalid phone number.", 400);
    }

    if (
      vehicle.length < 1 ||
      vehicle.length > 150
    ) {
      return fail("Invalid vehicle.", 400);
    }

    const validDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(value + "T00:00:00Z");

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    if (!validDate(preferredDate)) {
      return fail("Invalid preferred date.", 400);
    }

    const today = new Date().toISOString().slice(0, 10);

    if (preferredDate < today) {
      return fail("Preferred date cannot be in the past.", 400);
    }

    const identityInput: TestDriveIdentityInput = {
      identity_type: body.identity_type,
      identity_number: body.identity_number,
      licence_number: body.licence_number,
      licence_class: body.licence_class,
      licence_expiry: body.licence_expiry,
      consent: body.consent
    };

    if (
      typeof identityInput.identity_number !== "string" ||
      typeof identityInput.licence_number !== "string" ||
      typeof identityInput.licence_expiry !== "string"
    ) {
      return fail("Invalid identity information.", 400);
    }

    const validation =
      validateTestDriveIdentity(identityInput);

    if (!validation.valid) {
      return fail(validation.errors.join(" "), 400);
    }

    const secret = process.env.SUPABASE_SECRET_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!secret?.startsWith("sb_secret_") || !url) {
      return fail("Submission service unavailable.", 503);
    }

    const trusted = createClient(url, secret, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });


    const { data: eligible, error: eligibilityError } =
      await trusted
        .from("wat_public_vehicles")
        .select("stock_no")
        .eq("stock_no", vehicle)
        .eq("show_vehicle", true)
        .neq("public_status", "HIDDEN")
        .maybeSingle();

    if (eligibilityError) {
      return fail("Unable to verify vehicle availability.", 503);
    }

    if (!eligible) {
      return fail("Vehicle unavailable for public booking.", 404);
    }

    const { data, error } = await trusted
      .from("wat_test_drive_applications")
      .insert({
        customer_name: customerName,
        phone,
        vehicle,
        preferred_date: preferredDate,
        identity_type: identityInput.identity_type,
        identity_last4: validation.identity_last4,
        licence_last4: validation.licence_last4,
        licence_class: identityInput.licence_class,
        licence_expiry: identityInput.licence_expiry,
        consent_given: true,
        consent_version: "WAT-TESTDRIVE-2026-12"
      })
      .select("id")
      .single();

    if (error || !data) {
      // Never log submitted identity numbers.
      return fail("Unable to submit application.", 500);
    }

    return NextResponse.json(
      {
        success: true,
        application_id: data.id,
        message: "Test drive application submitted."
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch {
    return fail("Invalid application request.", 400);
  }
}
