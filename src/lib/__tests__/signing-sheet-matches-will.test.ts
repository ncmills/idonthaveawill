import test from "node:test";
import assert from "node:assert/strict";
import { generateWill } from "../willGenerator";
import { getAllStates } from "../stateData";
import { clearOldFamily } from "../peopleRules";
import { EMPTY_ANSWERS, type GeneratedWill, type WillAnswers } from "../types";
import { sheetMismatches } from "./sheetMatchesWill";

const base = (o: Partial<WillAnswers> = {}): WillAnswers => ({
  ...EMPTY_ANSWERS, state: "KY", fullName: { first: "Demo", middle: "", last: "Sample" }, city: "Erie", county: "Erie",
  dateOfBirth: "1980-01-01", maritalStatus: "single", hasChildren: false,
  executor: { name: "Ex Ec", relationship: "friend", cityState: "" },
  residuaryType: "single", residuaryBeneficiaries: [{ name: "Res One", relationship: "friend", percentage: 100 }], ...o,
});

const document = (w: GeneratedWill) => [
  w.title, w.preamble, ...w.articles.flatMap((a) => [a.heading, a.content]), w.testimonium,
  w.signatureBlock, w.witnessBlock, w.selfProvingAffidavit ?? "", w.notarialAttestation ?? "",
].join("\n");

const check = (state: string) => {
  const w = generateWill(base({ state }));
  return sheetMismatches(document(w), w.executionChecklist.map((i) => ({ title: i.title, text: `${i.requirement} ${i.howTo}` })));
};

test("all 51 places are checked", () => assert.equal(getAllStates().length, 51));

for (const s of getAllStates()) {
  // IW-02: Pennsylvania's wording waits for Nick's OK. Remove the todo when it lands.
  const todo = s.abbreviation === "PA" ? "IW-02 waits for Nick's OK on the wording" : false;
  test(`signing sheet and will agree: ${s.abbreviation}`, { todo }, () => assert.deepEqual(check(s.abbreviation), []));
}

test("the check catches a missing affidavit, missing lines and a missing notary", () => {
  const w = generateWill(base());
  const steps = w.executionChecklist.map((i) => ({ title: i.title, text: `${i.requirement} ${i.howTo}` }));
  const cut = document({ ...w, witnessBlock: "", selfProvingAffidavit: undefined });
  assert.equal(sheetMismatches(cut, steps).length, 4);
  assert.equal(sheetMismatches(document(w), []).length, 3);
});

// Through the finished document, with the walkthrough's kind of answers.
test("IW-01: a named caretaker is printed whole", () => {
  const d = document(generateWill(base({ pets: [{ description: "My cat, Widget", caretaker: { name: "Care Taker", relationship: "friend" }, careFund: false }] })));
  assert.match(d, /I request that Care Taker, my friend, assume the care and custody of My cat, Widget\./);
});

test("IW-03: a typed wish with a named person is printed", () => {
  const d = document(generateWill(base({ includeDigitalAssets: true, digitalExecutor: { name: "Di Gi", relationship: "" }, digitalInstructions: "Delete my social media accounts" })));
  assert.match(d, /DIGITAL ASSETS/);
  assert.match(d, /Delete my social media accounts/);
});

test("IW-04: after marriage and children are removed, neither name is in the finished will", () => {
  const married = base({
    maritalStatus: "married", spouseName: "Demo R Sampleton", hasChildren: true,
    children: [{ name: "Mocka J Sampleton", dateOfBirth: "2019-01-01", relationship: "biological", hasSpecialNeeds: false }],
    executor: { name: "Demo R Sampleton", relationship: "my spouse", cityState: "" },
    residuaryBeneficiaries: [{ name: "Mocka J Sampleton", relationship: "my daughter", percentage: 100 }],
  });
  const { answers } = clearOldFamily(married, { ...married, maritalStatus: "single", spouseName: undefined, hasChildren: false, children: [] });
  const refilled = { ...answers, executor: base().executor, residuaryType: "single" as const, residuaryBeneficiaries: base().residuaryBeneficiaries };
  assert.doesNotMatch(document(generateWill(refilled)), /Sampleton|my spouse|my daughter/);
});
