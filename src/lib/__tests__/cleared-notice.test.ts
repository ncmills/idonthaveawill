import test from "node:test";
import assert from "node:assert/strict";
import { shouldRevealClearedNotice } from "../clearedNotice";

test("scrolls to the notice when answers are first cleared", () => {
  assert.equal(shouldRevealClearedNotice(0, 2), true);
});
test("does not scroll again while the notice is already showing", () => {
  assert.equal(shouldRevealClearedNotice(2, 3), false);
});
test("does not scroll when nothing is cleared", () => {
  assert.equal(shouldRevealClearedNotice(0, 0), false);
});
test("does not scroll when the notice is dismissed", () => {
  assert.equal(shouldRevealClearedNotice(2, 0), false);
});
