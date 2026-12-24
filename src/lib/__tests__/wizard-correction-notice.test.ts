// 10/L0: the correction notice shows where the will is made (review step, beside the download button).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// tsx compiles JSX with the classic runtime here, so the components need a global React.
(globalThis as unknown as { React: typeof React }).React = React;
const html = async (abbr?: string) => {
  const { default: StateNotice } = await import("../../components/will/StateNotice");
  return renderToStaticMarkup(React.createElement(StateNotice, { stateAbbr: abbr }));
};

test("review step shows the owner wording, exactly", async () => {
  const mod = await import("../../components/will/StateNotice");
  assert.equal(mod.WILL_REVIEW_NOTICE.lead, "We are checking our state rules.");
  assert.equal(
    mod.WILL_REVIEW_NOTICE.sentence,
    "We are checking each state's will requirements against the official statutes. Check your state's official statute before you rely on this will.",
  );
  const h = await html("TX");
  assert.match(h, /role="note"/);
  assert.match(h, /<strong>We are checking our state rules\.<\/strong>/);
  assert.ok(h.includes("We are checking each state&#x27;s will requirements against the official statutes. Check your state&#x27;s official statute before you rely on this will."));
  assert.doesNotMatch(h, /We are checking this page|every state page/);
  assert.doesNotMatch(h, /<a /);
});

test("state-page notice strings are unchanged", async () => {
  const { noticeFor, noticeLead, noticeSentence } = await import("../correctionNotices");
  const n = noticeFor("TX");
  assert.equal(noticeLead(n), "We are checking this page.");
  assert.equal(
    noticeSentence(n, "Texas"),
    "We are checking every state page against the official statutes. Check your state's official statute before relying on this page.",
  );
  const listed = { topic: "witnesses", sources: [] };
  assert.equal(noticeLead(listed), "We are correcting this page.");
  assert.equal(
    noticeSentence(listed, "Texas"),
    "Part of what it says about witnesses in Texas may be wrong. Check the official statute before relying on it:",
  );
});

test("no state chosen: nothing is shown", async () => {
  assert.equal(await html(undefined), "");
});

test("the review page renders the notice right after the download row, for the chosen state", () => {
  const src = readFileSync(new URL("../../app/review/page.tsx", import.meta.url), "utf8");
  const dl = src.indexOf("<DownloadButton");
  const notice = src.indexOf("<StateNotice stateAbbr={answers?.state} />");
  assert.ok(dl > 0 && notice > dl, "StateNotice must follow DownloadButton on the review page");
  assert.ok(src.slice(dl, notice).length < 200, "notice must sit directly beside the download row");
});
