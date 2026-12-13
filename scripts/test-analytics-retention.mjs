import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync(
  "lib/analytics-retention.ts",
  "utf8"
);

const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022
  }
}).outputText;

const module = { exports: {} };

new Function(
  "module",
  "exports",
  compiled
)(module, module.exports);

const {
  ANALYTICS_RETENTION,
  analyticsRetentionTier
} = module.exports;

const now = new Date("2026-12-13T00:00:00Z");

assert.equal(
  analyticsRetentionTier(
    new Date("2026-12-01T00:00:00Z"),
    now
  ),
  "ACTIVE"
);

assert.equal(
  analyticsRetentionTier(
    new Date("2026-03-01T00:00:00Z"),
    now
  ),
  "ARCHIVE"
);

assert.equal(
  analyticsRetentionTier(
    new Date("2024-01-01T00:00:00Z"),
    now
  ),
  "HISTORY"
);

assert.equal(
  analyticsRetentionTier(
    new Date("2019-01-01T00:00:00Z"),
    now
  ),
  "EXPIRED"
);

assert.equal(
  ANALYTICS_RETENTION.automaticDeletionEnabled,
  false
);

console.log("PASS: Six-month active retention");
console.log("PASS: Six-month archive retention");
console.log("PASS: Six-year historical reporting");
console.log("PASS: Expired-data classification");
console.log("PASS: Automatic deletion disabled");
console.log("ALL RETENTION TESTS PASSED");
