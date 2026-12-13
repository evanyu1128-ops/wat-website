import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync(
  "lib/analytics-alerts.ts",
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

const { classifySchedulerHealth } = module.exports;

const cases = [
  ["HEALTHY", true, "INFO", false],
  ["AWAITING_FIRST_RUN", true, "INFO", false],
  ["RUNNING", true, "INFO", false],
  ["FAILED", true, "CRITICAL", true],
  ["DISABLED", false, "CRITICAL", true],
  ["MISSED_OR_UNVERIFIED", true, "WARNING", true],
  ["UNKNOWN", true, "WARNING", true]
];

for (const [status, active, severity, attention] of cases) {
  const result = classifySchedulerHealth(status, active);

  assert.equal(result.severity, severity);
  assert.equal(result.attention_required, attention);

  console.log("PASS:", status);
}

console.log("ALL ANALYTICS ALERT TESTS PASSED");
