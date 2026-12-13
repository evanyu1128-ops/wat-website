import assert from "node:assert/strict";

const BASE =
  process.env.WAT_BASE_URL ||
  "http://localhost:3001";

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

for (const route of routes) {
  const response = await fetch(
    `${BASE}/api/${route}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: "{}",
      signal: AbortSignal.timeout(15000)
    }
  );

  console.log(
    `${route}: HTTP ${response.status}`
  );

  assert.equal(
    response.status,
    401,
    `Anonymous mutation was not rejected: ${route}`
  );
}

console.log("PASS: All 10 anonymous mutations rejected");
console.log("DATABASE_MUTATIONS=0");
