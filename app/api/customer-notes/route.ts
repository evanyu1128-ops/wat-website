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

    const customerId = String(body.customerId ?? "");
    const note = String(body.note ?? "").trim();

    if (
      !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(customerId) ||
      note.length < 1 ||
      note.length > 5000
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid customer note." },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from("customer_notes")
      .insert({
        customer_id: customerId,
        note
      })
      .select("id,customer_id")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: "Unable to save note." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, note: data },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
