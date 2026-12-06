import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {

  const result =
    await supabase
      .from("vehicles_inventory")
      .select("*");

  const vehicles =
    result.data || [];

  const today =
    new Date();

  function within30Days(dateValue:any) {

    if (!dateValue) {
      return false;
    }

    const expiry =
      new Date(dateValue);

    const diff =
      Math.ceil(
        (
          expiry.getTime() -
          today.getTime()
        ) /
        (1000 * 60 * 60 * 24)
      );

    return diff <= 30;
  }

  return NextResponse.json({

    insurance:
      vehicles.filter(
        v => within30Days(
          v.insurance_expiry
        )
      ),

    roadtax:
      vehicles.filter(
        v => within30Days(
          v.roadtax_expiry
        )
      ),

    puspakom:
      vehicles.filter(
        v => within30Days(
          v.puspakom_expiry
        )
      ),

    warranty:
      vehicles.filter(
        v => within30Days(
          v.warranty_expiry
        )
      )

  });
}
