import assert from "node:assert/strict";
import fs from "node:fs";

const sql = fs.readFileSync(
  "supabase/migrations/20261213_wat_atomic_application_audit.sql",
  "utf8"
);

const checks = {
  "Transactional migration":
    sql.includes("BEGIN;") &&
    sql.includes("COMMIT;"),

  "Audit table":
    sql.includes("wat_application_audit"),

  "Application type constraint":
    sql.includes("'LOAN', 'TRADE_IN'"),

  "Unique event protection":
    sql.includes("event_key TEXT NOT NULL UNIQUE"),

  "Owner actor tracking":
    sql.includes("actor_id UUID NOT NULL"),

  "RLS enabled":
    sql.includes("ENABLE ROW LEVEL SECURITY"),

  "Anonymous access revoked":
    sql.includes("FROM PUBLIC, anon"),

  "Owner-only access":
    sql.includes("a.role = 'OWNER'"),

  "Active owner required":
    sql.includes("a.active = true"),

  "No existing application updates":
    !sql.includes("UPDATE public.loan_applications") &&
    !sql.includes("UPDATE public.trade_ins"),

  "No business record deletion":
    !sql.includes("DELETE FROM")
};

for (const [name, passed] of Object.entries(checks)) {
  assert.ok(passed, `FAIL: ${name}`);
  console.log(`PASS: ${name}`);
}

console.log("ATOMIC_APPLICATION_MIGRATION=VALIDATED");
console.log("DATABASE_CHANGES_APPLIED=0");
