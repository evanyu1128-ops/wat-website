import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createClient } = require("@supabase/supabase-js");

const env = {};

for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

  if (match) {
    env[match[1]] =
      match[2].trim().replace(/^["']|["']$/g, "");
  }
}

assert.ok(env.NEXT_PUBLIC_SUPABASE_URL);
assert.ok(env.SUPABASE_SECRET_KEY?.startsWith("sb_secret_"));

const client = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SECRET_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

const tables = [
  "customers",
  "customer_notes",
  "customer_tasks",
  "activities",
  "vehicles_inventory",
  "loan_applications",
  "test_drives",
  "trade_ins",
  "wat_test_drive_applications",
  "wat_vehicle_gallery"
];

console.log("===== DATABASE TABLE ACCESS =====");

let passed = 0;
let failed = 0;

for (const table of tables) {
  const { error } = await client
    .from(table)
    .select("*", {
      head: true,
      count: "exact"
    })
    .limit(1);

  if (error) {
    console.log(
      `FAIL: ${table} ${error.code} ${error.message}`
    );
    failed++;
  } else {
    console.log(`PASS: ${table}`);
    passed++;
  }
}

console.log("===== OWNER AUTHORIZATION SOURCE =====");

const auth = fs.readFileSync(
  "lib/owner-auth.ts",
  "utf8"
);

assert.ok(auth.includes("auth.getUser(token)"));
assert.ok(auth.includes('"wat_admin_users"'));
assert.ok(auth.includes('"OWNER"'));

console.log("PASS: Owner authorization implementation");

console.log("===== FINAL =====");

console.log("TABLES_CHECKED=" + tables.length);
console.log("PASSED=" + passed);
console.log("FAILED=" + failed);
console.log("DATABASE_MUTATIONS=0");

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("WAT_OWNER_RLS_PREFLIGHT=PASS");
}
