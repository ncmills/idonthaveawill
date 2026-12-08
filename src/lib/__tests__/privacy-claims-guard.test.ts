import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { scan } from "../../../scripts/check-privacy-claims.mjs";

const repo = fileURLToPath(new URL("../../../", import.meta.url));

test("real copy makes none of the false privacy claims", () => {
  assert.deepEqual(scan(repo), []);
});

test("guard fails (negative test) on each false claim", () => {
  for (const c of ["Your data never leaves your browser", "Nothing is sent to a server", "nothing stored on our servers", "no data stored", "0 Data on our servers", "We do not collect, store, transmit"]) {
    const root = mkdtempSync(join(tmpdir(), "privg-"));
    mkdirSync(join(root, "src/app"), { recursive: true });
    writeFileSync(join(root, "src/app/page.tsx"), `export default () => <p>${c}</p>;`);
    assert.ok(scan(root).length > 0, c);
  }
});
