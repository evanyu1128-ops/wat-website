import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const stock_no = String(body.stock_no ?? "").trim().toUpperCase();
    const make = String(body.make ?? "").trim();
    const model = String(body.model ?? "").trim();
    const year = String(body.year ?? "").trim();
    const colour = String(body.colour ?? "").trim();
    const price = Number(body.price);

    if (
      !stock_no ||
      !make ||
      !model ||
      !/^\d{4}$/.test(year) ||
      !colour ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Enter valid stock number, make, model, year, colour and price."
        },
        { status: 400 }
      );
    }

    const existing = await supabase
      .from("vehicles_inventory")
      .select("id")
      .eq("stock_no", stock_no)
      .limit(1);

    if (existing.error) {
      return NextResponse.json(
        {
          success: false,
          error: existing.error.message
        },
        { status: 500 }
      );
    }

    if (existing.data?.length) {
      return NextResponse.json(
        {
          success: false,
          error: "Stock number already exists."
        },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("vehicles_inventory")
      .insert({
        stock_no,
        make,
        model,
        year,
        colour,
        price,
        status: "AVAILABLE",
        public_status: "AVAILABLE",
        show_vehicle: false,
        show_price: false,
        show_mileage: true,
        show_documents: false,
        show_finance: true,
        featured_vehicle: false
      })
      .select()
      .single();

    if (error) {
      console.error("CREATE_VEHICLE_ERROR", error);

      return NextResponse.json(
        {
          success: false,
          error: error.message,
          code: error.code
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        vehicle: data
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("CREATE_VEHICLE_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to process vehicle creation."
      },
      { status: 500 }
    );
  }
}
