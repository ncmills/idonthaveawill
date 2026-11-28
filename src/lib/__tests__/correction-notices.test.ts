// IDHAW-WRONG-LAW-P0 (1): the correction notices stay valid, complete and wired in.
// Deliberately does not hard-code the list of states: SN removes a state when its correction lands.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORRECTION_NOTICES, GENERAL_NOTICE, noticeFor } from "../correctionNotices";

const rows: Array<{ abbreviation: string }> = JSON.parse(
  readFileSync(new URL("../../../data/states/all_states.json", import.meta.url), "utf8"),
);
const abbrs = rows.map((r) => r.abbreviation);

test("every notice key is a real state with a topic and well-formed https sources", () => {
  for (const [st, n] of Object.entries(CORRECTION_NOTICES)) {
    assert.ok(abbrs.includes(st), `${st} is not in all_states.json`);
    assert.ok(n.topic && n.topic.trim().length > 0, `${st}: empty topic`);
    assert.ok(n.sources.length >= 1, `${st}: no sources`);
    for (const s of n.sources) {
      assert.ok(s.label && s.label.trim().length > 0, `${st}: empty citation`);
      assert.ok(s.url.startsWith("https://"), `${st}: source url not https: ${s.url}`);
      assert.doesNotThrow(() => new URL(s.url), `${st}: bad url ${s.url}`);
    }
  }
});

test("noticeFor returns the specific notice for a listed state and the general one otherwise", () => {
  for (const st of Object.keys(CORRECTION_NOTICES)) assert.equal(noticeFor(st), CORRECTION_NOTICES[st]);
  const unlisted = abbrs.find((a) => !(a in CORRECTION_NOTICES));
  assert.ok(unlisted, "every state is listed; the general-notice path can no longer be exercised from data");
  assert.equal(noticeFor(unlisted!), GENERAL_NOTICE);
});

test("every state in the data gets a notice", () => {
  assert.ok(abbrs.length > 0);
  for (const a of abbrs) {
    const n = noticeFor(a);
    assert.ok(n, `${a}: no notice`);
    assert.ok(Array.isArray(n.sources), `${a}: notice has no sources array`);
  }
});

function read(p: string): string {
  return readFileSync(new URL(p, import.meta.url), "utf8");
}

test("will-requirements page renders the notice before the h1", () => {
  const src = read("../../app/will-requirements/[slug]/page.tsx");
  const call = src.indexOf("noticeFor(");
  const render = src.indexOf('data-testid="correction-notice"');
  const h1 = src.indexOf("<h1");
  assert.ok(call > 0, "noticeFor( call missing");
  assert.ok(render > 0, "correction-notice markup missing");
  assert.ok(h1 > 0);
  assert.ok(render < h1, "notice must render above the h1");
});

test("estate-planning page renders <CorrectionNotice> before the h1", () => {
  const src = read("../../app/estate-planning/[slug]/page.tsx");
  const notice = src.indexOf("<CorrectionNotice ");
  assert.ok(notice > 0, "<CorrectionNotice> missing");
  assert.ok(notice < src.indexOf("<h1"), "notice must render above the h1");
});

test("blog state posts put the notice HTML ahead of the body", () => {
  const src = read("../blog-posts.ts");
  const fn = src.indexOf("function correctionNoticeHtml");
  assert.ok(fn > 0, "correctionNoticeHtml missing");
  assert.ok(src.slice(fn).includes("noticeFor("), "correctionNoticeHtml no longer calls noticeFor");
  const m = src.match(/return\s+correctionNoticeHtml\(s\)\s*\+\s*generateStatePostBody\(s\)/);
  assert.ok(m, "generateStatePostContent no longer prepends the notice to the body");
  const body = src.indexOf("function generateStatePostBody");
  assert.ok(body > 0 && !src.slice(fn, body).includes("<h1"), "notice html must not contain an h1");
});
