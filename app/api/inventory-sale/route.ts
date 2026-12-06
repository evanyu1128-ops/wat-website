import { supabase } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const { error } = await supabase
    .from("vehicles_inventory")
    .update({
      status: body.status,

      customer_name: body.customer_name,
      sold_date: body.sold_date,
      sale_price: body.sale_price,

      reserved_by: body.reserved_by,
      reserved_date: body.reserved_date,
      booking_reference: body.booking_reference,

      delivered_date: body.delivered_date,
      delivery_notes: body.delivery_notes,
      registration_no: body.registration_no,

      show_vehicle: body.show_vehicle,
      show_price: body.show_price,
      show_mileage: body.show_mileage,
      show_documents: body.show_documents,
      show_finance: body.show_finance,
      featured_vehicle: body.featured_vehicle,
      public_status: body.public_status,

      variant: body.variant,

      supplier_name: body.supplier_name,
      supplier_contact: body.supplier_contact,
      purchase_date: body.purchase_date,

      insurance_company: body.insurance_company,
      insurance_policy_no: body.insurance_policy_no,
      insurance_expiry: body.insurance_expiry,
      insurance_premium: body.insurance_premium,

      roadtax_no: body.roadtax_no,
      roadtax_expiry: body.roadtax_expiry,
      roadtax_cost: body.roadtax_cost,

      puspakom_type: body.puspakom_type,
      puspakom_result: body.puspakom_result,
      puspakom_expiry: body.puspakom_expiry,

      inspection_date: body.inspection_date,

      warranty_expiry: body.warranty_expiry,

      actual_margin: body.actual_margin
    })
    .eq("id", body.id);

  if (!error) {
    await supabase
      .from("activities")
      .insert([
        {
          activity_type:"OWNER_CONTROL",
          description:
            body.stock_no +
            " visibility updated"
        },
      ]);
  }

  return NextResponse.json({
    success:!error,
    error
  });
}
