// 10/L0a: Vermont and Kentucky will data match the statute words read on 2026-12-23.
// Expected values below were written from the statute text alone (14 V.S.A. 1, 5, 10, 11, 108;
// KRS 394.020, .030, .040, .080, .210, .225, .700 to .715), not from the site's old wording.
import test from "node:test";
import assert from "node:assert/strict";
import { getStateByAbbreviation } from "../stateData";
import { noticeFor, GENERAL_NOTICE } from "../correctionNotices";
import { presenceMode } from "../attestation";
import { generateWill } from "../willGenerator";
import { EMPTY_ANSWERS } from "../types";
import type { StateRequirements, WillAnswers } from "../types";

const VT = getStateByAbbreviation("VT")!;
const KY = getStateByAbbreviation("KY")!;
const answers = (state: string): WillAnswers => ({
  ...EMPTY_ANSWERS, state, fullName: { first: "Alex", middle: "", last: "Whitfield" }, city: "X", county: "X",
  dateOfBirth: "1980-01-01", maritalStatus: "single", hasChildren: false,
  executor: { name: "Pat Lee", relationship: "sister", cityState: "X" }, residuaryType: "single",
  residuaryBeneficiaries: [{ name: "Pat Lee", relationship: "sister", percentage: 100 }],
});
const all = (s: object) => JSON.stringify(s);

test("VT and KY show the general notice, not 'we are correcting'", () => {
  assert.equal(noticeFor("VT"), GENERAL_NOTICE);
  assert.equal(noticeFor("KY"), GENERAL_NOTICE);
});

test("Vermont: statute values", () => {
  assert.equal(VT.witness_requirements.count, 2);
  assert.match(VT.minimum_age.exceptions, /emancipated by court order/);
  assert.match(VT.witness_requirements.presence_rules, /presence of the testator and in the presence of each other/);
  assert.doesNotMatch(all(VT), /few states|stricter than most/);
  assert.match(VT.witness_requirements.interested_witness_rules, /voidable unless there are two other competent, subscribing witnesses/);
  assert.match(VT.self_proving_affidavit.requirements, /notary public or other official authorized to administer oaths/);
  assert.equal(VT.holographic_wills.recognized, false);
  assert.match(all(VT.revocation.methods), /expressly or by inconsistency/);
  assert.match(all(VT.revocation.methods), /conscious presence/);
  assert.doesNotMatch(VT.testamentary_capacity, /natural objects of their bounty/);
  assert.equal(presenceMode(VT.witness_requirements.presence_rules), "mutual");
});

test("Kentucky: statute values", () => {
  assert.equal(KY.witness_requirements.count, 2);
  assert.match(KY.minimum_age.exceptions, /KRS 394\.030/);
  assert.match(KY.minimum_age.exceptions, /parent under 18 may by will appoint a guardian/);
  assert.match(KY.self_proving_affidavit.requirements, /officer authorized to administer oaths/);
  assert.doesNotMatch(KY.self_proving_affidavit.requirements, /notary public/);
  assert.doesNotMatch(KY.holographic_wills.notes, /proven by two witnesses to the testator's handwriting/);
  assert.match(KY.holographic_wills.notes, /only if the will is not wholly written by the testator/);
  assert.match(all(KY.revocation.methods), /writing declaring an intention to revoke/);
  assert.match(KY.electronic_wills.notes, /394\.715/);
  assert.equal(presenceMode(KY.witness_requirements.presence_rules), "mutual");
});

test("generated wills carry mutual-presence attestation and a witness block for VT and KY", () => {
  for (const st of ["VT", "KY"]) {
    const t = all(generateWill(answers(st)));
    assert.match(t, /in the presence of each other/, st);
    assert.match(t, /ATTESTATION CLAUSE/, st);
  }
});

test("every VT and KY citation has an official https source", () => {
  const cases: [StateRequirements, string[]][] = [
    [VT, ["14 V.S.A. \u00a7 319 (Waiver of will)"]],
    [KY, ["KRS 392.020 (Renunciation by surviving spouse)"]],
  ];
  for (const [s, skip] of cases) {
    const sources = s.statute_sources!;
    const linked = new Set(sources.map((x) => x.citation));
    for (const c of s.statute_citations) if (!skip.includes(c)) assert.ok(linked.has(c), `${s.abbreviation}: ${c}`);
    for (const x of sources) assert.match(x.url, /^https:\/\/(legislature\.vermont\.gov|apps\.legislature\.ky\.gov)\//);
  }
});
