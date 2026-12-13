import fs from "node:fs";
import path from "node:path";

const BASE = (
  process.env.WAT_BASE_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

const results = [];

function record(category, name, expected, actual, passed) {
  results.push({
    category,
    name,
    expected,
    actual,
    passed
  });

  console.log(
    `${passed ? "PASS" : "FAIL"}: ` +
    `${category} | ${name} | ` +
    `expected=${expected} actual=${actual}`
  );
}

async function checkHttp(category, route, expected) {
  try {
    const response = await fetch(BASE + route, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });

    record(
      category,
      route,
      expected,
      response.status,
      response.status === expected
    );
  } catch (error) {
    record(
      category,
      route,
      expected,
      error instanceof Error ? error.message : "ERROR",
      false
    );
  }
}

function checkSource(name, filename, patterns) {
  if (!fs.existsSync(filename)) {
    record("SOURCE", name, "EXISTS", "MISSING", false);
    return;
  }

  const source = fs.readFileSync(filename, "utf8");

  const missing = patterns.filter(
    pattern => !source.includes(pattern)
  );

  record(
    "SOURCE",
    name,
    "ALL_PATTERNS_PRESENT",
    missing.length === 0
      ? "ALL_PATTERNS_PRESENT"
      : `MISSING:${missing.join(",")}`,
    missing.length === 0
  );
}

console.log("===== 1. PUBLIC WEBSITE =====");

const publicRoutes = [
  "/",
  "/vehicles",
  "/vehicles/STK001",
  "/vehicles/STK003",
  "/about",
  "/contact",
  "/test-drive"
];

for (const route of publicRoutes) {
  await checkHttp("PUBLIC", route, 200);
}

console.log("===== 2. ADMIN PAGES =====");

const adminRoutes = [
  "/admin",
  "/admin/login",
  "/admin/operations",
  "/admin/inventory",
  "/admin/customers",
  "/admin/leads",
  "/admin/compliance",
  "/admin/insurance",
  "/admin/roadtax",
  "/admin/puspakom",
  "/admin/puspakom-evidence",
  "/admin/evidence-security",
  "/admin/evidence-review",
  "/admin/private-documents",
  "/admin/test-drive-applications",
  "/admin/test-drives",
  "/admin/loan-applications",
  "/admin/trade-ins",
  "/admin/vehicle-gallery",
  "/admin/visitor-analytics",
  "/admin/analytics-tiers",
  "/admin/analytics-history",
  "/admin/analytics-export",
  "/admin/analytics-rotation",
  "/admin/analytics-reconciliation",
  "/admin/analytics-scheduler-health",
  "/admin/analytics-alerts",
  "/admin/reports",
  "/admin/kpi",
  "/admin/funnel",
  "/admin/activities"
];

for (const route of adminRoutes) {
  await checkHttp("ADMIN_PAGE", route, 200);
}

console.log("===== 3. OWNER API SECURITY =====");

const protectedApis = [
  "/api/owner-analytics",
  "/api/analytics-alerts",
  "/api/analytics-history",
  "/api/analytics-tiers?tier=RECENT",
  "/api/analytics-rotation",
  "/api/analytics-reconciliation",
  "/api/analytics-scheduler-health",
  "/api/owner-test-drive-applications"
];

for (const route of protectedApis) {
  await checkHttp("OWNER_API", route, 401);
}

console.log("===== 4. PUBLIC VEHICLE SECURITY =====");

for (const stock of ["STK001", "STK003"]) {
  await checkHttp(
    "PUBLIC_VEHICLE",
    `/api/public-vehicle?stock_no=${stock}`,
    200
  );
}

await checkHttp(
  "HIDDEN_VEHICLE",
  "/api/public-vehicle?stock_no=STK006",
  404
);

await checkHttp(
  "HIDDEN_GALLERY",
  "/api/public-vehicle-gallery?stock_no=STK006",
  404
);

console.log("===== 5. PUBLIC GALLERIES =====");

for (const stock of ["STK001", "STK003"]) {
  await checkHttp(
    "PUBLIC_GALLERY",
    `/api/public-vehicle-gallery?stock_no=${stock}`,
    200
  );
}

console.log("===== 6. SOURCE SECURITY =====");

checkSource(
  "Test-drive validation",
  "app/api/test-drive-application/route.ts",
  [
    "checkTestDriveRateLimit",
    "wat_public_vehicles",
    "identity",
    "consent"
  ]
);

checkSource(
  "Gallery visibility",
  "app/api/public-vehicle-gallery/route.ts",
  [
    "wat_public_vehicles",
    "is_visible",
    "HIDDEN"
  ]
);

checkSource(
  "Analytics owner protection",
  "app/api/owner-analytics/route.ts",
  [
    "getOwnerClient",
    "wat_public_analytics"
  ]
);

checkSource(
  "Rotation owner protection",
  "app/api/analytics-rotation/route.ts",
  [
    "getOwnerClient",
    "wat_run_analytics_rotation",
    "deletion_performed: false"
  ]
);

checkSource(
  "Shared owner navigation",
  "app/admin/layout.tsx",
  [
    "Suspense",
    "OwnerOperationsNavigation"
  ]
);

checkSource(
  "Public language persistence",
  "app/components/PublicLanguageProvider.tsx",
  [
    "public_lang",
    "localStorage",
    "changeLanguage"
  ]
);

console.log("===== 7. FINAL REPORT =====");

const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;

const summary = {
  generated_at: new Date().toISOString(),
  base_url: BASE,
  total: results.length,
  passed,
  failed,
  read_only: true,
  database_mutations: 0,
  results
};

const report = path.resolve(
  "wat-operational-audit-latest.json"
);

fs.writeFileSync(
  report,
  JSON.stringify(summary, null, 2) + "\n"
);

console.log("TOTAL_CHECKS=" + results.length);
console.log("PASSED=" + passed);
console.log("FAILED=" + failed);
console.log("REPORT=" + report);
console.log("DATABASE_MUTATIONS=0");

if (failed > 0) {
  console.log("WAT_OPERATIONAL_AUDIT=FAIL");
  process.exitCode = 1;
} else {
  console.log("WAT_OPERATIONAL_AUDIT=PASS");
}
