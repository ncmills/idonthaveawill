import test from "node:test";
import assert from "node:assert/strict";
import { serializeAnswers, parseAnswersFile, ANSWERS_FILE_MAX_CHARS } from "../answersFile";
import { EMPTY_ANSWERS, type WillAnswers } from "../types";

const NOW = new Date("2026-12-03T12:00:00.000Z");

const FILLED: WillAnswers = {
  ...EMPTY_ANSWERS,
  state: "CO",
  fullName: { first: "Zoë", middle: "", last: "O’Neil" },
  city: "Denver",
  maritalStatus: "married",
  spouseName: "Sam",
  hasChildren: true,
  children: [{ name: "Kid", dateOfBirth: "2015-01-01", relationship: "biological", hasSpecialNeeds: false }],
  inheritanceAge: 25,
  residuaryType: "single",
  residuaryBeneficiaries: [{ name: "Sam", relationship: "spouse", percentage: 100 }],
  includeNoContest: false,
};

function fileWith(answers: unknown, version: unknown = 1): string {
  return JSON.stringify({ version, savedAt: NOW.toISOString(), answers });
}

function rejects(text: string, why: RegExp) {
  const r = parseAnswersFile(text);
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.reason, why);
}

test("round trip: serialize then parse yields identical answers", () => {
  const text = serializeAnswers(FILLED, NOW);
  const parsed = JSON.parse(text);
  assert.equal(parsed.version, 1);
  assert.equal(parsed.savedAt, "2026-12-03T12:00:00.000Z");
  const r = parseAnswersFile(text);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.answers, FILLED);
});

test("round trip of EMPTY_ANSWERS", () => {
  const r = parseAnswersFile(serializeAnswers(EMPTY_ANSWERS, NOW));
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.answers, EMPTY_ANSWERS);
});

test("rejects non-JSON", () => rejects("not json {", /not valid JSON/));
test("rejects JSON that is not an object", () => rejects("[1,2]", /not a saved answers file/));
test("rejects JSON null", () => rejects("null", /not a saved answers file/));
test("rejects version != 1", () => rejects(fileWith(FILLED, 2), /unsupported version/));
test("rejects missing version", () => rejects(JSON.stringify({ answers: FILLED }), /unsupported version/));
test("rejects string version '1'", () => rejects(fileWith(FILLED, "1"), /unsupported version/));
test("rejects text over the size cap", () => {
  rejects(" ".repeat(ANSWERS_FILE_MAX_CHARS + 1), /too large/);
});
test("rejects answers that is not an object", () => {
  rejects(fileWith("hello"), /no answers/);
  rejects(fileWith([FILLED]), /no answers/);
  rejects(fileWith(null), /no answers/);
});
test("rejects an unknown key", () => rejects(fileWith({ ...FILLED, evil: 1 }), /unexpected field: evil/));
test("rejects __proto__ key", () => rejects('{"version":1,"answers":{"__proto__":{"x":1}}}', /unexpected field/));
test("rejects wrong primitive types per field", () => {
  rejects(fileWith({ state: 5 }), /invalid value for state/);
  rejects(fileWith({ waiveBond: null }), /invalid value for waiveBond/);
  rejects(fileWith({ hasChildren: "yes" }), /invalid value for hasChildren/);
  rejects(fileWith({ children: {} }), /invalid value for children/);
  rejects(fileWith({ children: ["a"] }), /invalid value for children/);
  rejects(fileWith({ fullName: "Jo" }), /invalid value for fullName/);
  rejects(fileWith({ inheritanceAge: "25" }), /invalid value for inheritanceAge/);
  rejects(fileWith({ maritalStatus: "complicated" }), /invalid value for maritalStatus/);
});
test("missing keys default to EMPTY_ANSWERS", () => {
  const r = parseAnswersFile(fileWith({ state: "TX" }));
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.answers, { ...EMPTY_ANSWERS, state: "TX" });
});
test("never throws on odd input", () => {
  for (const t of ["", "{", "1", '"x"', "true", "\u0000"]) {
    assert.doesNotThrow(() => parseAnswersFile(t));
    assert.equal(parseAnswersFile(t).ok, false);
  }
});
test("positive control: a hand-corrupted real save is rejected by the same function", () => {
  const good = serializeAnswers(FILLED, NOW);
  assert.ok(parseAnswersFile(good).ok, "control precondition: the uncorrupted file parses");
  const corrupted = good.replace('"waiveBond": true', '"waiveBond": "true"');
  assert.notEqual(corrupted, good, "corruption must actually change the file");
  rejects(corrupted, /invalid value for waiveBond/);
});
