import test from "node:test";
import assert from "node:assert/strict";
import { generateWill } from "../willGenerator";
import { getAllStates } from "../stateData";
import { clearOldFamily, findPeopleProblems, stepProblems } from "../peopleRules";
import { EMPTY_ANSWERS, type WillAnswers } from "../types";

const none = { name: "", relationship: "" };
const noneLoc = { ...none, cityState: "" };
const base = (o: Partial<WillAnswers> = {}): WillAnswers => ({
  ...EMPTY_ANSWERS, state: "PA", fullName: { first: "Demo", middle: "", last: "Sample" }, city: "Erie", county: "Erie",
  dateOfBirth: "1980-01-01", maritalStatus: "single", hasChildren: false,
  executor: { name: "Ex Ec", relationship: "friend", cityState: "" }, alternateExecutor: noneLoc,
  residuaryType: "single", residuaryBeneficiaries: [{ name: "Res One", relationship: "friend", percentage: 100 }], ...o,
});
const body = (a: WillAnswers) => generateWill(a).articles.map((x) => x.content).join("\n");
/** An empty name or relation leaves one of these behind. */
const HOLE = /, my\s*[,.;]|\bmy\s+[,.;]|that\s*,|\(\)|,\s*,|\bto\s*[,.;]|appoint\s*,|nominate\s*,|custody of\s*\.|,\s+of the Testator|\(\s*\)|children: \s*\(/;
const kid = { name: "Mocka Sample", dateOfBirth: "2019-01-01", relationship: "biological" as const, hasSpecialNeeds: false };
const gift = (o = {}) => ({ item: "a ring", recipient: { name: "Re Cip", relationship: "niece" }, isRealEstate: false, alternateDisposition: "residuary" as const, ...o });
const pet = (o = {}) => ({ description: "My cat, Widget", caretaker: { name: "Care Taker", relationship: "friend" }, careFund: false, ...o });

// A person named but with no relation: the sentence prints without the relation.
const noRelation: [string, Partial<WillAnswers>][] = [
  ["executor", { executor: { name: "Ex Ec", relationship: "", cityState: "" } }],
  ["backup executor", { alternateExecutor: { name: "Al Ex", relationship: " ", cityState: "" } }],
  ["guardian and backup", { hasChildren: true, children: [kid], guardian: { name: "Gu Ard", relationship: "", cityState: "" }, alternateGuardian: { name: "Al Gu", relationship: "", cityState: "" } }],
  ["gift", { specificBequests: [gift({ recipient: { name: "Re Cip", relationship: "" } })] }],
  ["residuary single", { residuaryBeneficiaries: [{ name: "Res One", relationship: "", percentage: 100 }] }],
  ["residuary split", { residuaryType: "split", residuaryBeneficiaries: [{ name: "A B", relationship: "", percentage: 50 }, { name: "C D", relationship: "", percentage: 50 }] }],
  ["digital", { includeDigitalAssets: true, digitalExecutor: { name: "Di Gi", relationship: "" } }],
  ["pet", { pets: [pet({ caretaker: { name: "Care Taker", relationship: "" } })] }],
  ["exclusion", { maritalStatus: "married", spouseName: "Sp Ouse", disinheritances: [{ name: "Dis One", relationship: "" }] }],
  ["simultaneous", { simultaneousDeathBeneficiary: { name: "Si Mu", relationship: "" } }],
];
for (const [label, over] of noRelation) {
  for (const state of ["PA", "LA"]) {
    test(`no hole, blank relation: ${label} (${state})`, () => {
      assert.doesNotMatch(body(base({ state, ...over })), HOLE);
    });
  }
}

// An empty name (or thing) that would print a hole or drop what was typed: the will is not made.
const noName: [string, Partial<WillAnswers>][] = [
  ["spouse", { maritalStatus: "married", spouseName: " " }],
  ["child", { hasChildren: true, children: [{ ...kid, name: "" }] }],
  ["guardian", { hasChildren: true, children: [kid], guardian: { name: "", relationship: "sister", cityState: "" } }],
  ["backup guardian", { hasChildren: true, children: [kid], alternateGuardian: { name: "", relationship: "brother", cityState: "" } }],
  ["backup executor", { alternateExecutor: { name: " ", relationship: "cousin", cityState: "" } }],
  ["gift recipient", { specificBequests: [gift({ recipient: none })] }],
  ["gift item", { specificBequests: [gift({ item: "" })] }],
  ["gift alternate", { specificBequests: [gift({ alternateDisposition: "specific_person" })] }],
  ["residuary none", { residuaryType: "", residuaryBeneficiaries: [] }],
  ["residuary name", { residuaryBeneficiaries: [{ name: "", relationship: "friend", percentage: 100 }] }],
  ["split alternate", { residuaryType: "split", residuaryAlternateRule: "specific_person", residuaryBeneficiaries: [{ name: "A", relationship: "", percentage: 50 }, { name: "C", relationship: "", percentage: 50 }] }],
  ["pet caretaker (IW-01)", { pets: [pet({ caretaker: none })] }],
  ["pet itself", { pets: [pet({ description: " " })] }],
  ["exclusion", { maritalStatus: "married", spouseName: "Sp Ouse", disinheritances: [none] }],
  ["simultaneous", { simultaneousDeathBeneficiary: { name: "", relationship: "brother" } }],
  ["digital wishes (IW-03)", { includeDigitalAssets: true, digitalInstructions: "Delete my social media accounts" }],
  ["password location", { includeDigitalAssets: true, passwordManagerLocation: "the safe" }],
];
for (const [label, over] of noName) {
  for (const state of ["PA", "LA"]) {
    test(`will refused, empty name: ${label} (${state})`, () => {
      assert.throws(() => generateWill(base({ state, ...over })), /Incomplete answers/);
    });
  }
}

test("nothing typed for digital accounts drops nothing, so the will is still made", () => {
  assert.doesNotMatch(body(base({ includeDigitalAssets: true })), /digital/i);
});

const before = base({
  maritalStatus: "married", spouseName: "Demo R Sampleton", hasChildren: true,
  children: [{ ...kid, name: "Mocka J Sampleton" }],
  executor: { name: "Demo R Sampleton", relationship: "my spouse", cityState: "Erie" },
  alternateExecutor: { name: "Mocka J Sampleton", relationship: "daughter", cityState: "" },
  specificBequests: [gift({ recipient: { name: "mocka j sampleton ", relationship: "" } })],
  residuaryBeneficiaries: [{ name: "Demo R Sampleton", relationship: "my spouse", percentage: 100 }],
  residuaryAlternate: { name: "Mocka J Sampleton", relationship: "my daughter" },
  includeDigitalAssets: true, digitalExecutor: { name: "Someone", relationship: "wife" },
  pets: [pet({ caretaker: { name: "Care Taker", relationship: "friend" } })],
  simultaneousDeathBeneficiary: { name: "Mocka J Sampleton", relationship: "daughter" },
});

test("IW-04: leaving marriage and children clears them everywhere and says what was cleared", () => {
  let a = before;
  const cleared: string[] = [];
  for (const change of [
    { maritalStatus: "single" as const, spouseName: undefined },
    { hasChildren: null, children: [] },
    { hasChildren: false, children: [] },
  ]) {
    const r = clearOldFamily(a, { ...a, ...change });
    a = r.answers;
    cleared.push(...r.cleared);
  }
  assert.doesNotMatch(JSON.stringify(a), /Sampleton|spouse"|daughter|wife/i);
  assert.equal(a.specificBequests[0].item, "a ring", "the gift itself is kept");
  assert.equal(a.pets[0].caretaker.name, "Care Taker", "unrelated people are kept");
  for (const word of ["Executor", "Backup executor", "Gift 1", "Everything else", "Digital", "Simultaneous death"]) {
    assert.match(cleared.join("\n"), new RegExp(word, "i"));
  }
});

test("typing a name or keeping the family clears nothing", () => {
  const r = clearOldFamily(before, { ...before, spouseName: "Demo R Sampleto", children: [{ ...kid, name: "Mock" }] });
  assert.deepEqual(r.cleared, []);
  assert.equal(r.answers.executor.name, "Demo R Sampleton");
});

test("IW-04: a saved draft that already has the leftovers is warned about, not printed, not changed", () => {
  const draft = base({
    executor: { name: "Demo R Sampleton", relationship: "my spouse", cityState: "" },
    residuaryBeneficiaries: [{ name: "Mocka J Sampleton", relationship: "my daughter", percentage: 100 }],
  });
  const copy = JSON.stringify(draft);
  assert.throws(() => generateWill(draft), /Incomplete answers/);
  assert.equal(findPeopleProblems(draft).length, 2);
  assert.equal(JSON.stringify(draft), copy);
});

test("an ex-spouse or a stepchild is not treated as a leftover", () => {
  assert.deepEqual(findPeopleProblems(base({
    executor: { name: "X", relationship: "ex-wife", cityState: "" },
    residuaryBeneficiaries: [{ name: "Y", relationship: "stepson", percentage: 100 }],
  })), []);
});

test("every state: a full single person's will has no hole", () => {
  for (const s of getAllStates()) assert.doesNotMatch(body(base({ state: s.abbreviation })), HOLE, s.abbreviation);
});

test("each step asks for the person before Continue (IW-01, IW-03)", () => {
  assert.deepEqual(stepProblems(base({ pets: [pet({ caretaker: none })] }), "pets"), ["Pet 1, caretaker: name"]);
  assert.deepEqual(stepProblems(base({ includeDigitalAssets: true }), "digital"), ["Digital accounts, who gets access: name"]);
  assert.deepEqual(stepProblems(base({ includeDigitalAssets: true, digitalInstructions: "Delete them" }), "digital"), ["Digital accounts, who gets access: name"]);
  assert.deepEqual(stepProblems(base({ includeDigitalAssets: false }), "digital"), []);
  assert.deepEqual(stepProblems(base({ pets: [pet()] }), "pets"), []);
});

// Release note: the host skips a build when the newest commit only touches docs, so code goes last.
