import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getOwnerClient } from "../../../lib/owner-auth";
// WAT_ANALYTICS_GEO_V2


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
    // Exclude requests carrying a valid owner session.
    // Requests without authentication remain public events.
    const authorization = request.headers.get("authorization");

    if (authorization?.startsWith("Bearer ")) {
      const owner = await getOwnerClient(request);

      if (owner) {
        return NextResponse.json(
          {
            success: true,
            recorded: false,
            reason: "OWNER_EXCLUDED"
          },
          {
            headers: { "Cache-Control": "no-store" }
          }
        );
      }

      // Never silently treat an invalid bearer token as anonymous.
      return fail("Invalid analytics session.", 401);
    }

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


    // Trust geolocation headers only when deployed on Vercel.
    // Never trust client-supplied location fields in the JSON body.
    const deployedOnVercel = process.env.VERCEL === "1";

    const country = deployedOnVercel
      ? request.headers.get("x-vercel-ip-country")
      : null;

    const region = deployedOnVercel
      ? request.headers.get("x-vercel-ip-country-region")
      : null;

    const rawCity = deployedOnVercel
      ? request.headers.get("x-vercel-ip-city")
      : null;

    let city: string | null = null;

    if (rawCity) {
      try {
        city = decodeURIComponent(rawCity)
          .normalize("NFKC")
          .slice(0, 100);
      } catch {
        city = null;
      }
    }

    const countryCode =
      country && /^[A-Z]{2}$/.test(country)
        ? country
        : null;

    const regionCode =
      region && /^[A-Za-z0-9-]{1,20}$/.test(region)
        ? region
        : null;

    const safeCity =
      city && /^[\p{L}\p{N} .,'-]{1,100}$/u.test(city)
        ? city
        : null;

    const { error } = await trusted
      .from("wat_public_analytics")
      .insert({
        event_type: eventType,
        stock_no:
          eventType === "VEHICLE_VIEW"
            ? stockNo
            : null,
        language,
        country_code: countryCode,
        region_code: regionCode,
        city: safeCity,
        location_source: deployedOnVercel
          ? "VERCEL_GEO"
          : "UNKNOWN"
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
