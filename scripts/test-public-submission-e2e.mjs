import fs from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const { createClient } = require("@supabase/supabase-js");

const BASE = "http://localhost:3001";

const env = {};

for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

  if (match) {
    env[match[1]] =
      match[2].trim().replace(/^["']|["']$/g, "");
  }
}

if (
  !env.NEXT_PUBLIC_SUPABASE_URL ||
  !env.SUPABASE_SECRET_KEY
) {
  throw new Error("Supabase configuration missing");
}

const trusted = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SECRET_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

const runId = randomUUID().slice(0, 8);

const tests = [
  {
    route: "loan-applications",
    table: "loan_applications",
    payload: {
      customerName: `WAT SYNTHETIC LOAN ${runId}`,
      phone: "0190000000",
      vehicle: "STK001",
      monthlyIncome: 5000,
      employer: "WAT AUTOMATED TEST",
      preferredBank: "TEST BANK",
      financeType: "HIRE_PURCHASE"
    },
    expected: {
      customer_name: `WAT SYNTHETIC LOAN ${runId}`,
      vehicle: "STK001",
      phone: "0190000000"
    }
  },
  {
    route: "trade-ins",
    table: "trade_ins",
    payload: {
      customerName: `WAT SYNTHETIC TRADE ${runId}`,
      phone: "0190000000",
      make: "Toyota",
      model: "TEST VEHICLE",
      year: 2020,
      mileage: 50000
    },
    expected: {
      customer_name: `WAT SYNTHETIC TRADE ${runId}`,
      make: "Toyota",
      model: "TEST VEHICLE",
      phone: "0190000000"
    }
  }
];

const report = {
  run_id: runId,
  generated_at: new Date().toISOString(),
  synthetic_data: true,
  records_created: [],
  passed: 0,
  failed: 0
};

async function saveReport() {
  fs.writeFileSync(
    "wat-public-submission-e2e-latest.json",
    JSON.stringify(report, null, 2) + "\n"
  );
}

async function main() {
  console.log("===== VALID SYNTHETIC SUBMISSIONS =====");

  for (const test of tests) {
    console.log(`===== ${test.route} =====`);

    const response = await fetch(
      `${BASE}/api/${test.route}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(test.payload),
        signal: AbortSignal.timeout(20000)
      }
    );

    const body = await response.json();

    console.log("HTTP_STATUS=" + response.status);

    if (
      response.status !== 201 ||
      body.success !== true ||
      !body.application_id
    ) {
      report.failed++;

      console.log(
        "FAIL: Submission did not return HTTP 201 and an ID"
      );

      await saveReport();
      throw new Error(`${test.route} submission failed`);
    }

    const id = body.application_id;

    report.records_created.push({
      table: test.table,
      id,
      synthetic: true,
      verified: false
    });

    await saveReport();

    console.log("PASS: Submission accepted");

    const { data, error } = await trusted
      .from(test.table)
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      report.failed++;
      await saveReport();

      throw new Error(
        `${test.table}: Submitted record not found`
      );
    }

    for (const [field, expected] of Object.entries(
      test.expected
    )) {
      if (data[field] !== expected) {
        report.failed++;
        await saveReport();

        throw new Error(
          `${test.table}: ${field} mismatch`
        );
      }
    }

    const created = report.records_created.find(
      row => row.id === id
    );

    if (created) {
      created.verified = true;
    }

    report.passed++;

    console.log("PASS: Database record exists");
    console.log("PASS: Submitted values match");
  }

  await saveReport();

  console.log("===== FINAL SUMMARY =====");
  console.log("PASSED=" + report.passed);
  console.log("FAILED=" + report.failed);
  console.log("SYNTHETIC_RECORDS_CREATED=2");
  console.log("EXISTING_RECORDS_MODIFIED=0");
  console.log("AUTOMATIC_CLEANUP=false");
  console.log("PUBLIC_SUBMISSION_E2E=PASS");
}

main().catch(async error => {
  console.error("FAIL:", error.message);
  await saveReport();
  process.exitCode = 1;
});
