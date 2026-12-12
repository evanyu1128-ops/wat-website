import { connection, NextResponse } from "next/server";
import { getOwnerClient } from "../../../lib/owner-auth";

type Vehicle = {
  id: string;
  stock_no: string;
  make: string;
  model: string;
  insurance_expiry: string | null;
  roadtax_expiry: string | null;
  puspakom_expiry: string | null;
  warranty_expiry: string | null;
};

type Insurance = {
  stock_no: string;
  provider: string | null;
  policy_number: string | null;
  policy_expiry_date: string | null;
};

type Alert = {
  id: string;
  stock_no: string;
  make: string;
  model: string;
  expiry_date: string;
  days_remaining: number;
  alert_status: "EXPIRED" | "EXPIRING";
  source?: string;
  provider?: string | null;
  reminder_window?: number;
};

function daysRemaining(value: string | null): number | null {
  if (!value) return null;

  const expiry = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(expiry.getTime())) return null;

  const today = new Date();

  const todayUTC = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );

  return Math.round(
    (expiry.getTime() - todayUTC) / 86400000
  );
}

function createAlert(
  vehicle: Vehicle,
  expiry: string | null,
  source?: string,
  provider?: string | null,
  alertWindow = 30
): Alert | null {
  const days = daysRemaining(expiry);

  if (days === null || days > alertWindow || !expiry) {
    return null;
  }

  return {
    id: vehicle.id,
    stock_no: vehicle.stock_no,
    make: vehicle.make,
    model: vehicle.model,
    expiry_date: expiry,
    days_remaining: days,
    alert_status: days < 0 ? "EXPIRED" : "EXPIRING",
    source,
    provider,
    reminder_window: days <= 30 ? 30 : days <= 60 ? 60 : 90
  };
}

function sortAlerts(alerts: Alert[]): Alert[] {
  return alerts.sort(
    (a, b) => a.days_remaining - b.days_remaining
  );
}

export async function GET(request: Request) {
  await connection();

  try {
    const client = await getOwnerClient(request);

    if (!client) {
      return NextResponse.json(
        {
          success: false,
          error: "Owner authorization required."
        },
        { status: 401 }
      );
    }

    const [vehicleResult, insuranceResult, roadtaxResult, puspakomResult] = await Promise.all([
      client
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
        `),

      client
        .from("wat_vehicle_insurance")
        .select(`
          stock_no,
          provider,
          policy_number,
          policy_expiry_date
        `),

      client
        .from("wat_vehicle_roadtax")
        .select("stock_no,roadtax_expiry_date,renewal_status"),

      client
        .from("wat_puspakom_inspections")
        .select(`
          id,
          stock_no,
          inspection_type,
          inspection_result,
          inspection_date,
          expiry_date,
          inspection_reference,
          created_at
        `)
        .order("created_at", { ascending: false })
    ]);

    if (vehicleResult.error) {
      console.error(
        "COMPLIANCE_VEHICLE_ERROR",
        vehicleResult.error
      );

      return NextResponse.json(
        {
          success: false,
          error: "Unable to load vehicle compliance."
        },
        { status: 500 }
      );
    }

    if (insuranceResult.error) {
      console.error(
        "COMPLIANCE_INSURANCE_ERROR",
        insuranceResult.error
      );

      return NextResponse.json(
        {
          success: false,
          error: "Unable to load insurance compliance."
        },
        { status: 500 }
      );
    }


    if (roadtaxResult.error) {
      console.error("COMPLIANCE_ROADTAX_ERROR", roadtaxResult.error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to load road tax compliance."
        },
        { status: 500 }
      );
    }

    const roadtaxMap = new Map<
      string,
      {
        roadtax_expiry_date: string | null;
        renewal_status: string | null;
      }
    >();

    for (const record of roadtaxResult.data ?? []) {
      roadtaxMap.set(record.stock_no, {
        roadtax_expiry_date: record.roadtax_expiry_date,
        renewal_status: record.renewal_status
      });
    }


    if (puspakomResult.error) {
      console.error("COMPLIANCE_PUSPAKOM_ERROR", puspakomResult.error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to load PUSPAKOM inspections."
        },
        { status: 500 }
      );
    }

    type Inspection = NonNullable<typeof puspakomResult.data>[number];

    const latestPuspakom = new Map<string, Inspection>();

    // Query is ordered newest first.
    // Only the latest record for each vehicle is authoritative.
    for (const record of puspakomResult.data ?? []) {
      if (!latestPuspakom.has(record.stock_no)) {
        latestPuspakom.set(record.stock_no, record);
      }
    }

    const vehicles = (vehicleResult.data ?? []) as Vehicle[];

    const insuranceRecords =
      (insuranceResult.data ?? []) as Insurance[];

    const insuranceMap = new Map<string, Insurance>();

    for (const record of insuranceRecords) {
      insuranceMap.set(record.stock_no, record);
    }

    const insurance: Alert[] = [];
    const roadtax: Alert[] = [];
    const puspakom: Alert[] = [];
    const warranty: Alert[] = [];

    const puspakomAttention: {
      stock_no: string;
      make: string;
      model: string;
      inspection_type: string;
      inspection_result: string;
      inspection_date: string | null;
      inspection_reference: string | null;
    }[] = [];

    for (const vehicle of vehicles) {
      const policy = insuranceMap.get(vehicle.stock_no);

      // Dedicated insurance record is authoritative.
      // Legacy expiry is used only when no dedicated record exists.
      const insuranceExpiry = policy
        ? policy.policy_expiry_date
        : vehicle.insurance_expiry;

      const insuranceAlert = createAlert(
        vehicle,
        insuranceExpiry,
        policy ? "INSURANCE_MODULE" : "LEGACY_INVENTORY",
        policy?.provider
      );

      if (insuranceAlert) {
        insurance.push(insuranceAlert);
      }

      const dedicatedRoadtax = roadtaxMap.get(vehicle.stock_no);

      const roadtaxExpiry = dedicatedRoadtax
        ? dedicatedRoadtax.roadtax_expiry_date
        : vehicle.roadtax_expiry;

      const roadtaxAlert = createAlert(
        vehicle,
        roadtaxExpiry,
        dedicatedRoadtax ? "ROADTAX_MODULE" : "LEGACY_INVENTORY",
        undefined,
        90
      );

      if (roadtaxAlert) {
        roadtax.push(roadtaxAlert);
      }

      const latestInspection = latestPuspakom.get(vehicle.stock_no);

      if (latestInspection) {
        if (latestInspection.inspection_result === "PASS") {
          const puspakomAlert = createAlert(
            vehicle,
            latestInspection.expiry_date,
            "PUSPAKOM_MODULE"
          );

          if (puspakomAlert) {
            puspakom.push(puspakomAlert);
          }
        } else {
          // A failed, pending or cancelled inspection must not
          // fall back to an older legacy PASS/expiry.
          puspakomAttention.push({
            stock_no: vehicle.stock_no,
            make: vehicle.make,
            model: vehicle.model,
            inspection_type: latestInspection.inspection_type,
            inspection_result: latestInspection.inspection_result,
            inspection_date: latestInspection.inspection_date,
            inspection_reference: latestInspection.inspection_reference
          });
        }
      } else {
        const legacyAlert = createAlert(
          vehicle,
          vehicle.puspakom_expiry,
          "LEGACY_INVENTORY"
        );

        if (legacyAlert) {
          puspakom.push(legacyAlert);
        }
      }

      const warrantyAlert = createAlert(
        vehicle,
        vehicle.warranty_expiry
      );

      if (warrantyAlert) {
        warranty.push(warrantyAlert);
      }
    }

    return NextResponse.json(
      {
        success: true,
        insurance: sortAlerts(insurance),
        roadtax: sortAlerts(roadtax),
        puspakom: sortAlerts(puspakom),
        puspakom_attention: puspakomAttention,
        warranty: sortAlerts(warranty)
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
      {
        success: false,
        error: "Unable to load compliance alerts."
      },
      { status: 500 }
    );
  }
}
