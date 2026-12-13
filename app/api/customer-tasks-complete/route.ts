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
    const id = String(body.id ?? "");

    if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid task ID." },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from("customer_tasks")
      .update({ status: "COMPLETED" })
      .eq("id", id)
      .select("id,status")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { success: false, error: "Unable to complete task." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Task not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      task: data
    });

  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
