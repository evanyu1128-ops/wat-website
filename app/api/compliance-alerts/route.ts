import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { connection } from "next/server";

export async function GET(request: Request) {
  await connection();

  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Owner login required." },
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
      owner?.role !== "OWNER" ||
      !owner.active
    ) {
      return NextResponse.json(
        { success: false, error: "Owner access required." },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("vehicles_inventory")
      .select(`
        id,
        stock_no,
        make,
        model,
        insurance_expiry,
        roadtax_expiry,
        puspakom_expiry,
        warranty_expiry
      `);

    if (error) {
      console.error("COMPLIANCE_QUERY_ERROR", error);

      return NextResponse.json(
        { success: false, error: "Unable to load compliance data." },
        { status: 500 }
      );
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    function daysRemaining(value: string | null) {
      if (!value) return null;

      const expiry = new Date(value + "T00:00:00Z");

      if (Number.isNaN(expiry.getTime())) return null;

      return Math.round(
        (expiry.getTime() - today.getTime()) / 86400000
      );
    }

    type Vehicle = NonNullable<typeof data>[number];

    function alerts(field: keyof Vehicle) {
      return (data ?? [])
        .map(vehicle => {
          const raw = vehicle[field];

          const expiry =
            typeof raw === "string" ? raw : null;

          const days = daysRemaining(expiry);

          if (days === null || days > 30) {
            return null;
          }

          return {
            id: vehicle.id,
            stock_no: vehicle.stock_no,
            make: vehicle.make,
            model: vehicle.model,
            expiry_date: expiry,
            days_remaining: days,
            alert_status: days < 0 ? "EXPIRED" : "EXPIRING"
          };
        })
        .filter(
          (item): item is NonNullable<typeof item> =>
            item !== null
        )
        .sort(
          (a, b) => a.days_remaining - b.days_remaining
        );
    }

    return NextResponse.json(
      {
        success: true,
        insurance: alerts("insurance_expiry"),
        roadtax: alerts("roadtax_expiry"),
        puspakom: alerts("puspakom_expiry"),
        warranty: alerts("warranty_expiry")
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("COMPLIANCE_API_ERROR", error);

    return NextResponse.json(
      { success: false, error: "Compliance request failed." },
      { status: 500 }
    );
  }
}
