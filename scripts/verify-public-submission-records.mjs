import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createClient } = require("@supabase/supabase-js");

const reportFile = "wat-public-submission-e2e-latest.json";

if (!fs.existsSync(reportFile)) {
  throw new Error("Synthetic test report missing");
}

const report = JSON.parse(
  fs.readFileSync(reportFile, "utf8")
);

if (
  report.synthetic_data !== true ||
  report.records_created?.length !== 2 ||
  !report.records_created.every(row => row.verified)
) {
  throw new Error("Synthetic report verification failed");
}

const env = {};

for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

  if (match) {
    env[match[1]] =
      match[2].trim().replace(/^["']|["']$/g, "");
  }
}

if (
  !env.NEXT_PUBLIC_SUPABASE_URL ||
  !env.SUPABASE_SECRET_KEY?.startsWith("sb_secret_")
) {
  throw new Error("Trusted Supabase configuration missing");
}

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

const allowedTables = new Set([
  "loan_applications",
  "trade_ins"
]);

const results = [];

for (const record of report.records_created) {
  if (
    !allowedTables.has(record.table) ||
    !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(record.id)
  ) {
    throw new Error("Unexpected synthetic record reference");
  }

  const { data, error } = await trusted
    .from(record.table)
    .select("id,customer_name,phone")
    .eq("id", record.id)
    .maybeSingle();

  if (error) {
    throw new Error(
      `${record.table}: ${error.code} ${error.message}`
    );
  }

  const expectedPrefix =
    record.table === "loan_applications"
      ? "WAT SYNTHETIC LOAN "
      : "WAT SYNTHETIC TRADE ";

  const passed =
    data?.id === record.id &&
    data.customer_name === expectedPrefix + report.run_id &&
    data.phone === "0190000000";

  results.push({
    table: record.table,
    id: record.id,
    found: Boolean(data),
    synthetic_identity_verified: passed,
    eligible_for_manual_cleanup: passed
  });

  console.log(
    `${passed ? "PASS" : "FAIL"}: ${record.table}`
  );

  if (!passed) {
    throw new Error(
      `Synthetic record mismatch: ${record.table}`
    );
  }
}

const cleanupPreview = {
  generated_at: new Date().toISOString(),
  run_id: report.run_id,
  read_only: true,
  automatic_cleanup: false,
  records_deleted: 0,
  records: results
};

fs.writeFileSync(
  "wat-synthetic-cleanup-preview-latest.json",
  JSON.stringify(cleanupPreview, null, 2) + "\n"
);

console.log("===== SUMMARY =====");
console.log("RECORDS_VERIFIED=" + results.length);
console.log("RECORDS_DELETED=0");
console.log("EXISTING_RECORDS_MODIFIED=0");
console.log("CLEANUP_PREVIEW=PASS");
