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
