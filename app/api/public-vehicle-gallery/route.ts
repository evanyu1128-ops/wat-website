import { connection, NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

const BUCKET = "wat-vehicle-gallery";

export async function GET(request: Request) {
  await connection();

  const stockNo = new URL(request.url)
    .searchParams.get("stock_no") ?? "";

  if (!/^[A-Z0-9_-]{1,40}$/.test(stockNo)) {
    return NextResponse.json(
      { success: false, error: "Invalid stock number." },
      { status: 400 }
    );
  }

  const { data: vehicle, error: vehicleError } =
    await supabase
      .from("wat_public_vehicles")
      .select("stock_no")
      .eq("stock_no", stockNo)
      .eq("show_vehicle", true)
      .neq("public_status", "HIDDEN")
      .maybeSingle();

  if (vehicleError) {
    return NextResponse.json(
      { success: false, error: "Vehicle lookup failed." },
      { status: 500 }
    );
  }

  if (!vehicle) {
    return NextResponse.json(
      { success: false, error: "Vehicle not found." },
      { status: 404 }
    );
  }

  // Gallery metadata is owner-only.
  // A server-side privileged client is used only after
  // the vehicle has passed the public visibility check.

  const { createClient } = await import("@supabase/supabase-js");

  const secret = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret || !url) {
    return NextResponse.json(
      { success: false, error: "Gallery unavailable." },
      { status: 503 }
    );
  }

  const trusted = createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { data, error } = await trusted
    .from("wat_vehicle_gallery")
    .select(`
      id,
      storage_path,
      image_category,
      sort_order,
      is_primary
    `)
    .eq("stock_no", stockNo)
    .eq("is_visible", true)
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json(
      { success: false, error: "Unable to load gallery." },
      { status: 500 }
    );
  }

  const images = (data ?? [])
    .filter(item =>
      item.storage_path.startsWith(`${stockNo}/`) &&
      /^[A-Z0-9_-]{1,40}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(
        item.storage_path
      )
    )
    .map(item => ({
    id: item.id,
    image_type: item.image_category,
    sort_order: item.sort_order,
    is_primary: item.is_primary,
    image_url: trusted.storage
      .from(BUCKET)
      .getPublicUrl(item.storage_path)
      .data.publicUrl
  }));

  // WAT_GALLERY_PRIMARY_RESPONSE_V6
  // Only approved visible images are included.
  const primaryImage =
    images.find(image => image.is_primary) ??
    images[0] ??
    null;

  return NextResponse.json(
    {
      success: true,
      images,
      primary_image_url: primaryImage?.image_url ?? null,
      primary_image_id: primaryImage?.id ?? null
    },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
