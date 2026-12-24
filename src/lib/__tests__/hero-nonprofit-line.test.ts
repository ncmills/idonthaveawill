import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Job 66: the home hero names the nonprofit, above the headline.
const src = readFileSync(
  fileURLToPath(new URL("../../components/landing/Hero.tsx", import.meta.url)),
  "utf8",
);

const LINE = "Free public-interest tool by Imfrustrated.org, Inc., a New York nonprofit";

test("home hero carries the approved nonprofit line word for word", () => {
  assert.ok(src.includes(LINE), "nonprofit line missing from Hero.tsx");
});

test("nonprofit line sits near the top of the hero, above the headline", () => {
  const at = src.indexOf(LINE);
  const h1 = src.indexOf("<h1");
  assert.ok(at !== -1 && h1 !== -1 && at < h1, "nonprofit line must come before the <h1>");
});
