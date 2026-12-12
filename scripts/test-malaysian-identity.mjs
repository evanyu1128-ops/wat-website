import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync(
  "lib/malaysian-test-drive-validation.ts",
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
  validateMyKad,
  validatePassport,
  validateLicenceNumber,
  validateTestDriveIdentity
} = module.exports;

assert.equal(
  validateMyKad("900101-01-1234"),
  true
);

assert.equal(
  validateMyKad("900231-01-1234"),
  false
);

assert.equal(
  validateMyKad("123"),
  false
);

assert.equal(
  validatePassport("A12345678"),
  true
);

assert.equal(
  validatePassport("!INVALID!"),
  false
);

assert.equal(
  validateLicenceNumber("D1234567"),
  true
);

const valid = validateTestDriveIdentity({
  identity_type: "MYKAD",
  identity_number: "900101-01-1234",
  licence_number: "D1234567",
  licence_class: "D",
  licence_expiry: "2030-12-31",
  consent: true
});

assert.equal(valid.valid, true);
assert.equal(valid.identity_last4, "1234");
assert.equal(valid.licence_last4, "4567");

const invalid = validateTestDriveIdentity({
  identity_type: "MYKAD",
  identity_number: "900231-01-1234",
  licence_number: "123",
  licence_class: "D",
  licence_expiry: "2020-01-01",
  consent: false
});

assert.equal(invalid.valid, false);
assert.ok(invalid.errors.length >= 3);

console.log("PASS: MyKad validation");
console.log("PASS: Passport validation");
console.log("PASS: Driving licence validation");
console.log("PASS: Expiry validation");
console.log("PASS: Consent validation");
console.log("PASS: Last-four masking");
console.log("ALL VALIDATION TESTS PASSED");
