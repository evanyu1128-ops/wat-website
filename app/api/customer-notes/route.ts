import { NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

function fail(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  const client = await getOwnerClient(request);

  if (!client) {
    return fail("Owner authorization required.", 401);
  }

  try {
    const raw = await request.text();

    if (Buffer.byteLength(raw, "utf8") > 8192) {
      return fail("Request too large.", 413);
    }

    const body = JSON.parse(raw);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return fail("Invalid request.", 400);
    }

    const customerId = body.customerId;
    const note = body.note;

    if (
      typeof customerId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(customerId) ||
      typeof note !== "string" ||
      note.trim().length < 1 ||
      note.length > 5000
    ) {
      return fail("Invalid customer note.", 400);
    }

    const { data, error } = await client.rpc(
      "wat_owner_add_customer_note",
      {
        p_customer_id: customerId,
        p_note: note.trim()
      }
    );

    if (error) {
      console.error(
        "CUSTOMER_NOTE_RPC_ERROR",
        error.code
      );

      return fail("Unable to save customer note.", 500);
    }

    const result = Array.isArray(data)
      ? data[0]
      : null;

    if (!result?.note_id || !result?.activity_id) {
      return fail("Customer note verification failed.", 500);
    }

    return NextResponse.json(
      {
        success: true,
        note_id: result.note_id,
        activity_id: result.activity_id
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" }
      }
    );

  } catch (error) {
    if (error instanceof SyntaxError) {
      return fail("Invalid JSON.", 400);
    }

    return fail("Invalid customer note request.", 400);
  }
}
