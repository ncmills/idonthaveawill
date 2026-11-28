// CONTROL IDHAW-WRONG-LAW-P0: the ten states confirmed wrong in REVIEW-1325/idhaw56.md
// section 2 each carry a correction notice with official statute links, and both
// per-state pages render it above the h1.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORRECTION_NOTICES } from "../correctionNotices";

const CONFIRMED = ["MO", "PA", "HI", "UT", "ME", "VT", "RI", "NE", "MA", "DC"];
const OFFICIAL = /^https:\/\/(revisor\.mo\.gov|www\.legis\.state\.pa\.us|data\.capitol\.hawaii\.gov|le\.utah\.gov|legislature\.maine\.gov|legislature\.vermont\.gov|webserver\.rilegislature\.gov|nebraskalegislature\.gov|malegislature\.gov|code\.dccouncil\.gov)\//;

test("every confirmed state has a notice with at least one official statute link", () => {
  for (const st of CONFIRMED) {
    const src = CORRECTION_NOTICES[st];
    assert.ok(src && src.length > 0, st);
    for (const s of src) {
      assert.match(s.url, OFFICIAL, `${st} ${s.citation}`);
      assert.ok(s.topic && s.citation, st);
    }
  }
});

test("notice states are real rows in the state data", () => {
  const rows = JSON.parse(readFileSync(new URL("../../../data/states/all_states.json", import.meta.url), "utf8"));
  const list = Array.isArray(rows) ? rows : rows.states;
  const abbrs = new Set(list.map((r: { abbreviation: string }) => r.abbreviation));
  for (const st of Object.keys(CORRECTION_NOTICES)) assert.ok(abbrs.has(st), st);
});

test("both per-state pages render the notice before the h1", () => {
  for (const p of ["../../app/will-requirements/[slug]/page.tsx", "../../app/estate-planning/[slug]/page.tsx"]) {
    const src = readFileSync(new URL(p, import.meta.url), "utf8");
    const notice = src.indexOf("<CorrectionNotice abbreviation={state.abbreviation}");
    assert.ok(notice > 0, p);
    assert.ok(notice < src.indexOf("<h1"), `${p}: notice above h1`);
  }
});
