#!/usr/bin/env node
// Fails (exit 1) when the state-templated SEO copy could produce duplicate titles or descriptions.
//
// The will-requirements and estate-planning pages build their <title> and meta description from the
// state name (data/states/all_states.json). The editorial overrides in src/lib/stateDeepDives.ts
// replace the templated description for some states. This guard checks the source data, not the
// rendered HTML:
//   1. every state name and abbreviation in all_states.json is unique (a duplicate name would
//      duplicate every templated title for that state);
//   2. every editorial seoDescription override is unique and names a known state (so an override
//      cannot be copied onto another state's page and duplicate its description).
//
// Source of truth for titles and descriptions: the templates in
// src/app/will-requirements/[slug]/page.tsx and src/app/estate-planning/[slug]/page.tsx.
//
// Usage: node scripts/check-state-seo-titles.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const STATES = path.join(ROOT, "data/states/all_states.json");
const DEEP = path.join(ROOT, "src/lib/stateDeepDives.ts");

const problems = [];

const raw = JSON.parse(fs.readFileSync(STATES, "utf8"));
const states = Array.isArray(raw) ? raw : raw.states || Object.values(raw);
const names = new Map();
const abbrs = new Map();
for (const s of states) {
  const name = String(s.state || "").trim();
  const abbr = String(s.abbreviation || "").trim();
  if (!name) problems.push("a state row has no name");
  if (names.has(name)) problems.push(`state name "${name}" appears twice`);
  else names.set(name, true);
  if (abbrs.has(abbr)) problems.push(`state abbreviation "${abbr}" appears twice`);
  else abbrs.set(abbr, true);
}

const deepSrc = fs.readFileSync(DEEP, "utf8");
const re = /seoDescription:\s*\n?\s*"((?:[^"\\]|\\.)*)"/g;
const overrides = [];
let m;
while ((m = re.exec(deepSrc))) overrides.push(m[1]);

const seen = new Map();
for (const text of overrides) {
  if (seen.has(text)) problems.push(`seoDescription override duplicated: "${text.slice(0, 60)}..."`);
  else seen.set(text, true);
  const names_ = [...names.keys()].filter((n) => text.includes(n));
  if (names_.length === 0) problems.push(`seoDescription names no known state: "${text.slice(0, 60)}..."`);
}

if (problems.length) {
  console.error(`check-state-seo-titles: FAIL — ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(
  `check-state-seo-titles: OK — ${names.size} states with unique names, ${overrides.length} editorial descriptions unique and state-named`
);
