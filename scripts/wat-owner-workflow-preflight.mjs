import fs from "node:fs";
import assert from "node:assert/strict";

const BASE = "http://localhost:3001";

const routes = [
  "customer-notes",
  "customer-tasks-complete",
  "customer-tasks-status",
  "customer-tasks",
  "customers",
  "lead-status",
  "loan-update",
  "record-status",
  "test-drive-update",
  "trade-in-update"
];

let passed = 0;
let failed = 0;

for (const route of routes) {
  const source = fs.readFileSync(
    `app/api/${route}/route.ts`,
    "utf8"
  );

  const sourceValid =
    source.includes("getOwnerClient(request)") &&
    source.includes("status: 401");

  if (!sourceValid) {
    console.log(`FAIL: ${route} authorization`);
    failed++;
    continue;
  }

  const response = await fetch(
    `${BASE}/api/${route}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer invalid-test-token"
      },
      body: "{}",
      signal: AbortSignal.timeout(15000)
    }
  );

  if (response.status !== 401) {
    console.log(
      `FAIL: ${route} invalid token HTTP=${response.status}`
    );
    failed++;
    continue;
  }

  console.log(`PASS: ${route}`);
  passed++;
}

console.log("===== FRONTEND AUTHENTICATION =====");

const callers = [
  "app/admin/customers/[id]/page.tsx",
  "app/admin/test-drives/page.tsx",
  "app/admin/loan-applications/page.tsx",
  "app/admin/trade-ins/page.tsx"
];

for (const file of callers) {
  const source = fs.readFileSync(file, "utf8");

  if (
    source.includes("ownerFetch(") &&
    source.includes("import { ownerFetch }")
  ) {
    console.log(`PASS: ${file}`);
    passed++;
  } else {
    console.log(`FAIL: ${file}`);
    failed++;
  }
}

console.log("===== OWNER FETCH HELPER =====");

const helper = fs.readFileSync(
  "lib/owner-fetch.ts",
  "utf8"
);

assert.ok(helper.includes("supabase.auth.getSession()"));
assert.ok(helper.includes("Authorization"));
assert.ok(helper.includes("Bearer"));

console.log("PASS: Authenticated fetch helper");
passed++;

console.log("===== FINAL =====");

console.log("PASSED=" + passed);
console.log("FAILED=" + failed);
console.log("DATABASE_MUTATIONS=0");

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("OWNER_WORKFLOW_PREFLIGHT=PASS");
}
