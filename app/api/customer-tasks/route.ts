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
    const task = String(body.task ?? "").trim();
    const dueDate = String(body.dueDate ?? "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(customerId) ||
      task.length < 1 ||
      task.length > 1000 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
      Number.isNaN(Date.parse(dueDate))
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid customer task." },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from("customer_tasks")
      .insert({
        customer_id: customerId,
        task,
        due_date: dueDate
      })
      .select("id,customer_id,status")
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: "Unable to create task." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, task: data },
      { status: 201 }
    );

  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
