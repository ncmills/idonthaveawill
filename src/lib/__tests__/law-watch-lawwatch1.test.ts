// LAWWATCH1: a source the runner cannot reach is read from the Mac, not failed on GitHub; January flags
// year-fixed addresses without failing; a watchdog alerts when the monthly check has not run for 35 days.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const checker = join(root, "scripts/check-law-sources.mjs");
const watchdog = join(root, "scripts/check-law-run-age.mjs");

const runNode = (file: string, args: string[], env: Record<string, string> = {}) =>
  new Promise<{ code: number; out: string }>((done) =>
    execFile("node", [file, ...args], { env: { ...process.env, GITHUB_ACTIONS: "", ...env } }, (e, out) =>
      done({ code: e ? Number(e.code) : 0, out: String(out) })));

const serve = async (handler: (req: IncomingMessage, res: ServerResponse) => void) => {
  const server = createServer(handler);
  await new Promise<void>((ok) => server.listen(0, ok));
  return { server, base: `http://127.0.0.1:${(server.address() as { port: number }).port}` };
};

test("a source the runner cannot reach is read from the Mac, not failed on GitHub", async () => {
  let hits = 0;
  const { server, base } = await serve((_q, s) => {
    hits++;
    s.writeHead(200, { "content-type": "text/html" });
    s.end("<p>Section 12-3 two witnesses.</p>");
  });
  const dir = mkdtempSync(join(tmpdir(), "law-mac-"));
  const list = join(dir, "list.json"), seen = join(dir, "seen.json"), states = join(dir, "states.json"), mac = join(dir, "mac.json");
  writeFileSync(list, JSON.stringify([{ id: "wi", url: `${base}/wi`, script: "yes", mustContain: ["12-3"] }]));
  writeFileSync(states, "[]");
  writeFileSync(mac, JSON.stringify([`${base}/wi`]));
  const args = ["--sources", list, "--states", states, "--baseline", seen, "--mac", mac];
  try {
    const onRunner = await runNode(checker, args, { GITHUB_ACTIONS: "true" });
    assert.equal(onRunner.code, 0, onRunner.out);
    assert.match(onRunner.out, /READ FROM THE MAC wi/);
    assert.equal(hits, 0, "the runner must not fetch a Mac-read source");
    const onMac = await runNode(checker, args, {});
    assert.equal(onMac.code, 0, onMac.out);
    assert.match(onMac.out, /NEW wi/);
    // A NEW page is requested twice on purpose (the same-on-every-request re-check), so count >= 1.
    assert.ok(hits > 0, "the Mac still fetches it");
  } finally {
    server.close();
  }
});

test("in January an address that names last year is flagged to be looked at, and never fails the job", async () => {
  const { server, base } = await serve((_q, s) => {
    s.writeHead(200, { "content-type": "text/html" });
    s.end("<p>Section 12-3 two witnesses.</p>");
  });
  const dir = mkdtempSync(join(tmpdir(), "law-year-"));
  const list = join(dir, "list.json"), states = join(dir, "states.json"), seen = join(dir, "seen.json");
  writeFileSync(list, JSON.stringify([{ id: "ia", url: `${base}/docs/2026/633.pdf`, script: "yes", mustContain: ["12-3"] }]));
  writeFileSync(states, "[]");
  const args = ["--sources", list, "--states", states, "--baseline", seen];
  try {
    const jan = await runNode(checker, [...args, "--today", "2027-01-05"]);
    assert.equal(jan.code, 0, jan.out);
    assert.match(jan.out, /YEAR-FIXED ia: .*2026/);
    const dec = await runNode(checker, [...args, "--today", "2026-12-28"]);
    assert.equal(dec.code, 0, dec.out);
    assert.doesNotMatch(dec.out, /YEAR-FIXED/);
    const feb = await runNode(checker, [...args, "--today", "2027-02-05"]);
    assert.doesNotMatch(feb.out, /YEAR-FIXED/);
  } finally {
    server.close();
  }
});

test("the watchdog fails when the monthly check has not run for 35 days or has never run", async () => {
  const dir = mkdtempSync(join(tmpdir(), "law-age-"));
  const runs = join(dir, "runs.json");
  writeFileSync(runs, JSON.stringify([{ createdAt: "2026-12-28T10:11:00Z" }]));
  const fresh = await runNode(watchdog, [runs, "--today", "2027-01-30"]);
  assert.equal(fresh.code, 0, fresh.out);
  const stale = await runNode(watchdog, [runs, "--today", "2027-02-05"]);
  assert.equal(stale.code, 1, stale.out);
  assert.match(stale.out, /not run for 39 days/);
  writeFileSync(runs, "[]");
  const never = await runNode(watchdog, [runs, "--today", "2027-01-30"]);
  assert.equal(never.code, 1, never.out);
  assert.match(never.out, /no run/);
});
