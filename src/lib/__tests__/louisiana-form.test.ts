import test from "node:test";
import assert from "node:assert/strict";
import { generateWill } from "../willGenerator";
import { EMPTY_ANSWERS } from "../types";
import type { WillAnswers } from "../types";

// IDHAW-P0 r3: La. C.C. art. 1576 (Acts 2025, No. 30) requires the notarial testament to be written,
// dated, executed before a notary and two witnesses, and signed by testator, witnesses and notary;
// the signature may appear anywhere (1576(B)); arts. 1577-1578 (signing each page) are repealed.
// The generated form must not require page-by-page signing, and the notary and witnesses must not
// attest to steps the checklist no longer tells the user to take.
const la: WillAnswers = {
  ...EMPTY_ANSWERS,
  state: "LA",
  fullName: { first: "Alex", middle: "", last: "Boudreaux" },
  city: "Baton Rouge",
  county: "East Baton Rouge",
  dateOfBirth: "1980-01-01",
  maritalStatus: "single",
  hasChildren: false,
  executor: { name: "Pat Lee", relationship: "sister", cityState: "Baton Rouge, LA" },
  alternateExecutor: { name: "", relationship: "", cityState: "" },
  hasSpecificBequests: false,
  residuaryType: "single",
  residuaryBeneficiaries: [{ name: "Pat Lee", relationship: "sister", percentage: 100 }],
};

test("LA form neither requires nor attests page-by-page signing or a reading aloud", () => {
  const w = generateWill(la) as unknown as Record<string, unknown>;
  const all = JSON.stringify(w);
  assert.ok(all.includes("Thus done and signed by the Testator"), "positive control: LA testimonium present");
  for (const bad of ["each other separate page", "must also initial", "read aloud", "art. 1577", "art. 1578"]) {
    assert.ok(!all.includes(bad), `LA form still contains: ${bad}`);
  }
});
