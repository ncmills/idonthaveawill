#!/usr/bin/env node
/**
 * load-will-links.mjs — put checked official-statute links into the state data.
 *
 * Input rows (docs/DUETLAW1/matches.json): { abbr, section, link, verdict, duet_status, checked_status, checked_today }.
 * CONFIRMED is either Duet's (duet_status) or our own reading of the official page (checked_status, checked_by).
 * Only verdict "use" (or link_approved: loaded as on_citation, dated duet_checked if we never opened it) + CONFIRMED + an https link is loaded. Key: state + citation, so a second load adds
 * nothing. A changed link keeps the old one in `history`. A state whose citations are all linked loses
 * sourcePendingSince. A dated copy of the data file is written before any change.
 *
 *   node scripts/load-will-links.mjs [--verify] [--data f] [--matches f] [--backup dir]
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";
import { homedir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const dataFile = arg("--data", join(root, "data/states/all_states.json"));
const matchFile = arg("--matches", join(root, "docs/DUETLAW1/matches.json"));
const backupDir = arg("--backup", join(homedir(), "ops/backups/duet/will-law-links"));
const data = JSON.parse(readFileSync(dataFile, "utf8"));
const rows = JSON.parse(readFileSync(matchFile, "utf8"));
const byState = new Map(data.map((s) => [s.abbreviation, s]));

const loadable = [];
const refused = [];
for (const r of rows) {
  // link_approved: the owner approved the link for a row held on page wording or an unopened site.
  if (r.verdict !== "use" && !r.link_approved) continue;
  const date = r.checked_today ?? (r.link_approved ? r.duet_checked : null);
  const why = !/^https:\/\/\S+$/.test(r.link ?? "") ? "no source link"
    : r.duet_status !== "CONFIRMED" && r.checked_status !== "CONFIRMED" ? "not CONFIRMED"
    : !date ? "no check date"
    : !byState.get(r.abbr)?.statute_citations.includes(r.section) ? "no such citation on the site"
    : null;
  if (why) refused.push(`refused: ${r.abbr} ${r.section}: ${why}`);
  else loadable.push({ ...r, date });
}
refused.forEach((l) => console.log(l));

const find = (r) => byState.get(r.abbr).statute_sources?.find((s) => s.citation === r.section);

if (process.argv.includes("--verify")) {
  const bad = loadable.filter((r) => {
    const s = find(r);
    return !s || s.url !== r.link || s.checked !== r.date || Boolean(s.on_citation) !== Boolean(r.link_approved);
  });
  bad.forEach((r) => console.log(`differs: ${r.abbr} ${r.section}`));
  console.log(`load-will-links: ${loadable.length - bad.length} of ${loadable.length} rows read back equal`);
  process.exit(bad.length ? 1 : 0);
}

let added = 0, changed = 0, cleared = 0;
for (const r of loadable) {
  const st = byState.get(r.abbr);
  const s = find(r);
  if (!s) {
    (st.statute_sources ??= []).push({ citation: r.section, url: r.link, checked: r.date, ...(r.link_approved && { on_citation: true }) });
    added++;
  } else if (s.url !== r.link) {
    s.history = [...(s.history ?? []), { url: s.url, checked: s.checked ?? null, replaced: r.date }];
    s.url = r.link;
    s.checked = r.date;
    changed++;
  }
}
for (const st of data) {
  const linked = new Set((st.statute_sources ?? []).map((s) => s.citation));
  if (st.sourcePendingSince && st.statute_citations.every((c) => linked.has(c))) {
    delete st.sourcePendingSince;
    cleared++;
  }
}
if (added || changed || cleared) {
  mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  copyFileSync(dataFile, join(backupDir, `${stamp}-${basename(dataFile)}`));
  // Same escaping as the file already uses, so the diff shows only real changes.
  const out = JSON.stringify(data, null, 2).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  writeFileSync(dataFile, out + "\n");
}
console.log(`load-will-links: added ${added}, changed ${changed}, pending marks cleared ${cleared}, refused ${refused.length}`);
