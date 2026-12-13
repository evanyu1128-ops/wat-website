import { NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

export async function POST(request: Request) {
  const client = await getOwnerClient(request);

  if (!client) {
    return NextResponse.json(
      { success: false, error: "Owner authorization required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim();

    if (
      fullName.length < 2 ||
      fullName.length > 150 ||
      !/^[0-9+()\s-]{7,25}$/.test(phone) ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid customer details." },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from("customers")
      .insert({
        full_name: fullName,
        phone,
        email: email || null,
        customer_type: "LEAD"
      })
      .select("id,full_name,phone")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: "Unable to create customer." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, customer: data },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
