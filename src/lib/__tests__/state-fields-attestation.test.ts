import test from "node:test";
import assert from "node:assert/strict";
import { generateWill } from "../willGenerator";
import { generateExecutionChecklist } from "../executionChecklist";
import { getStateByAbbreviation, getAllStates } from "../stateData";
import { presenceMode } from "../attestation";
import { EMPTY_ANSWERS } from "../types";
import type { WillAnswers } from "../types";

const answers = (state: string): WillAnswers => ({
  ...EMPTY_ANSWERS,
  state,
  fullName: { first: "Alex", middle: "", last: "Whitfield" },
  city: "X",
  county: "X",
  dateOfBirth: "1980-01-01",
  maritalStatus: "single",
  hasChildren: false,
  executor: { name: "Pat Lee", relationship: "sister", cityState: "X" },
  residuaryType: "single",
  residuaryBeneficiaries: [{ name: "Pat Lee", relationship: "sister", percentage: 100 }],
});

const attest = (abbr: string) => {
  const w = generateWill(answers(abbr));
  const m = JSON.stringify(w).match(/ATTESTATION CLAUSE[^]*?perjury/);
  assert.ok(m, `no attestation for ${abbr}`);
  return m![0];
};

test("every state's capacity, writing, proxy-signing, holographic, e-will, nuncupative data is surfaced in the checklist", () => {
  for (const abbr of ["TX", "CA", "FL", "NY"]) {
    const s = getStateByAbbreviation(abbr)!;
    const item = generateExecutionChecklist(s, answers(abbr)).find((i) => i.title.startsWith("What "))!;
    assert.ok(item, abbr);
    const text = [item.requirement, item.howTo].join(" ");
    for (const field of [s.testamentary_capacity, s.writing_requirement, s.holographic_wills.notes, s.electronic_wills.notes, s.nuncupative_wills.notes]) {
      assert.ok(text.includes(field), `${abbr} missing: ${field.slice(0, 40)}`);
    }
    assert.ok(text.includes(s.signature_requirement.proxy_signing_rules.replace(/\.+$/, "")), `${abbr} missing proxy_signing_rules`);
  }
});

test("attestation: mutual-presence states recite presence of each other", () => {
  for (const a of ["FL", "NM", "VT"]) {
    assert.match(attest(a), /at the Testator's request and in the Testator's presence and in the presence of each other, have subscribed/);
  }
});
test("attestation: testator-presence state does not claim mutual presence", () => {
  const t = attest("TX");
  assert.match(t, /at the Testator's request and in the Testator's presence, have subscribed/);
  assert.doesNotMatch(t, /each other/);
});
test("attestation: acknowledgment (UPC) state recites signing or acknowledgment, not testator's presence", () => {
  const t = attest("CA");
  assert.match(t, /at the Testator's request and after witnessing the Testator's signing or the Testator's acknowledgment of the signature or of the will, have subscribed/);
  assert.doesNotMatch(t, /in the Testator's presence, have subscribed/);
});

// SN idhaw54 #5: pin every state's presence mode so a reworded data entry
// cannot silently flip the will's attestation wording.
const SPLIT = {
  // IDHAW-WRONG-LAW-P0: KY to mutual (KRS 394.040 "in the presence of each other"); PA to testator
  // (20 Pa.C.S. 2502(2),(3): a will signed by mark or by another needs two witnesses in the testator's presence).
  mutual: ["FL", "KY", "NM", "VT"],
  testator: ["AR","CT","DC","DE","GA","IA","IL","IN","KS","MD","MO","MS","NC","NH","NV","OH","OK","PA","RI","TN","TX","VA","WA","WV"],
  acknowledgment: ["AK","AL","AZ","CA","CO","HI","ID","LA","MA","ME","MI","MN","MT","ND","NE","NJ","NY","OR","SC","SD","UT","WI","WY"],
} as const;
test("attestation: all states pinned to the 4 mutual / 24 testator / 23 acknowledgment split", () => {
  const got: Record<string, string[]> = { mutual: [], testator: [], acknowledgment: [] };
  for (const s of getAllStates()) got[presenceMode(s.witness_requirements.presence_rules)].push(s.abbreviation);
  for (const k of Object.keys(SPLIT) as (keyof typeof SPLIT)[]) {
    assert.deepEqual(got[k].sort(), [...SPLIT[k]].sort(), k);
  }
  assert.deepEqual([got.mutual.length, got.testator.length, got.acknowledgment.length], [4, 24, 23]);
});

// SN idhaw54 #6: the self-proving affidavit must not swear to more presence
// than the attestation clause recites.
const affidavit = (abbr: string) => generateWill(answers(abbr)).selfProvingAffidavit ?? "";
test("affidavit follows the same per-state presence rule as the attestation clause", () => {
  for (const s of getAllStates()) {
    const a = affidavit(s.abbreviation);
    if (!a) continue;
    const mode = presenceMode(s.witness_requirements.presence_rules);
    if (mode === "mutual") assert.match(a, /in the presence of each other/, s.abbreviation);
    else assert.doesNotMatch(a, /each other/, s.abbreviation);
    if (mode === "acknowledgment") {
      assert.match(a, /after witnessing the Testator's signing or the Testator's acknowledgment/, s.abbreviation);
      assert.doesNotMatch(a, /in the presence and at the request of the Testator/, s.abbreviation);
    }
  }
  // California proves a will by the witnesses' penalty-of-perjury attestation clause
  // (Prob. Code 6240, 8220) - no notarized self-proving affidavit, no notary language.
  assert.equal(affidavit("CA"), "");
  const ca = generateWill(answers("CA"));
  assert.match(ca.witnessBlock, /penalty of perjury/);
  assert.doesNotMatch(ca.testimonium, /undersigned authority|duly sworn/);
  assert.ok(!generateExecutionChecklist(getStateByAbbreviation("CA")!, answers("CA")).some((i) => /notarized/i.test(i.title)));
});

// SN idhaw54 #3/#4: proxy fallback restored, no "..", no stray capital "Another".
test("checklist: proxy fallback always shown; no double periods or mid-sentence capitals", () => {
  for (const s of getAllStates()) {
    const item = generateExecutionChecklist(s, answers(s.abbreviation)).find((i) => i.title.startsWith("What "));
    if (!item) continue;
    const text = [item.requirement, item.howTo].join(" ");
    assert.ok(text.includes(s.signature_requirement.proxy_signing_rules.replace(/\.+$/, "")), `${s.abbreviation} proxy rules`);
    assert.doesNotMatch(text, /\.\./, `${s.abbreviation} has ..`);
    assert.doesNotMatch(text, /, Another person/, `${s.abbreviation} stray capital`);
    assert.doesNotMatch(text, /[a-z] (Electronic|Oral) wills:/, `${s.abbreviation} run-on join`);
  }
  const ct = generateExecutionChecklist(getStateByAbbreviation("CT")!, answers("CT")).find((i) => i.title.startsWith("What "))!;
  assert.match(ct.requirement, /any mark of the testator satisfies the subscription requirement/);
});
