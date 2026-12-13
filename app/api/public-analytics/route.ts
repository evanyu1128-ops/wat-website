import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const EVENTS = [
  "HOME_VIEW",
  "INVENTORY_VIEW",
  "VEHICLE_VIEW"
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

export async function POST(request: Request) {
  try {
    const raw = await request.text();

    if (Buffer.byteLength(raw, "utf8") > 1024) {
      return fail("Request too large.", 413);
    }

    const body = JSON.parse(raw);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return fail("Invalid analytics event.", 400);
    }

    const eventType = String(body.event_type ?? "");
    const language = String(body.language ?? "en");
    const stockNo = String(body.stock_no ?? "");

    if (!EVENTS.includes(eventType)) {
      return fail("Invalid event type.", 400);
    }

    if (!["en", "ms"].includes(language)) {
      return fail("Invalid language.", 400);
    }

    if (eventType === "VEHICLE_VIEW") {
      if (!/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
        return fail("Invalid vehicle.", 400);
      }
    } else if (stockNo !== "") {
      return fail("Unexpected vehicle.", 400);
    }

    const secret = process.env.SUPABASE_SECRET_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!secret?.startsWith("sb_secret_") || !url) {
      return fail("Analytics unavailable.", 503);
    }

    const trusted = createClient(url, secret, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });

    if (eventType === "VEHICLE_VIEW") {
      const { data: vehicle, error } = await trusted
        .from("wat_public_vehicles")
        .select("stock_no")
        .eq("stock_no", stockNo)
        .eq("show_vehicle", true)
        .neq("public_status", "HIDDEN")
        .maybeSingle();

      if (error) {
        return fail("Unable to verify vehicle.", 503);
      }

      if (!vehicle) {
        return fail("Vehicle unavailable.", 404);
      }
    }

    const { error } = await trusted
      .from("wat_public_analytics")
      .insert({
        event_type: eventType,
        stock_no:
          eventType === "VEHICLE_VIEW"
            ? stockNo
            : null,
        language
      });

    if (error) {
      return fail("Unable to record event.", 500);
    }

    return NextResponse.json(
      { success: true },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch {
    return fail("Invalid analytics request.", 400);
  }
}
