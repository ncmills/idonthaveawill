#!/usr/bin/env node
/**
 * check-law-sources.mjs — monthly: has a page we rely on for will-signing law changed?
 *
 * Watches data/law-sources.json (the research refresh sheet) plus every statute link in the state data that
 * carries a `checked` date. It reports and holds for review; it never edits law data.
 *   unchanged / NEW / CHANGED / FAILED (not fetched) / CANNOT READ (section number not in the text) / BY HAND
 * Exit 1 when a page CHANGED or a script-checkable page could not be fetched.
 *   node scripts/check-law-sources.mjs [--update] [--sources f] [--states f] [--baseline f] [--mac f] [--today YYYY-MM-DD]
 * LAWWATCH1: pages in data/law-read-from-mac.json refuse or time out on GitHub's runners but answer the Mac.
 * On a runner (GITHUB_ACTIONS=true) they are listed as READ FROM THE MAC and not fetched, so they cannot fail the job.
 * In January, any address that names an earlier year is listed as YEAR-FIXED (a flag, never a failure).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const baselineFile = arg("--baseline", join(root, "data/law-sources-seen.json"));
const seen = existsSync(baselineFile) ? read(baselineFile) : {};
const sources = read(arg("--sources", join(root, "data/law-sources.json")));
const macFile = arg("--mac", join(root, "data/law-read-from-mac.json"));
const macOnly = new Set(existsSync(macFile) ? read(macFile) : []);
const onRunner = process.env.GITHUB_ACTIONS === "true";
const today = arg("--today", new Date().toISOString().slice(0, 10));
const yearNow = Number(today.slice(0, 4));

for (const st of read(arg("--states", join(root, "data/states/all_states.json")))) {
  for (const s of st.statute_sources ?? []) {
    // A by-hand entry with `covers` speaks for every published link under that address.
    if (!s.checked || sources.some((x) => x.covers && s.url.startsWith(x.covers))) continue;
    const num = s.citation.split(/ \((?=[A-Z])/)[0].match(/\d+[A-Za-z]?(?:[-.:]\d+[A-Za-z]?)*/g)?.pop();
    sources.push({ id: `${st.abbreviation} ${s.citation}`, url: s.url, script: "yes", mustContain: num ? [num] : [] });
  }
}

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";
const textOf = (html) =>
  html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ")
    .replace(/&[nm]dash;|&#821[12];/g, "-")
    .replace(new RegExp(`(${MONTHS}) \\d{1,2}, \\d{4}`, "g"), " ").replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, " ")
    .replace(/[\u2010-\u2015]/g, "-").replace(/\s+/g, " ").trim();

const cache = new Map();
const fetchPage = (url) => fetch(url, { signal: AbortSignal.timeout(60000) }).then(async (r) => {
      if (!r.ok) return { error: `HTTP ${r.status}` };
      const bytes = Buffer.from(await r.arrayBuffer());
      const pdf = bytes.subarray(0, 4).toString() === "%PDF";
  return { pdf, body: pdf ? bytes : textOf(bytes[0] === 0xff && bytes[1] === 0xfe ? bytes.toString("utf16le") : bytes.toString("utf8")) };
}).catch((e) => ({ error: e.cause?.code ?? e.name }));
const get = (url) => {
  if (!cache.has(url)) cache.set(url, fetchPage(url));
  return cache.get(url);
};
const sha = (body) => createHash("sha256").update(body).digest("hex");

let bad = 0;
const flags = [];
for (const s of sources) {
  if (onRunner && macOnly.has(s.url)) {
    flags.push(`READ FROM THE MAC ${s.id}: not fetched on the runner, which GitHub's computers cannot reach; the Mac reads it. ${s.url}`);
    continue;
  }
  if (today.slice(5, 7) === "01") {
    const old = (s.url.match(/(?<!\d)20\d{2}(?!\d)/g) ?? []).find((y) => Number(y) < yearNow);
    if (old) flags.push(`YEAR-FIXED ${s.id}: the address names ${old}; check by hand whether a newer edition is out. ${s.url}`);
  }
  if (s.script === "no") { flags.push(`BY HAND ${s.id}: a script cannot check this. ${s.url}`); continue; }
  const part = s.script === "partly" ? " (script checks this only partly)" : "";
  const r = await get(s.url);
  if (r.error) {
    flags.push(`FAILED ${s.id}: ${r.error}${part} ${s.url}`);
    if (s.script === "yes") bad++;
    continue;
  }
  if (!r.pdf && (s.mustContain ?? []).some((n) => !r.body.includes(n))) {
    flags.push(`CANNOT READ ${s.id}: the section is not in what a script receives; check by hand. ${s.url}`);
    continue;
  }
  const hash = sha(r.body);
  const old = seen[s.id];
  const word = !old ? "NEW" : old.url === s.url && old.hash === hash ? "unchanged" : "CHANGED";
  if (word !== "unchanged") {
    const second = await fetchPage(s.url);
    if (!second.error && sha(second.body) !== hash) {
      flags.push(`CANNOT READ ${s.id}: the page differs on every request, so a change cannot be told apart; check by hand. ${s.url}`);
      continue;
    }
  }
  if (word === "CHANGED") { bad++; flags.push(`CHANGED ${s.id}: hold for review; nothing was published. ${s.url}`); }
  else console.log(`${word} ${s.id}${part}`);
  if (process.argv.includes("--update")) seen[s.id] = { url: s.url, hash, at: new Date().toISOString().slice(0, 10) };
}
flags.forEach((f) => console.log(f));
if (process.argv.includes("--update")) writeFileSync(baselineFile, JSON.stringify(seen, null, 1) + "\n");
console.log(`check-law-sources: ${sources.length} watched, ${flags.length} flagged, ${bad} need action`);
process.exit(bad ? 1 : 0);
