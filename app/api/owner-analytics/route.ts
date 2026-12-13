import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";
import {
  malaysiaState,
  analyticsCity
} from "../../../lib/malaysia-analytics-geography";

// WAT_MALAYSIA_GEO_DASHBOARD_V3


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

  const since = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data, error } = await client
    .from("wat_public_analytics")
    .select("event_type,stock_no,language,occurred_at,country_code,region_code,city")
    .gte("occurred_at", since)
    .order("occurred_at", { ascending: false })
    .limit(10000);

  if (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Unable to load analytics."
      },
      { status: 500 }
    );
  }

  const rows = data ?? [];

  const summary = {
    home_views: 0,
    inventory_views: 0,
    vehicle_views: 0,
    english_events: 0,
    malay_events: 0
  };

  const vehicleCounts = new Map<string, number>();

  // WAT_ANALYTICS_GEO_REPORT_V2
  const locationCounts = new Map<string, {
    country_code: string;
    region_code: string;
    city: string;
    views: number;
  }>();


  for (const row of rows) {
    const country = row.country_code ?? "UNKNOWN";
    const region = row.region_code ?? "UNKNOWN";
    const city = row.city ?? "UNKNOWN";

    const locationKey = JSON.stringify([country, region, city]);

    const location = locationCounts.get(locationKey);

    if (location) {
      location.views += 1;
    } else {
      locationCounts.set(locationKey, {
        country_code: country,
        region_code: region,
        city,
        views: 1
      });
    }


    if (row.event_type === "HOME_VIEW") {
      summary.home_views++;
    }

    if (row.event_type === "INVENTORY_VIEW") {
      summary.inventory_views++;
    }

    if (row.event_type === "VEHICLE_VIEW") {
      summary.vehicle_views++;

      if (row.stock_no) {
        vehicleCounts.set(
          row.stock_no,
          (vehicleCounts.get(row.stock_no) ?? 0) + 1
        );
      }
    }

    if (row.language === "ms") {
      summary.malay_events++;
    } else {
      summary.english_events++;
    }
  }

  const vehicles = Array.from(vehicleCounts.entries())
    .map(([stock_no, views]) => ({
      stock_no,
      views
    }))
    .sort((a, b) => b.views - a.views);

  const locations = Array.from(locationCounts.values())
    .sort((a, b) => b.views - a.views);

  const stateCounts = new Map<string, number>();
  const cityCounts = new Map<string, number>();
  const vehicleLocationCounts = new Map<string, number>();

  let malaysiaEvents = 0;
  let internationalEvents = 0;
  let unknownLocationEvents = 0;

  for (const row of rows) {
    const country = row.country_code;

    if (country === "MY") {
      malaysiaEvents++;

      const state = malaysiaState(
        country,
        row.region_code
      );

      stateCounts.set(
        state,
        (stateCounts.get(state) ?? 0) + 1
      );

      const city = analyticsCity(row.city);
      const cityKey = JSON.stringify([state, city]);

      cityCounts.set(
        cityKey,
        (cityCounts.get(cityKey) ?? 0) + 1
      );

      if (
        row.event_type === "VEHICLE_VIEW" &&
        row.stock_no
      ) {
        const key = JSON.stringify([
          row.stock_no,
          state,
          city
        ]);

        vehicleLocationCounts.set(
          key,
          (vehicleLocationCounts.get(key) ?? 0) + 1
        );
      }

    } else if (country) {
      internationalEvents++;
    } else {
      unknownLocationEvents++;
    }
  }

  const states = Array.from(stateCounts.entries())
    .map(([state, views]) => ({
      state,
      views
    }))
    .sort((a, b) => b.views - a.views);

  const cities = Array.from(cityCounts.entries())
    .map(([key, views]) => {
      const [state, city] = JSON.parse(key) as string[];

      return { state, city, views };
    })
    .sort((a, b) => b.views - a.views);

  const vehicle_locations = Array.from(
    vehicleLocationCounts.entries()
  )
    .map(([key, views]) => {
      const [stock_no, state, city] =
        JSON.parse(key) as string[];

      return { stock_no, state, city, views };
    })
    .sort((a, b) => b.views - a.views);

  const geography_summary = {
    malaysia_events: malaysiaEvents,
    international_events: internationalEvents,
    unknown_location_events: unknownLocationEvents
  };


  return NextResponse.json(
    {
      success: true,
      period_days: 30,
      events_included: rows.length,
      truncated: rows.length === 10000,
      summary,
      vehicles,
      locations,
      geography_summary,
      states,
      cities,
      vehicle_locations
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}
