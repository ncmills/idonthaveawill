#!/usr/bin/env node
/**
 * check-law-run-age.mjs — weekly watchdog (LAWWATCH1): has the monthly will-law source check run in the last 35 days?
 *   node scripts/check-law-run-age.mjs <runs.json> [--today YYYY-MM-DD] [--max-days 35]
 * runs.json comes from: gh run list --workflow legal-data-research-due.yml --limit 20 --json createdAt
 * Exit 1 when the newest run is older than the limit, or there is none. The failure is the alert (GitHub e-mails it).
 * Reads only; it changes nothing.
 */
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const arg = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const max = Number(arg("--max-days", 35));
const today = arg("--today", new Date().toISOString().slice(0, 10));
const runs = JSON.parse(readFileSync(args[0], "utf8"));

if (!runs.length) {
  console.log("law check watchdog: no run of legal-data-research-due is on record; the monthly check has never run");
  process.exit(1);
}
const lastDay = runs.map((r) => r.createdAt.slice(0, 10)).sort().pop();
const days = Math.round((Date.parse(today) - Date.parse(lastDay)) / 86400000);
if (days > max) {
  console.log(`law check watchdog: the monthly check has not run for ${days} days (last run ${lastDay}); the limit is ${max}. Run legal-data-research-due by hand.`);
  process.exit(1);
}
console.log(`law check watchdog: last run ${lastDay}, ${days} days ago; within ${max}`);
