import fs from "node:fs";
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

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const secret = env.SUPABASE_SECRET_KEY;

if (!url || !secret) {
  throw new Error("Supabase configuration missing");
}

const client = createClient(url, secret, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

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

let passed = 0;
let failed = 0;

console.log("===== SUPABASE DATABASE ACCESS =====");

for (const table of tables) {
  try {
    const { data, error, status, statusText } =
      await client
        .from(table)
        .select("*")
        .limit(0);

    if (error) {
      failed++;

      console.log(`FAIL: ${table}`);
      console.log("HTTP_STATUS:", status);
      console.log("STATUS_TEXT:", statusText);
      console.log("ERROR_CODE:", error.code ?? "NONE");
      console.log("ERROR_MESSAGE:", error.message ?? "NONE");
      console.log("ERROR_DETAILS:", error.details ?? "NONE");
      console.log("ERROR_HINT:", error.hint ?? "NONE");

      continue;
    }

    passed++;
    console.log(`PASS: ${table} HTTP=${status}`);

  } catch (error) {
    failed++;

    console.log(`FAIL: ${table}`);
    console.log(
      "EXCEPTION:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

console.log("===== FINAL =====");

console.log("TABLES_CHECKED=" + tables.length);
console.log("PASSED=" + passed);
console.log("FAILED=" + failed);
console.log("DATABASE_MUTATIONS=0");

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("DATABASE_ACCESS=PASS");
}
