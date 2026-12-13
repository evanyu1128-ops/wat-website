import fs from "node:fs";
import path from "node:path";

const ROOT = "app/api";

const results = [];

function scan(directory) {
  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true
  })) {
    const full = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      scan(full);
      continue;
    }

    if (entry.name !== "route.ts") continue;

    const source = fs.readFileSync(full, "utf8");

    const methods = [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE"
    ].filter(method =>
      new RegExp(
        `export\\s+(?:async\\s+)?function\\s+${method}\\b`
      ).test(source)
    );

    const mutating = methods.some(method =>
      ["POST", "PUT", "PATCH", "DELETE"].includes(method)
    );

    const ownerAuth =
      source.includes("getOwnerClient(");

    const userAuth =
      source.includes("auth.getUser(");

    const bearerAuth =
      source.includes("Authorization") ||
      source.includes("authorization");

    const privileged =
      source.includes("SUPABASE_SECRET_KEY") ||
      source.includes("service_role");

    const databaseWrite =
      /\.(insert|update|upsert|delete)\s*\(/.test(source) ||
      /\.rpc\s*\(/.test(source);

    const publicEndpoint = [
      "test-drive-application",
      "public-analytics",
      "loan-applications",
      "trade-ins"
    ].some(name => full.includes(`/api/${name}/`));

    const retired =
      source.includes("status: 410");

    let classification = "REVIEW";

    if (retired) {
      classification = "RETIRED";
    } else if (ownerAuth) {
      classification = "OWNER_AUTH_PRESENT";
    } else if (publicEndpoint) {
      classification = "PUBLIC_ENDPOINT_REVIEW";
    } else if (mutating || databaseWrite) {
      classification = "MUTATION_AUTH_REVIEW";
    } else {
      classification = "READ_ENDPOINT_REVIEW";
    }

    results.push({
      file: full,
      methods,
      mutating,
      owner_auth_present: ownerAuth,
      user_auth_present: userAuth,
      bearer_auth_present: bearerAuth,
      privileged_client_present: privileged,
      database_write_detected: databaseWrite,
      classification
    });
  }
}

scan(ROOT);

results.sort((a, b) =>
  a.file.localeCompare(b.file)
);

const summary = {};

for (const row of results) {
  summary[row.classification] =
    (summary[row.classification] ?? 0) + 1;
}

console.log("===== API SECURITY CLASSIFICATION =====");

for (const row of results) {
  console.log(
    `${row.classification.padEnd(25)} ${row.file}`
  );
}

console.log("===== SUMMARY =====");

console.log(JSON.stringify(summary, null, 2));

const report = {
  generated_at: new Date().toISOString(),
  audit_type: "STATIC_SOURCE_REVIEW",
  read_only: true,
  database_mutations: 0,
  total_routes: results.length,
  summary,
  results
};

fs.writeFileSync(
  "wat-api-security-audit-latest.json",
  JSON.stringify(report, null, 2) + "\n"
);

console.log("TOTAL_ROUTES=" + results.length);
console.log(
  "MUTATION_AUTH_REVIEW=" +
  (summary.MUTATION_AUTH_REVIEW ?? 0)
);

console.log("REPORT=wat-api-security-audit-latest.json");
console.log("DATABASE_MUTATIONS=0");
console.log("AUDIT_COMPLETE=true");
