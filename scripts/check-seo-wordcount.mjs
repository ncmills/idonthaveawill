#!/usr/bin/env node
// SEO-INDEX 2(c), word-count half: thin-page guard for templated page types.
//
// Reads the prerendered HTML that `next build` writes to .next/server/app and
// counts the UNIQUE main-content words of each templated page (will-requirements
// and blog). "Unique" = words in the page's <main> that are NOT part of the shared
// boilerplate of its page type, where shared means the word appears on at least
// 80% of that type's pages. A page under MIN_UNIQUE_WORDS is a thin page.
//
// WARN-ONLY by design (exit 0 always): the first measurement of a page type is
// reported, not enforced, so the guard cannot block a deploy. Flip ENFORCE to
// true only after the thin list is empty and Control has agreed to block on it.
//
// Requires a completed `npm run build` (needs .next/server/app).
// Usage: node scripts/check-seo-wordcount.mjs

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(process.cwd(), ".next", "server", "app");
const MIN_UNIQUE_WORDS = 300;
const SHARED_THRESHOLD = 0.8;
const ENFORCE = false;

// Templated page types: top-level directories whose pages come from data, not hand-written copy.
const TYPES = ["will-requirements", "blog"];

if (!existsSync(ROOT)) {
  console.error(`check-seo-wordcount: ${ROOT} not found. Run "npm run build" first.`);
  process.exit(ENFORCE ? 1 : 0);
}

function listHtml(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) continue; // skip [slug] template dirs and nested routes
    if (!name.endsWith(".html")) continue;
    if (name === "index.html" || name === "404.html" || name === "_not-found.html") continue;
    out.push(full);
  }
  return out;
}

// Main-content text: the <main> element if present, otherwise the body with
// script, style, nav, header and footer removed.
function mainText(html) {
  let src = html;
  const m = src.match(/<main[\s>][\s\S]*?<\/main>/i);
  if (m) src = m[0];
  else {
    const b = src.match(/<body[\s>][\s\S]*?<\/body>/i);
    src = b ? b[0] : src;
    src = src.replace(/<(nav|header|footer)[\s>][\s\S]*?<\/\1>/gi, " ");
  }
  src = src
    .replace(/<(script|style|noscript|svg|template)[\s>][\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, " ");
  return src
    .toLowerCase()
    .split(/[^a-z0-9'’]+/)
    .map((w) => w.replace(/^['’]+|['’]+$/g, ""))
    .filter((w) => /[a-z0-9]/.test(w));
}

let thinTotal = 0;
let pagesTotal = 0;
const lines = [];

for (const type of TYPES) {
  const dir = join(ROOT, type);
  if (!existsSync(dir)) {
    lines.push(`${type}: directory not found in build output`);
    continue;
  }
  const files = listHtml(dir);
  const pages = files.map((f) => ({
    route: "/" + relative(ROOT, f).replace(/\.html$/, "").split("\\").join("/"),
    words: mainText(readFileSync(f, "utf8")),
  }));
  if (pages.length === 0) {
    lines.push(`${type}: no prerendered pages found`);
    continue;
  }

  // Count, per word, how many pages of this type contain it.
  const df = new Map();
  for (const p of pages) {
    for (const w of new Set(p.words)) df.set(w, (df.get(w) || 0) + 1);
  }
  const shared = new Set();
  for (const [w, n] of df) if (n / pages.length >= SHARED_THRESHOLD) shared.add(w);

  let thin = 0;
  for (const p of pages) {
    const unique = p.words.filter((w) => !shared.has(w)).length;
    pagesTotal++;
    if (unique < MIN_UNIQUE_WORDS) {
      thin++;
      thinTotal++;
      lines.push(`THIN ${p.route} unique=${unique} total=${p.words.length}`);
    }
  }
  lines.push(`${type}: ${pages.length} pages, ${thin} under ${MIN_UNIQUE_WORDS} unique words, ${shared.size} shared-boilerplate words excluded`);
}

for (const l of lines) console.log(l);
if (thinTotal === 0) {
  console.log(`OK — ${pagesTotal} templated pages, all at or above ${MIN_UNIQUE_WORDS} unique words`);
  process.exit(0);
}
console.log(
  `${ENFORCE ? "FAIL" : "WARN"} — ${thinTotal} of ${pagesTotal} templated pages under ${MIN_UNIQUE_WORDS} unique words` +
    (ENFORCE ? "" : " (warn-only; exit 0)"),
);
process.exit(ENFORCE ? 1 : 0);
