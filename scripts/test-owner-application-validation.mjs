import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync(
  "lib/owner-application-validation.ts",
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
  validId,
  optionalAmount,
  optionalText,
  optionalDate,
  LOAN_STATUSES,
  TRADE_STATUSES
} = module.exports;

assert.equal(
  validId("00000000-0000-4000-8000-000000000001"),
  true
);

assert.equal(validId("invalid"), false);

assert.equal(optionalAmount("45000"), 45000);
assert.equal(optionalAmount(""), null);
assert.equal(optionalAmount(null), null);

assert.throws(() => optionalAmount(-1));
assert.throws(() => optionalAmount("abc"));
assert.throws(() => optionalAmount(Infinity));

assert.equal(optionalText("  Test note  ", 100), "Test note");
assert.equal(optionalText("", 100), null);
assert.throws(() => optionalText("12345", 3));

assert.equal(optionalDate("2027-01-15"), "2027-01-15");
assert.equal(optionalDate(""), null);
assert.throws(() => optionalDate("2027-02-30"));
assert.throws(() => optionalDate("invalid"));

assert.ok(LOAN_STATUSES.includes("CUSTOMER_CONTACTED"));
assert.ok(TRADE_STATUSES.includes("INSPECTED"));

console.log("PASS: UUID validation");
console.log("PASS: Amount validation");
console.log("PASS: Text validation");
console.log("PASS: Date validation");
console.log("PASS: Loan statuses");
console.log("PASS: Trade-in statuses");
console.log("ALL APPLICATION VALIDATION TESTS PASSED");
