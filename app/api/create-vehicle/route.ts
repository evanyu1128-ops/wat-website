import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Login required." },
        { status: 401 }
      );
    }

    const token = authorization.slice(7);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        },
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    );

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { success: false, error: "Invalid session." },
        { status: 401 }
      );
    }

    const { data: owner, error: ownerError } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", authData.user.id)
      .single();

    if (
      ownerError ||
      !owner?.active ||
      owner.role !== "OWNER"
    ) {
      return NextResponse.json(
        { success: false, error: "Owner access required." },
        { status: 403 }
      );
    }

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
        { success: false, error: "Invalid vehicle details." },
        { status: 400 }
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
        public_status: "HIDDEN",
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
      return NextResponse.json(
        {
          success: false,
          error: error.code === "23505"
            ? "Stock number already exists."
            : error.message
        },
        { status: error.code === "23505" ? 409 : 500 }
      );
    }

    return NextResponse.json(
      { success: true, vehicle: data },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { success: false, error: "Vehicle creation failed." },
      { status: 500 }
    );
  }
}
