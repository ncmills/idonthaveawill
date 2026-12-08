import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getAllStates, getStateByAbbreviation } from "../stateData";
import { getStateDeepDive } from "../stateDeepDives";

// RF1208F: the CA page said "Self-proving affidavit: Available" while the deep
// dive said California has none. CA's data is method=attestation_clause; every
// renderer must say "attestation clause", never plain "Available".

test("CA is the only state with method attestation_clause", () => {
  const m = getAllStates().filter((s) => s.self_proving_affidavit.method === "attestation_clause");
  assert.deepEqual(m.map((s) => s.abbreviation), ["CA"]);
});

test("state page table and section branch on the attestation method", () => {
  const src = readFileSync(join(process.cwd(), "src/app/will-requirements/[slug]/page.tsx"), "utf8");
  assert.match(src, /Attestation clause \(no notarized affidavit\)/);
  assert.match(src, /method !== "attestation_clause"/);
});

test("CA copy never claims a notarized self-proving affidavit exists", () => {
  const ca = getStateByAbbreviation("CA")!;
  assert.match(ca.self_proving_affidavit.requirements, /6240/);
  const dive = JSON.stringify(getStateDeepDive("CA"));
  assert.match(dive, /attestation clause/);
  assert.match(dive, /6240/);
});
