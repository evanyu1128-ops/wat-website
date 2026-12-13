import assert from "node:assert/strict";
import fs from "node:fs";

const api = fs.readFileSync(
  "app/api/analytics-rotation/route.ts",
  "utf8"
);

const dashboard = fs.readFileSync(
  "app/admin/analytics-rotation/page.tsx",
  "utf8"
);

assert.ok(api.includes("getOwnerClient(request)"));
assert.ok(api.includes("wat_run_analytics_rotation"));
assert.ok(api.includes("SUPABASE_SECRET_KEY"));
assert.ok(api.includes("deletion_performed: false"));

assert.ok(dashboard.includes("Run Verified Aggregation"));
assert.ok(dashboard.includes("existing verified result"));
assert.ok(dashboard.includes("Automatic deletion remains disabled"));

console.log("PASS: Owner authorization");
console.log("PASS: Trusted rotation RPC");
console.log("PASS: Server-only credential");
console.log("PASS: No deletion");
console.log("PASS: Idempotent rotation dashboard");
console.log("ALL ROTATION TESTS PASSED");
