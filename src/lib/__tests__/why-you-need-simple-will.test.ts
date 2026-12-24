import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Job 9: a simple will does not "prevent" probate; it puts wishes in writing.
const src = readFileSync(
  fileURLToPath(new URL("../../components/landing/WhyYouNeed.tsx", import.meta.url)),
  "utf8",
);

const OLD = "A simple will prevents all of that.";
const NEW = "A simple will puts your wishes in writing, so your family isn't left guessing.";

test("WhyYouNeed no longer says a simple will prevents probate", () => {
  assert.ok(!src.includes(OLD), "old 'simple will prevents' sentence is still in WhyYouNeed.tsx");
});

test("WhyYouNeed carries the approved sentence word for word", () => {
  assert.ok(src.includes(NEW), "approved sentence missing from WhyYouNeed.tsx");
});
