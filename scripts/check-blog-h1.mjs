#!/usr/bin/env node
// Fails (exit 1) when a blog post would serve more than one H1.
//
// The blog page renders post.title as its single <h1> (src/app/blog/[slug]/page.tsx). A second
// H1 comes from either:
//   (a) an MDX body line that starts with "# " (outside a code fence) after the frontmatter, or
//       a leading one that the page's strip regex does not remove; or
//   (b) a literal "<h1" written into a hand-written or state-generated post source.
// Offline and deterministic so it can gate CI (build-gate.yml).
//
// Usage: node scripts/check-blog-h1.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const rel = (p) => path.relative(ROOT, p);

const MDX_DIR = path.join(ROOT, "content/blog");
const SOURCE_FILES = ["src/lib/blog-posts.ts", "src/lib/blog-mdx.ts"].map((p) => path.join(ROOT, p));

const problems = [];

// (a) MDX bodies: strip frontmatter, then look for ATX H1 lines outside code fences.
for (const name of fs.readdirSync(MDX_DIR).filter((n) => n.endsWith(".mdx")).sort()) {
  const file = path.join(MDX_DIR, name);
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  let i = 0;
  if (lines[0] === "---") {
    i = 1;
    while (i < lines.length && lines[i] !== "---") i++;
    i++; // past closing fence
  }
  let inFence = false;
  for (let n = i; n < lines.length; n++) {
    const line = lines[n];
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^\s{0,3}#\s+\S/.test(line)) {
      problems.push(`${rel(file)}:${n + 1} second H1 in body: ${line.trim().slice(0, 80)}`);
    }
  }
}

// (b) hand-written / state-generated post sources: no literal <h1 in the source.
for (const file of SOURCE_FILES) {
  if (!fs.existsSync(file)) continue;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/<h1[\s>]/.test(line)) {
      problems.push(`${rel(file)}:${idx + 1} literal <h1 in post source: ${line.trim().slice(0, 80)}`);
    }
  });
}

if (problems.length) {
  console.error(`check-blog-h1: FAIL, ${problems.length} problem(s) would serve a second H1:`);
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log(
  `check-blog-h1: OK — ${fs.readdirSync(MDX_DIR).filter((n) => n.endsWith(".mdx")).length} MDX posts and ${SOURCE_FILES.filter((f) => fs.existsSync(f)).length} post source files, no second H1`,
);
