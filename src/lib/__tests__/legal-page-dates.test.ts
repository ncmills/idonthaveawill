// IW-17: Privacy and Terms show when their wording last changed (git: fc6185c and b927445, 2026-12-08;
// 7b25ac7 after them only added share tags). Run: npx tsx --test src/lib/__tests__/legal-page-dates.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const page of ["privacy", "terms"]) {
  test(`${page} page shows its last wording change`, () => {
    const src = readFileSync(new URL(`../../app/${page}/page.tsx`, import.meta.url), "utf8");
    assert.match(src, />Last updated December 8, 2026</);
  });
}
