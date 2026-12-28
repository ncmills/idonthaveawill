// DUETLAW1: the monthly source check flags changed, unreadable and by-hand sources and never edits law data.
import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const script = join(root, "scripts/check-law-sources.mjs");

test("flags changed, unreadable, refused and by-hand sources; fails only on changed or unfetched ones", async () => {
  const pages: Record<string, string> = { "/a": "<p>Section 12-3 two witnesses. December 1, 2026</p>", "/shell": "<p>Loading</p>" };
  const wide = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("Section 12-3 wide", "utf16le")]);
  let hits = 0;
  const server = createServer((q, s) => {
    const body = q.url === "/clock" ? `Section 12-3 stamp ${hits++}` : q.url === "/wide" ? wide : q.url === "/dash" ? "Section 12&ndash;3" : pages[q.url!];
    s.writeHead(body ? 200 : 403, { "content-type": "text/html" });
    s.end(body ?? "no");
  });
  await new Promise<void>((ok) => server.listen(0, ok));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const dir = mkdtempSync(join(tmpdir(), "law-sources-"));
  const list = join(dir, "list.json"), seen = join(dir, "seen.json"), states = join(dir, "states.json");
  writeFileSync(list, JSON.stringify([
    { id: "a", url: `${base}/a`, script: "yes", mustContain: ["12-3"] },
    { id: "shell", url: `${base}/shell`, script: "partly", mustContain: ["12-3"] },
    { id: "hand", url: `${base}/a`, script: "no" },
    { id: "clock", url: `${base}/clock`, script: "yes" },
    { id: "wide", url: `${base}/wide`, script: "yes", mustContain: ["12-3"] },
    { id: "dash", url: `${base}/dash`, script: "yes", mustContain: ["12-3"] },
  ]));
  writeFileSync(states, JSON.stringify([{ abbreviation: "ZZ", statute_sources: [{ citation: "S 9-9", url: `${base}/covered/x`, checked: "2026-12-28" }] }]));
  const l = JSON.parse(readFileSync(list, "utf8"));
  writeFileSync(list, JSON.stringify([...l, { id: "cov", url: `${base}/covered`, covers: `${base}/covered`, script: "no" }]));
  const run = (...args: string[]) => new Promise<{ code: number; out: string }>((done) =>
    execFile("node", [script, "--sources", list, "--states", states, "--baseline", seen, ...args], (e, out) => done({ code: e ? Number(e.code) : 0, out })));
  try {
    const first = await run("--update");
    assert.equal(first.code, 0, first.out);
    assert.match(first.out, /CANNOT READ shell/);
    assert.match(first.out, /NEW wide/);
    assert.match(first.out, /NEW dash/);
    assert.match(first.out, /BY HAND hand/);
    assert.match(first.out, /BY HAND cov/);
    assert.doesNotMatch(first.out, /ZZ S 9-9/);
    pages["/a"] = "<p>Section 12-3 two witnesses. January 1, 2027</p>";
    const again = await run();
    assert.match(again.out, /unchanged a/);
    assert.match(again.out, /CANNOT READ clock: .*every request/);
    assert.equal(again.code, 0, again.out);
    pages["/a"] = "<p>Section 12-3 three witnesses.</p>";
    const changed = await run();
    assert.equal(changed.code, 1);
    assert.match(changed.out, /CHANGED a/);
    assert.match(readFileSync(seen, "utf8"), /"a"/);
    delete pages["/a"];
    const gone = await run();
    assert.equal(gone.code, 1);
    assert.match(gone.out, /FAILED a: .*403/);
  } finally {
    server.close();
  }
});
