import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generateWill } from "../willGenerator";
import { EMPTY_ANSWERS } from "../types";
import type { WillAnswers } from "../types";

// Vary-one-input guards (AUDITS-READ-FIX U4): each input must reach the will text.
function base(over: Partial<WillAnswers> = {}): WillAnswers {
  return {
    ...EMPTY_ANSWERS,
    state: "TX",
    fullName: { first: "Pat", middle: "", last: "Doe" },
    maritalStatus: "single",
    executor: { name: "Exec Person", relationship: "friend", cityState: "Austin, TX" },
    residuaryType: "split",
    residuaryBeneficiaries: [
      { name: "Alice A", relationship: "sister", percentage: 50 },
      { name: "Bob B", relationship: "brother", percentage: 50 },
    ],
    ...over,
  };
}
const text = (a: WillAnswers) => {
  const w = generateWill(a);
  return w.articles.map((x) => x.heading + " " + x.content).join("\n");
};
const kid = (dob: string) => ({ name: "Kid", dateOfBirth: dob, relationship: "child" }) as unknown as WillAnswers["children"][number];

test("residuary alternate rule: each option changes the text, shown default included", () => {
  const person = { name: "Zed Z", relationship: "cousin" };
  const sp = text(base({ residuaryAlternateRule: "specific_person", residuaryAlternate: person }));
  assert.match(sp, /Zed Z/);
  assert.doesNotMatch(text(base({ residuaryAlternateRule: "split_among_others", residuaryAlternate: person })), /Zed Z/);
  assert.match(text(base({ residuaryAlternateRule: "their_children" })), /descendants, per stirpes/);
  // The dropdown shows split_among_others as default; unset must behave the same as shown.
  assert.match(text(base({ residuaryAlternateRule: undefined })), /divided equally among the surviving/);
});

test("residuary form stores the shown default and collects the named person", () => {
  const src = readFileSync("src/components/questionnaire/steps/ResiduaryEstate.tsx", "utf8");
  assert.match(src, /residuaryType: "split",\s*residuaryAlternateRule: "split_among_others"/);
  assert.match(src, /residuaryAlternateRule === "specific_person"/);
});

test("guardian and inheritance-age articles follow the children answer", () => {
  const g = { guardian: { name: "Pat Lee", relationship: "sister", cityState: "Dallas, TX" }, inheritanceAge: 25 };
  const noKids = text(base({ ...g, children: [] }));
  assert.doesNotMatch(noKids, /GUARDIAN OF MINOR CHILDREN/);
  assert.doesNotMatch(noKids, /MINOR BENEFICIARY PROVISIONS/);
  const adult = text(base({ ...g, children: [kid("1990-01-01")] }));
  assert.doesNotMatch(adult, /GUARDIAN OF MINOR CHILDREN/);
  const minorDob = `${new Date().getFullYear() - 5}-01-01`;
  const minor = text(base({ ...g, children: [kid(minorDob)] }));
  assert.match(minor, /GUARDIAN OF MINOR CHILDREN/);
  assert.match(minor, /MINOR BENEFICIARY PROVISIONS/);
  assert.match(text(base({ ...g, children: [kid("")] })), /GUARDIAN OF MINOR CHILDREN/);
});

test("Louisiana: same guardian and residuary alternate inputs reach the text", () => {
  const la = (o: Partial<WillAnswers>) => text(base({ state: "LA", ...o }));
  const g = { guardian: { name: "Pat Lee", relationship: "sister", cityState: "x" } };
  assert.doesNotMatch(la({ ...g, children: [] }), /tutor/);
  assert.match(la({ ...g, children: [kid("")] }), /tutor/);
  assert.match(la({ residuaryAlternateRule: "specific_person", residuaryAlternate: { name: "Zed Z", relationship: "x" } }), /Zed Z/);
});
