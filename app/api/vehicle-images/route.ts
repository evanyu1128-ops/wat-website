import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "Legacy image API retired. Use /api/public-vehicle-gallery."
    },
    {
      status: 410,
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
