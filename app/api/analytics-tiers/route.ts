import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

type Tier = "RECENT" | "ARCHIVE";

function monthsAgo(months: number): string {
  const now = new Date();

  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  const target = new Date(Date.UTC(
    year,
    month - months,
    1
  ));

  const day = Math.min(
    now.getUTCDate(),
    new Date(Date.UTC(
      target.getUTCFullYear(),
      target.getUTCMonth() + 1,
      0
    )).getUTCDate()
  );

  target.setUTCDate(day);
  target.setUTCHours(
    now.getUTCHours(),
    now.getUTCMinutes(),
    now.getUTCSeconds(),
    now.getUTCMilliseconds()
  );

  return target.toISOString();
}

export async function GET(request: Request) {
  await connection();

  const client = await getOwnerClient(request);

  if (!client) {
    return NextResponse.json(
      {
        success: false,
        error: "Owner authorization required."
      },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" }
      }
    );
  }

  const url = new URL(request.url);
  const tier = url.searchParams.get("tier");

  if (tier !== "RECENT" && tier !== "ARCHIVE") {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid analytics tier."
      },
      { status: 400 }
    );
  }

  const selectedTier: Tier = tier;

  const cutoff6 = monthsAgo(6);
  const cutoff12 = monthsAgo(12);

  const start = selectedTier === "RECENT"
    ? cutoff6
    : cutoff12;

  const end = selectedTier === "RECENT"
    ? new Date().toISOString()
    : cutoff6;

  const base = () =>
    client
      .from("wat_public_analytics")
      .select("id", {
        count: "exact",
        head: true
      })
      .gte("occurred_at", start)
      .lt("occurred_at", end);

  const [
    totalResult,
    homeResult,
    inventoryResult,
    vehicleResult,
    englishResult,
    malayResult,
    malaysiaResult,
    unknownResult
  ] = await Promise.all([
    base(),
    base().eq("event_type", "HOME_VIEW"),
    base().eq("event_type", "INVENTORY_VIEW"),
    base().eq("event_type", "VEHICLE_VIEW"),
    base().eq("language", "en"),
    base().eq("language", "ms"),
    base().eq("country_code", "MY"),
    base().is("country_code", null)
  ]);

  const results = [
    totalResult,
    homeResult,
    inventoryResult,
    vehicleResult,
    englishResult,
    malayResult,
    malaysiaResult,
    unknownResult
  ];

  if (results.some(result => result.error)) {
    console.error(
      "ANALYTICS_TIER_QUERY_ERROR",
      results.filter(result => result.error)
        .map(result => result.error?.code)
    );

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load analytics tier."
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      tier: selectedTier,
      start,
      end,
      summary: {
        total_events: totalResult.count ?? 0,
        home_views: homeResult.count ?? 0,
        inventory_views: inventoryResult.count ?? 0,
        vehicle_views: vehicleResult.count ?? 0,
        english_events: englishResult.count ?? 0,
        malay_events: malayResult.count ?? 0,
        malaysia_events: malaysiaResult.count ?? 0,
        unknown_location_events: unknownResult.count ?? 0
      }
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}
