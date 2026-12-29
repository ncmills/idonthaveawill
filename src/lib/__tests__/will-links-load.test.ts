// DUETLAW1: official links load from a checked list; only checked "use" rows ever reach a page.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const script = join(root, "scripts/load-will-links.mjs");

const state = (abbr: string, cites: string[], extra: object = {}) =>
  ({ abbreviation: abbr, statute_citations: cites, sourcePendingSince: "2026-11-27", ...extra });
const row = (abbr: string, section: string, link: string | null, over: object = {}) =>
  ({ abbr, section, link, verdict: "use", duet_status: "CONFIRMED", duet_checked: "2026-12-26", checked_today: "2026-12-28", ...over });

function fixture(data: unknown, rows: unknown) {
  const dir = mkdtempSync(join(tmpdir(), "will-links-"));
  const d = join(dir, "data.json"), m = join(dir, "matches.json"), b = join(dir, "backup");
  writeFileSync(d, JSON.stringify(data, null, 2) + "\n");
  writeFileSync(m, JSON.stringify(rows));
  const run = (...args: string[]) => spawnSync("node", [script, "--data", d, "--matches", m, "--backup", b, ...args], { encoding: "utf8" });
  const read = () => JSON.parse(readFileSync(d, "utf8"));
  return { d, m, b, run, read };
}

test("loads only checked rows, refuses a row with no source, and keeps the pending mark until all are linked", () => {
  const f = fixture(
    [state("AA", ["S 1", "S 2", "S 3", "S 4"]), state("BB", ["T 1"])],
    [
      row("AA", "S 1", "https://law.example.gov/1"),
      row("AA", "S 2", null),
      row("AA", "S 3", "https://law.example.gov/3", { verdict: "summary-wrong" }),
      row("AA", "S 4", "https://law.example.gov/4", { duet_status: "PARTLY CONFIRMED" }),
      row("BB", "T 1", "https://law.example.gov/t1"),
    ],
  );
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /refused: AA S 2: no source link/);
  assert.match(r.stdout, /refused: AA S 4: not CONFIRMED/);
  const [aa, bb] = f.read();
  assert.deepEqual(aa.statute_sources, [{ citation: "S 1", url: "https://law.example.gov/1", checked: "2026-12-28" }]);
  assert.equal(aa.sourcePendingSince, "2026-11-27");
  assert.equal(bb.sourcePendingSince, undefined);
});

test("a second load adds nothing; a changed link keeps the old one; the backup restores the file", () => {
  const f = fixture([state("AA", ["S 1", "S 2"])], [row("AA", "S 1", "https://law.example.gov/1")]);
  const before = readFileSync(f.d, "utf8");
  assert.equal(f.run().status, 0);
  const once = readFileSync(f.d, "utf8");
  const [bak] = readdirSync(f.b);
  assert.equal(readFileSync(join(f.b, bak), "utf8"), before);
  assert.match(f.run().stdout, /added 0, changed 0/);
  assert.equal(readFileSync(f.d, "utf8"), once);
  assert.equal(readdirSync(f.b).length, 1);
  writeFileSync(f.m, JSON.stringify([row("AA", "S 1", "https://law.example.gov/new", { checked_today: "2027-01-02" })]));
  assert.match(f.run().stdout, /added 0, changed 1/);
  const s = f.read()[0].statute_sources;
  assert.equal(s.length, 1);
  assert.equal(s[0].url, "https://law.example.gov/new");
  assert.deepEqual(s[0].history, [{ url: "https://law.example.gov/1", checked: "2026-12-28", replaced: "2027-01-02" }]);
});

test("a row we checked against the official page ourselves loads without a Duet row, and says so", () => {
  const f = fixture(
    [state("AA", ["S 1", "S 2"])],
    [
      row("AA", "S 1", "https://law.example.gov/1", { duet_status: null, duet_checked: null, checked_status: "CONFIRMED", checked_by: "LINKS2" }),
      row("AA", "S 2", "https://law.example.gov/2", { duet_status: null, checked_status: "PARTLY CONFIRMED", checked_by: "LINKS2" }),
    ],
  );
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /added 1, .*refused 1/);
  assert.deepEqual(f.read()[0].statute_sources.map((s: { citation: string }) => s.citation), ["S 1"]);
});

test("--verify fails when a loaded cell differs from its file", () => {
  const f = fixture([state("AA", ["S 1", "S 2"])], [row("AA", "S 1", "https://law.example.gov/1")]);
  f.run();
  assert.equal(f.run("--verify").status, 0);
  const d = f.read();
  d[0].statute_sources[0].checked = "2020-01-01";
  writeFileSync(f.d, JSON.stringify(d));
  assert.equal(f.run("--verify").status, 1);
});

test("a row the owner approved loads as a link on the citation itself; without approval it stays out", () => {
  const f = fixture(
    [state("AA", ["S 1", "S 2"])],
    [
      row("AA", "S 1", "https://law.example.gov/1", { verdict: "not-measured", checked_today: null, link_approved: "CARD-1" }),
      row("AA", "S 2", "https://law.example.gov/2", { verdict: "summary-wrong" }),
    ],
  );
  assert.equal(f.run().status, 0);
  assert.deepEqual(f.read()[0].statute_sources, [{ citation: "S 1", url: "https://law.example.gov/1", checked: "2026-12-26", on_citation: true }]);
  assert.equal(f.run("--verify").status, 0);
});

test("the site's data matches the checked list, and no held link is shown", () => {
  execFileSync("node", [script, "--verify"], { cwd: root });
  const rows = JSON.parse(readFileSync(join(root, "docs/DUETLAW1/matches.json"), "utf8"));
  const data = JSON.parse(readFileSync(join(root, "data/states/all_states.json"), "utf8"));
  for (const r of rows.filter((x: { verdict: string; link_approved?: string }) => x.verdict !== "use" && !x.link_approved)) {
    const st = data.find((s: { abbreviation: string }) => s.abbreviation === r.abbr);
    assert.ok(!st.statute_sources?.some((s: { citation: string }) => s.citation === r.section), `${r.abbr} ${r.section} must stay unlinked`);
  }
  for (const st of data) {
    const linked = new Set((st.statute_sources ?? []).map((s: { citation: string }) => s.citation));
    if (st.statute_citations.every((c: string) => linked.has(c))) assert.equal(st.sourcePendingSince, undefined, `${st.abbreviation} is fully linked`);
  }
});
