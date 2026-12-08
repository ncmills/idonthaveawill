import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { scan } from "../../../scripts/check-public-copy.mjs";
import { electronicWillStatus } from "../ewillStatus";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

function fixture(body: string): string {
  const root = mkdtempSync(join(tmpdir(), "copyguard-"));
  mkdirSync(join(root, "src/app"), { recursive: true });
  writeFileSync(join(root, "src/app/page.tsx"), body);
  return root;
}

test("guard: the real site copy is clean", () => {
  assert.deepEqual(scan(join(__dirname, "../../..")), []);
});

test("guard fails (negative test) on each banned word", () => {
  for (const w of ["Subscribe now", "billing portal", "Upgrade to Pro", "premium", "Pro plan", "Checkout", "lorem ipsum", "LAND HERE", "TODO fix", "a placeholder"]) {
    assert.ok(scan(fixture(`export default () => <p>${w}</p>;`)).length > 0, w);
  }
});

test("guard ignores code-only uses (placeholder attribute, /api/subscribe, comments)", () => {
  const body = `// TODO nothing\nexport default () => <input placeholder="you@x.com" onClick={() => fetch("/api/subscribe")} />;`;
  assert.deepEqual(scan(fixture(body)), []);
});

// One state-rules source: the slim file the pages read must agree with the full file.
const full: Array<{ abbreviation: string; holographic_wills: { recognized: boolean }; electronic_wills: { recognized: boolean; effective_date?: string | null } }> =
  JSON.parse(readFileSync(join(__dirname, "../../../data/states/all_states.json"), "utf8"));
const slim: Array<{ abbreviation: string; holographicRecognized: boolean }> =
  JSON.parse(readFileSync(join(__dirname, "../../../data/states/all_states_slim.json"), "utf8"));

test("state data: slim holographic flag equals full for every state", () => {
  for (const f of full) {
    const s = slim.find((x) => x.abbreviation === f.abbreviation);
    assert.ok(s, f.abbreviation);
    assert.equal(s!.holographicRecognized, f.holographic_wills.recognized, f.abbreviation);
  }
});

test("state data: NY and MD are not ordinary-holographic; NY e-wills are enacted, not in effect", () => {
  const get = (a: string) => full.find((x) => x.abbreviation === a)!;
  assert.equal(get("NY").holographic_wills.recognized, false);
  assert.equal(get("MD").holographic_wills.recognized, false);
  assert.equal(electronicWillStatus(get("NY").electronic_wills, Date.parse("2026-12-08")), "enacted_pending");
});
