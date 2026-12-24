import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Job 5: the "No account needed" card must not claim nothing is stored.
// Email + state are stored on request (api/subscribe) and anonymous answers
// are kept (api/stats), so the old sentence is false.
const src = readFileSync(
  fileURLToPath(new URL("../../components/landing/Features.tsx", import.meta.url)),
  "utf8",
);

const OLD = "We don't store your data. Period.";
const NEW =
  "We store your email with your state only if you ask for annual reminders. We also keep anonymous answers, such as your state, marital status, counts of children and bequests, and yes or no choices.";

test("Features card no longer says nothing is stored", () => {
  assert.ok(!src.includes(OLD), "old storage sentence is still in Features.tsx");
});

test("Features card carries the approved storage sentence word for word", () => {
  assert.ok(src.includes(`description: "${NEW}"`), "approved sentence missing from Features.tsx");
});
