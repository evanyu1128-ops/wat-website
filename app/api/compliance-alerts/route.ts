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

    const [vehicleResult, insuranceResult, roadtaxResult] = await Promise.all([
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
        .select("stock_no,roadtax_expiry_date,renewal_status")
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

      const puspakomAlert = createAlert(
        vehicle,
        vehicle.puspakom_expiry
      );

      if (puspakomAlert) {
        puspakom.push(puspakomAlert);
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
