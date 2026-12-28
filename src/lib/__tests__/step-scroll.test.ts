import test from "node:test";
import assert from "node:assert/strict";
import { stepScrollTarget } from "../stepScroll";

test("section above the viewport scrolls up to its top less 16px", () => {
  assert.equal(stepScrollTarget(-500, 900), 384);
});
test("section below the viewport at the top of the page", () => {
  assert.equal(stepScrollTarget(100, 0), 84);
});
test("never scrolls above the top of the page", () => {
  assert.equal(stepScrollTarget(10, 0), 0);
  assert.equal(stepScrollTarget(0, 0), 0);
});
