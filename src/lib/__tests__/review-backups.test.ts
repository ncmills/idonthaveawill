import test from "node:test";
import assert from "node:assert/strict";
import { reviewBackups } from "../reviewBackups";
import { EMPTY_ANSWERS, type SpecificBequest, type WillAnswers } from "../types";

const none = { name: "", relationship: "", cityState: "" };
const base = (o: Partial<WillAnswers> = {}): WillAnswers => ({
  ...EMPTY_ANSWERS, state: "PA", fullName: { first: "Demo", middle: "", last: "Sample" }, city: "Erie", county: "Erie",
  dateOfBirth: "1980-01-01", maritalStatus: "single", hasChildren: false,
  executor: { name: "Ex Ec", relationship: "friend", cityState: "" }, alternateExecutor: none,
  residuaryType: "single", residuaryBeneficiaries: [{ name: "Res One", relationship: "friend", percentage: 100 }], ...o,
});
const gift = (o: Partial<SpecificBequest> = {}): SpecificBequest => ({
  item: "a ring", recipient: { name: "Re Cip", relationship: "niece" }, isRealEstate: false,
  alternateDisposition: "residuary", ...o,
});

test("a backup heir and a gift second choice come back by name", () => {
  const r = reviewBackups(base({
    residuaryAlternate: { name: "Dana Roe", relationship: "cousin" },
    specificBequests: [gift({ alternateDisposition: "specific_person", alternatePerson: { name: "Al Ternate", relationship: "" } })],
  }));
  assert.deepEqual(r, { residuary: "Dana Roe", gifts: ["Al Ternate"] });
});

test("split residuary prints the backup only under the specific-person rule", () => {
  const split = { residuaryType: "split" as const, residuaryBeneficiaries: [
    { name: "A B", relationship: "", percentage: 50 }, { name: "C D", relationship: "", percentage: 50 }] };
  const named = { name: "Dana Roe", relationship: "" };
  assert.equal(reviewBackups(base({ ...split, residuaryAlternateRule: "specific_person", residuaryAlternate: named })).residuary, "Dana Roe");
  assert.equal(reviewBackups(base({ ...split, residuaryAlternateRule: "split_among_others", residuaryAlternate: named })).residuary, null);
  assert.equal(reviewBackups(base({ ...split, residuaryAlternateRule: "their_children", residuaryAlternate: named })).residuary, null);
  assert.equal(reviewBackups(base({ ...split, residuaryAlternateRule: undefined, residuaryAlternate: named })).residuary, null);
});

test("rules that print no backup return null", () => {
  assert.equal(reviewBackups(base()).residuary, null);
  assert.equal(reviewBackups(base({ residuaryAlternate: { name: "", relationship: "cousin" } })).residuary, null);
  const r = reviewBackups(base({
    specificBequests: [
      gift({ alternateDisposition: "residuary" }),
      gift({ alternateDisposition: "their_children" }),
      gift({ alternateDisposition: "specific_person", alternatePerson: { name: "", relationship: "" } }),
      gift({ alternateDisposition: "specific_person" }),
    ],
  }));
  assert.deepEqual(r.gifts, [null, null, null, null]);
});

test("gifts line up one entry per bequest, in order", () => {
  const r = reviewBackups(base({
    specificBequests: [
      gift({ alternateDisposition: "specific_person", alternatePerson: { name: "First Alt", relationship: "" } }),
      gift({ alternateDisposition: "residuary" }),
      gift({ alternateDisposition: "specific_person", alternatePerson: { name: "Third Alt", relationship: "" } }),
    ],
  }));
  assert.deepEqual(r.gifts, ["First Alt", null, "Third Alt"]);
});
