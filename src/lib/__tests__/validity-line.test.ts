import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validityLine } from "../validityLine";
import { STATES_SLIM, getStateSlim } from "../stateDataClient";

const full: Array<{
  abbreviation: string;
  witness_requirements: { count: number };
  notarization: { required: boolean; alternative_to_witnesses?: boolean };
}> = JSON.parse(readFileSync(new URL("../../../data/states/all_states.json", import.meta.url), "utf8"));

test("LA (notarial testament) names the notary and two witnesses", () => {
  const line = validityLine(getStateSlim("LA")!);
  assert.match(line, /notary/);
  assert.match(line, /notary and 2 witnesses/);
});

test("CO says witnesses OR a notary acknowledgment, per its data", () => {
  const line = validityLine(getStateSlim("CO")!);
  assert.match(line, /2 witnesses, or acknowledge it before a notary instead/);
});

test("PA (no witnesses at execution) has no witness wording", () => {
  assert.equal(validityLine(getStateSlim("PA")!), "It becomes valid only after you sign it. Steps are below.");
});

test("all 51 jurisdictions: the line matches the master data", () => {
  assert.equal(full.length, 51);
  assert.equal(STATES_SLIM.length, 51);
  for (const m of full) {
    const s = getStateSlim(m.abbreviation)!;
    // slim must not drift from the master
    assert.equal(s.witnessCount, m.witness_requirements.count, m.abbreviation);
    assert.equal(s.notaryRequired, m.notarization.required, m.abbreviation);
    assert.equal(s.notaryAlternativeToWitnesses, m.notarization.alternative_to_witnesses === true, m.abbreviation);
    const line = validityLine(s);
    const n = m.witness_requirements.count;
    if (n > 0) assert.ok(line.includes(`${n} witnesses`), `${m.abbreviation}: ${line}`);
    else assert.ok(!/witness/.test(line), `${m.abbreviation}: ${line}`);
    assert.equal(/notary/.test(line), m.notarization.required || m.notarization.alternative_to_witnesses === true, `${m.abbreviation}: ${line}`);
  }
});

test("review page uses validityLine, not hand-written witness copy", () => {
  const src = readFileSync(new URL("../../app/review/page.tsx", import.meta.url), "utf8");
  assert.match(src, /validityLine\(/);
  assert.doesNotMatch(src, /valid only after you sign it with \$\{/);
});
