import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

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

  const year = Number(
    url.searchParams.get("year") ??
    new Date().getUTCFullYear()
  );

  const currentYear = new Date().getUTCFullYear();

  if (
    !Number.isInteger(year) ||
    year < currentYear - 6 ||
    year > currentYear
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid reporting year."
      },
      { status: 400 }
    );
  }

  const start = `${year}-01-01`;
  const end = `${year + 1}-01-01`;

  const { data, error } = await client
    .from("wat_analytics_monthly_history")
    .select(`
      month_start,
      event_type,
      stock_no,
      language,
      country_code,
      region_code,
      city,
      total_events
    `)
    .gte("month_start", start)
    .lt("month_start", end)
    .order("month_start", { ascending: true })
    .limit(10000);

  if (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Unable to load historical analytics."
      },
      { status: 500 }
    );
  }

  const rows = data ?? [];

  const months = new Map<string, number>();
  const vehicles = new Map<string, number>();
  const languages = new Map<string, number>();

  let total = 0;

  for (const row of rows) {
    const count = Number(row.total_events);

    if (!Number.isSafeInteger(count) || count < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid historical event count."
        },
        { status: 500 }
      );
    }

    total += count;

    months.set(
      row.month_start,
      (months.get(row.month_start) ?? 0) + count
    );

    languages.set(
      row.language,
      (languages.get(row.language) ?? 0) + count
    );

    if (row.stock_no) {
      vehicles.set(
        row.stock_no,
        (vehicles.get(row.stock_no) ?? 0) + count
      );
    }
  }

  return NextResponse.json(
    {
      success: true,
      year,
      total_events: total,
      groups: rows.length,
      truncated: rows.length === 10000,

      months: Array.from(months.entries()).map(
        ([month, events]) => ({ month, events })
      ),

      vehicles: Array.from(vehicles.entries())
        .map(([stock_no, events]) => ({
          stock_no,
          events
        }))
        .sort((a, b) => b.events - a.events),

      languages: Array.from(languages.entries())
        .map(([language, events]) => ({
          language,
          events
        }))
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}
