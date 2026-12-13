import assert from "node:assert/strict";

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

const rows = [
  ["Johor", "Batu Pahat", 12],
  ["Selangor", 'Shah "Alam"', 5],
  ["Kuala Lumpur", "Kuala Lumpur", 3]
];

const csv = [
  ["State", "City", "Events"].map(csvEscape).join(","),
  ...rows.map(row => row.map(csvEscape).join(","))
].join("\r\n");

assert.ok(csv.includes('"Johor","Batu Pahat","12"'));
assert.ok(csv.includes('"Shah ""Alam"""'));
assert.equal(csv.split("\r\n").length, 4);

console.log("PASS: CSV escaping");
console.log("PASS: Malaysian location values");
console.log("PASS: Quoted city names");
console.log("PASS: CSV row count");
console.log("ALL ANALYTICS EXPORT TESTS PASSED");
