import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createClient } = require("@supabase/supabase-js");

const env = {};

for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

  if (match) {
    env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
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

async function main() {
  console.log("===== RETENTION PREVIEW =====");

  const { data: preview, error: previewError } =
    await client.rpc("wat_analytics_cleanup_preview");

  if (previewError) {
    throw new Error(
      `${previewError.code}: ${previewError.message}`
    );
  }

  for (const row of preview ?? []) {
    console.log(
      `${row.retention_tier}: ${row.records_count} records`
    );

    assert.equal(row.cleanup_allowed, false);
  }

  console.log("PASS: Cleanup disabled");

  console.log("===== MONTHLY RECONCILIATION =====");

  const { data: months, error: reconciliationError } =
    await client.rpc("wat_analytics_monthly_reconciliation");

  if (reconciliationError) {
    throw new Error(
      `${reconciliationError.code}: ${reconciliationError.message}`
    );
  }

  const mismatches = (months ?? []).filter(
    row => row.integrity_status !== "MATCH"
  );

  console.log("Months checked:", months?.length ?? 0);
  console.log("Mismatches:", mismatches.length);

  assert.equal(mismatches.length, 0);

  console.log("PASS: No reconciliation mismatches");

  if ((months?.length ?? 0) === 0) {
    console.log(
      "NOTE: No historical months eligible for reconciliation."
    );
  }

  console.log("===== ROTATION AUDIT =====");

  const { data: audits, error: auditError } =
    await client
      .from("wat_analytics_rotation_audit")
      .select(
        "id,cutoff_month,source_events,summary_events,status"
      )
      .eq("status", "VERIFIED")
      .order("cutoff_month", { ascending: false })
      .limit(100);

  if (auditError) {
    throw new Error(
      `${auditError.code}: ${auditError.message}`
    );
  }

  for (const row of audits ?? []) {
    assert.equal(
      Number(row.source_events),
      Number(row.summary_events)
    );
  }

  console.log("Verified audit records:", audits?.length ?? 0);
  console.log("PASS: Recorded audit totals match");

  console.log("===== FINAL =====");
  console.log("CLEANUP_EXECUTED=false");
  console.log("SOURCE_RECORDS_DELETED=0");
  console.log("PREVIEW_COMPLETE=true");
}

main().catch(error => {
  console.error("FAIL:", error.message);
  process.exitCode = 1;
});
