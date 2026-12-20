#!/usr/bin/env node
// Fails (exit 1) when two blog posts share a title or description, or when a post has no title.
//
// Duplicate titles and descriptions across sitemap pages are a thin/duplicate signal for search
// (SEO-INDEX-1218 step 2c). Source of truth here: the frontmatter of content/blog/*.mdx, the
// same source the blog page reads for <title> and the meta description.
//
// Not covered (needs a rendered-HTML or word-count rule from Control): unique-word counts per page,
// and the state-templated pages (will-requirements, estate-planning), whose titles come from state data.
//
// Usage: node scripts/check-seo-titles.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const MDX_DIR = path.join(ROOT, "content/blog");

function frontmatterValue(lines, key) {
  const re = new RegExp(`^${key}:\\s*(.*)$`);
  for (const line of lines) {
    const m = line.match(re);
    if (m) {
      return m[1].trim().replace(/^(["'])(.*)\1$/, "$2").replace(/\s+/g, " ").trim();
    }
  }
  return null;
}

const problems = [];
const titles = new Map();
const descriptions = new Map();
let count = 0;

for (const name of fs.readdirSync(MDX_DIR).filter((n) => n.endsWith(".mdx")).sort()) {
  count++;
  const lines = fs.readFileSync(path.join(MDX_DIR, name), "utf8").split(/\r?\n/);
  let end = 0;
  if (lines[0] === "---") {
    end = 1;
    while (end < lines.length && lines[end] !== "---") end++;
  }
  const front = lines.slice(1, end);

  const title = frontmatterValue(front, "title");
  if (!title) {
    problems.push(`${name}: no title in frontmatter`);
  } else {
    const key = title.toLowerCase();
    if (titles.has(key)) problems.push(`${name}: title duplicates ${titles.get(key)}: "${title}"`);
    else titles.set(key, name);
  }

  const description = frontmatterValue(front, "description");
  if (description) {
    const key = description.toLowerCase();
    if (descriptions.has(key)) problems.push(`${name}: description duplicates ${descriptions.get(key)}`);
    else descriptions.set(key, name);
  }
}

if (problems.length) {
  console.error(`check-seo-titles: FAIL — ${problems.length} problem(s) across ${count} posts`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`check-seo-titles: OK — ${count} blog posts, ${titles.size} unique titles, ${descriptions.size} unique descriptions`);
