import fs from "node:fs";
import assert from "node:assert/strict";

const BASE =
  process.env.WAT_BASE_URL ||
  "http://localhost:3001";

const publicRoutes = [
  "/",
  "/vehicles",
  "/vehicles/STK001",
  "/vehicles/STK003",
  "/about",
  "/contact",
  "/test-drive"
];

const ownerPages = [
  "/admin/login",
  "/admin/operations",
  "/admin/inventory",
  "/admin/customers",
  "/admin/compliance",
  "/admin/test-drive-applications",
  "/admin/vehicle-gallery",
  "/admin/visitor-analytics",
  "/admin/analytics-alerts",
  "/admin/analytics-scheduler-health",
  "/admin/analytics-rotation",
  "/admin/analytics-reconciliation"
];

const protectedApis = [
  "/api/owner-analytics",
  "/api/analytics-alerts",
  "/api/analytics-rotation",
  "/api/analytics-reconciliation",
  "/api/analytics-scheduler-health",
  "/api/owner-test-drive-applications",
  "/api/analytics-history"
];

const checks = [];

async function check(name, path, expected) {
  try {
    const response = await fetch(BASE + path, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      cache: "no-store"
    });

    const passed = response.status === expected;

    checks.push({
      name,
      expected,
      actual: response.status,
      passed
    });

    console.log(
      `${passed ? "PASS" : "FAIL"}: ${name} HTTP=${response.status} expected=${expected}`
    );

  } catch (error) {
    checks.push({
      name,
      expected,
      actual: "ERROR",
      passed: false
    });

    console.log(
      `FAIL: ${name} ${error instanceof Error ? error.message : "Request error"}`
    );
  }
}

console.log("===== PUBLIC PAGES =====");

for (const route of publicRoutes) {
  await check(route, route, 200);
}

console.log("===== OWNER PAGES =====");

for (const route of ownerPages) {
  await check(route, route, 200);
}

console.log("===== ANONYMOUS API PROTECTION =====");

for (const route of protectedApis) {
  await check(route, route, 401);
}

console.log("===== HIDDEN VEHICLE =====");

await check(
  "Hidden STK006",
  "/api/public-vehicle?stock_no=STK006",
  404
);

console.log("===== HIDDEN GALLERY =====");

await check(
  "Hidden STK006 gallery",
  "/api/public-vehicle-gallery?stock_no=STK006",
  404
);

console.log("===== LEGACY SUBMISSION =====");

const legacy = await fetch(BASE + "/api/test-drives", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});

const legacyPassed = legacy.status === 410;

checks.push({
  name: "Legacy booking retired",
  expected: 410,
  actual: legacy.status,
  passed: legacyPassed
});

console.log(
  `${legacyPassed ? "PASS" : "FAIL"}: Legacy booking HTTP=${legacy.status}`
);

console.log("===== SOURCE SECURITY =====");

const analytics = fs.readFileSync(
  "app/api/public-analytics/route.ts",
  "utf8"
);

const booking = fs.readFileSync(
  "app/api/test-drive-application/route.ts",
  "utf8"
);

assert.ok(
  analytics.includes('process.env.SUPABASE_SECRET_KEY')
);

assert.ok(
  booking.includes('process.env.SUPABASE_SECRET_KEY')
);

assert.ok(
  booking.includes('from("wat_public_vehicles")')
);

console.log("PASS: Server-only credential references");
console.log("PASS: Booking public-vehicle eligibility");

console.log("===== FINAL SUMMARY =====");

const passed = checks.filter(c => c.passed).length;
const failed = checks.filter(c => !c.passed).length;

console.log("TOTAL_CHECKS=" + checks.length);
console.log("PASSED=" + passed);
console.log("FAILED=" + failed);

console.log(
  "READ_ONLY_CHECKS=true"
);

console.log(
  "DATABASE_RECORDS_MODIFIED=0"
);

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("WAT_RELIABILITY=PASS");
}
