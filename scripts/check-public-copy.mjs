#!/usr/bin/env node
/**
 * check-public-copy.mjs - fail the build when public copy contains words this site must
 * never show (it is free, with no paid tier) or leftover draft text.
 *
 * Scans the files that become public pages: src/app, src/components, src/lib/*.ts that hold
 * copy, and content/blog. Code-only uses are stripped first (input placeholder attributes,
 * the /api/subscribe route, its error string) so only visible wording is judged.
 * BANNED can be overridden/extended in tests via COPY_BANNED_EXTRA (JSON array of regex sources).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.COPY_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = ["src/app", "src/components", "src/lib", "content/blog"];
const SKIP = /(__tests__|\.test\.|globals\.css|supabase\.ts|\/api\/|node_modules)/;

export const BANNED = [
  ["subscribe", /(?<!streaming )\bsubscriptions?\b|\bsubscribe (to|now|today)\b/i],
  ["billing", /\bbilling\b/i],
  ["upgrade", /\bupgrade[sd]?\b/i],
  ["premium", /\bpremium\b/i],
  ["Pro plan", /\bpro plan\b/i],
  ["checkout", /\bcheck-?out\b/i],
  ["lorem", /\blorem\b/i],
  ["LAND HERE", /\bLAND HERE\b/],
  ["TODO", /\bTODO\b/],
  ["placeholder", /\bplaceholder\b(?!:|-)/i],
  ...JSON.parse(process.env.COPY_BANNED_EXTRA || "[]").map((s) => [s, new RegExp(s, "i")]),
];

export function stripCodeOnly(text) {
  return text
    .replace(/placeholder=(\{[^}]*\}|"[^"]*"|'[^']*')/g, "")
    .replace(/::placeholder/g, "")
    .replace(/\/api\/subscribe/g, "")
    .replace(/Failed to subscribe/g, "")
    .replace(/(^|\n)[ \t]*(import|export)\s[^\n]*from\s[^\n]*/g, "$1")
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, "")) // code comments are not public (keep line numbers)
    .replace(/(^|[^:])\/\/[^\n]*/g, "$1");
}

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (SKIP.test(p)) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mdx?)$/.test(f)) out.push(p);
  }
  return out;
}

export function scan(rootDir) {
  const hits = [];
  for (const d of SCAN) {
    let files = [];
    try { files = walk(join(rootDir, d)); } catch { continue; }
    for (const file of files) {
      const clean = stripCodeOnly(readFileSync(file, "utf8"));
      clean.split("\n").forEach((line, i) => {
        for (const [name, re] of BANNED) if (re.test(line)) hits.push(`${relative(rootDir, file)}:${i + 1} [${name}] ${line.trim().slice(0, 110)}`);
      });
    }
  }
  return hits;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hits = scan(root);
  if (hits.length) {
    console.error(`check-public-copy: ${hits.length} banned word(s) in public copy:\n` + hits.join("\n"));
    process.exit(1);
  }
  console.log("check-public-copy: ok");
}
