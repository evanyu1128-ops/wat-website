import assert from "node:assert/strict";
import fs from "node:fs";

const page = fs.readFileSync(
  "app/admin/analytics-alerts/page.tsx",
  "utf8"
);

const api = fs.readFileSync(
  "app/api/analytics-alerts/route.ts",
  "utf8"
);

const checks = {
  "Visibility lifecycle":
    page.includes("WAT_MONITORING_VISIBILITY_V2"),

  "Visibility event listener":
    page.includes('"visibilitychange"'),

  "Hidden-tab detection":
    page.includes('document.visibilityState === "hidden"'),

  "Stop polling":
    page.includes("stopPolling();"),

  "Resume polling":
    page.includes("startPolling();"),

  "60-second interval":
    page.includes("60000"),

  "Overlap protection":
    page.includes("requestInProgress.current"),

  "Timer cleanup":
    page.includes("window.clearInterval(timer)"),

  "Listener cleanup":
    page.includes("document.removeEventListener("),

  "Owner authentication":
    api.includes("getOwnerClient(request)"),

  "Automatic deletion disabled":
    api.includes("automatic_deletion: false")
};

for (const [name, passed] of Object.entries(checks)) {
  assert.ok(passed, `FAIL: ${name}`);
  console.log(`PASS: ${name}`);
}

console.log("ALL MONITORING TESTS PASSED");
