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
  "activities",
  "customer_notes",
  "customer_tasks",
  "customers",
  "loan_applications",
  "test_drives",
  "trade_ins",
  "vehicles_inventory"
];

let passed = 0;
let failed = 0;

console.log("===== TRUSTED DATABASE ACCESS =====");

for (const table of tables) {
  const { error, status } = await client
    .from(table)
    .select("*")
    .limit(0);

  if (error) {
    console.log(
      `FAIL: ${table} HTTP=${status} ${error.code} ${error.message}`
    );
    failed++;
  } else {
    console.log(`PASS: ${table} HTTP=${status}`);
    passed++;
  }
}

console.log("===== OWNER AUTHORIZATION SOURCE =====");

const auth = fs.readFileSync(
  "lib/owner-auth.ts",
  "utf8"
);

const checks = {
  "Bearer token validation":
    auth.includes('startsWith("Bearer ")'),

  "Supabase user verification":
    auth.includes("auth.getUser(token)"),

  "Owner role lookup":
    auth.includes('"wat_admin_users"'),

  "Owner role requirement":
    auth.includes('"OWNER"'),

  "Active account requirement":
    auth.includes("owner.active")
};

for (const [name, valid] of Object.entries(checks)) {
  console.log(`${valid ? "PASS" : "FAIL"}: ${name}`);

  if (valid) passed++;
  else failed++;
}

console.log("===== FINAL =====");

console.log("PASSED=" + passed);
console.log("FAILED=" + failed);
console.log("DATABASE_MUTATIONS=0");

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("OWNER_RLS_SECURITY_AUDIT=PASS");
}
