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

console.log("===== APPLICATION AUDIT ACCESS =====");

const { data, error, status } = await trusted
  .from("wat_application_audit")
  .select("id,application_type,application_id,event_key")
  .limit(0);

if (error) {
  throw new Error(
    `${error.code}: ${error.message}`
  );
}

console.log("PASS: Audit table accessible");
console.log("HTTP_STATUS=" + status);

console.log("===== MIGRATION SOURCE =====");

const sql = fs.readFileSync(
  "supabase/migrations/20261213_wat_atomic_application_audit.sql",
  "utf8"
);

assert.ok(sql.includes("ENABLE ROW LEVEL SECURITY"));
assert.ok(sql.includes("event_key TEXT NOT NULL UNIQUE"));
assert.ok(sql.includes("wat_application_audit_owner_select"));
assert.ok(sql.includes("wat_application_audit_owner_insert"));

console.log("PASS: RLS configuration present");
console.log("PASS: Unique event protection present");
console.log("PASS: Owner-only policies present");

console.log("===== FINAL =====");

console.log("APPLICATION_AUDIT_ACCESS=PASS");
console.log("DATABASE_MUTATIONS=0");
console.log("EXISTING_RECORDS_MODIFIED=0");
