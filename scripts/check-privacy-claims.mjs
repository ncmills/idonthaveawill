#!/usr/bin/env node
/**
 * check-privacy-claims.mjs - fail the build if public copy makes a privacy claim the code
 * does not back. The site DOES send anonymous answers (/api/stats), step progress
 * (/api/funnel), an opt-in email (/api/subscribe) and analytics (PostHog, Vercel), so
 * "never leaves your browser", "0 data", "nothing is sent" and "no data stored" are false.
 * Truthful wording: names, addresses and amounts never leave your device.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const FALSE_CLAIMS = [
  /never leaves? (your|the) browser/i,
  /\bnothing is sent\b/i,
  /\bnothing (is )?stored on (our )?servers?\b/i,
  /\bno data (is )?stored\b/i,
  /\bno data stored on (our )?servers?\b/i,
  /\bdata on our servers\b/i,
  /\b0 data\b/i,
  /do not collect, store, transmit/i,
  /never sent to our servers/i,
  /client-side — no data/i,
];

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (/(__tests__|\.test\.|node_modules)/.test(p)) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mdx?)$/.test(f)) out.push(p);
  }
  return out;
}

export function scan(rootDir) {
  const hits = [];
  for (const d of ["src/app", "src/components", "src/lib", "content/blog"]) {
    let files = [];
    try { files = walk(join(rootDir, d)); } catch { continue; }
    for (const file of files) {
      readFileSync(file, "utf8").split("\n").forEach((line, i) => {
        for (const re of FALSE_CLAIMS) if (re.test(line)) hits.push(`${relative(rootDir, file)}:${i + 1} ${re} :: ${line.trim().slice(0, 100)}`);
      });
    }
  }
  return hits;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hits = scan(join(dirname(fileURLToPath(import.meta.url)), ".."));
  if (hits.length) { console.error("check-privacy-claims: false privacy claim(s):\n" + hits.join("\n")); process.exit(1); }
  console.log("check-privacy-claims: ok");
}
