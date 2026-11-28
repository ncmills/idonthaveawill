// IDHAW-53 (ruling SWEEP-1420-SAT (2)): legal-data age limits at their boundaries.
// Runs the real guard / listing scripts against fixtures with a pinned NOW.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NOW = "2026-11-28";
const dir = mkdtempSync(join(tmpdir(), "idhaw-limits-"));

type Row = Record<string, unknown>;
function row(extra: Row): Row {
  return {
    state: "Testland",
    abbreviation: "TL",
    statute_citations: ["T.C. 1-1"],
    statute_sources: [{ citation: "T.C. 1-1", url: "https://law.example.gov/1-1" }],
    last_researched: "2026-11-01",
    ...extra,
  };
}
let n = 0;
function run(script: string, rows: Row[], args: string[] = []) {
  const file = join(dir, `f${n++}.json`);
  writeFileSync(file, JSON.stringify(rows));
  const r = spawnSync(process.execPath, [join("scripts", script), ...args], {
    env: { ...process.env, DATA_FILE: file, NOW },
    encoding: "utf8",
  });
  return { code: r.status, out: r.stdout + r.stderr, stdout: r.stdout };
}
const pendingRow = (since: string) =>
  row({ statute_sources: [], sourcePendingSince: since });

// 2025-11-28 -> 365 days before NOW; 2025-11-27 -> 366.
test("stale guard: statute row at 365 days passes", () => {
  const r = run("check-stale-datasets.mjs", [row({ last_researched: "2025-11-28" })]);
  assert.equal(r.code, 0, r.out);
});
test("stale guard: statute row at 366 days fails", () => {
  const r = run("check-stale-datasets.mjs", [row({ last_researched: "2025-11-27" })]);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /366 days old \(max 365\)/);
});

// 2026-09-29 -> 60 days; 2026-09-28 -> 61.
test("unsourced guard: pending link at 60 days passes", () => {
  const r = run("check-unsourced-facts.mjs", [pendingRow("2026-09-29")]);
  assert.equal(r.code, 0, r.out);
});
test("unsourced guard: pending link at 61 days fails", () => {
  const r = run("check-unsourced-facts.mjs", [pendingRow("2026-09-28")]);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /61 days old \(max 60\)/);
});

type Due = { statute: { state: string }[]; pending: { state: string; citations: string[] }[] };
const due = (rows: Row[]): Due => JSON.parse(run("list-research-due.mjs", rows, ["--json"]).stdout);

// 2026-07-03 -> 148 days; 2026-07-02 -> 149.
test("research-due: statute row at 148 days not listed, 149 listed", () => {
  assert.equal(due([row({ last_researched: "2026-07-03" })]).statute.length, 0);
  const d = due([row({ last_researched: "2026-07-02" })]);
  assert.deepEqual(d.statute.map((s) => s.state), ["TL"]);
});
// 2026-10-31 -> 28 days; 2026-10-30 -> 29.
test("research-due: pending link at 28 days not listed, 29 listed with its citations", () => {
  assert.equal(due([pendingRow("2026-10-31")]).pending.length, 0);
  const d = due([pendingRow("2026-10-30")]);
  assert.deepEqual(d.pending.map((p) => [p.state, p.citations]), [["TL", ["T.C. 1-1"]]]);
});
test("research-due: markdown body names the issue sections", () => {
  const r = run("list-research-due.mjs", [row({ last_researched: "2026-07-02" })]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.stdout, /## Statute rows older than 148 days \(1\)/);
  assert.match(r.stdout, /- \[ \] TL: last researched 2026-07-02 \(149 days; build fails in 217 days\)/);
  assert.match(r.stdout, /## Pending official links older than 28 days \(0\)/);
});
