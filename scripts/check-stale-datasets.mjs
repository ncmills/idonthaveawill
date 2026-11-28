#!/usr/bin/env node
/**
 * check-stale-datasets.mjs — fail the build on a dataset row with no or too-old verification date.
 *
 * CLASS: reference data that was true when researched and silently ages. Every row needs a
 * valid date; older than CONFIG.maxAgeDays fails, older than CONFIG.warnAgeDays warns (listed).
 *
 * Class-generic: change CONFIG for another dataset. DATA_FILE / NOW env override (for tests).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, isAbsolute } from "node:path";
import { STATUTE_MAX_AGE_DAYS, STATUTE_RESEARCH_DUE_DAYS, ageDays, nowFromEnv } from "./legal-data-limits.mjs";

const CONFIG = {
  dataFile: process.env.DATA_FILE || "data/states/all_states.json",
  rowLabel: (r) => r.abbreviation || r.state,
  dateField: "last_researched",
  maxAgeDays: STATUTE_MAX_AGE_DAYS, // limits live in legal-data-limits.mjs only
  warnAgeDays: STATUTE_RESEARCH_DUE_DAYS,
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rows = JSON.parse(readFileSync(isAbsolute(CONFIG.dataFile) ? CONFIG.dataFile : join(root, CONFIG.dataFile), "utf8"));
const now = nowFromEnv();
const errors = [];
const stale = [];
for (const r of rows) {
  const label = CONFIG.rowLabel(r);
  const raw = r[CONFIG.dateField];
  const age = ageDays(raw, now);
  if (Number.isNaN(age)) { errors.push(`${label}: missing/invalid ${CONFIG.dateField}: ${raw}`); continue; }
  if (age > CONFIG.maxAgeDays) errors.push(`${label}: ${CONFIG.dateField} ${raw} is ${age} days old (max ${CONFIG.maxAgeDays})`);
  else if (age > CONFIG.warnAgeDays) stale.push(`${label}(${raw})`);
}
if (stale.length) console.warn(`check-stale-datasets: WARN ${stale.length} row(s) older than ${CONFIG.warnAgeDays} days: ${stale.join(",")}`);
if (errors.length) {
  console.error(`check-stale-datasets: FAIL (${errors.length})\n  ` + errors.join("\n  "));
  process.exit(1);
}
console.log(`check-stale-datasets: OK (${rows.length} rows, ${stale.length} past warn threshold)`);
