// WILLLINK69 (CARD-1800-1228): a citation that stood as plain text is itself the link. No word on the page changes.
import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getAllStates } from "../stateData";
import { stateToSlug } from "../stateSlugs";
import lawSources from "../../../data/law-sources.json";

(globalThis as unknown as { React: typeof React }).React = React;

const LEG = "https://leginfo.legislature.ca.gov/faces/";
const ILGA = "https://www.ilga.gov/legislation/ILCS/details?MajorTopic=&Chapter=&ActName=Probate%20Act%20of%201975.&ActID=2104&ChapterID=60&ChapAct=755+ILCS+5%2F&";
const NM = "https://nmonesource.com/nmos/nmsa-unanno/en/18546/1/document.do";
const NYS = "https://www.nysenate.gov/legislation/laws/";
const OK = "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os84.pdf";

// State, the citation exactly as the page prints it, the address of the approved row.
const LINKS: [string, string, string][] = [
  ["CA", "Cal. Prob. Code 6110 (Witnessed wills; execution requirements)", LEG + "codes_displaySection.xhtml?sectionNum=6110.&lawCode=PROB"],
  ["CA", "Cal. Prob. Code 6111 (Holographic wills)", LEG + "codes_displayText.xhtml?lawCode=PROB&division=6.&title=&part=1.&chapter=2.&article="],
  ["CA", "Cal. Prob. Code 6112 (Witnesses; interested witnesses)", LEG + "codes_displaySection.xhtml?lawCode=PROB&sectionNum=6112"],
  ["IL", "755 ILCS 5/4-6 (Interested witnesses)", ILGA + "SeqStart=5500000&SeqEnd=7000000"],
  ["IL", "755 ILCS 5/6-4 (Self-proved wills)", ILGA + "SeqStart=8200000&SeqEnd=10400000"],
  ["NM", "NMSA 45-2-502 (Execution; witnessed wills)", NM],
  ["NM", "NMSA 45-2-504 (Self-proved will)", NM],
  ["NY", "EPTL § 3-2.1 (Execution and attestation of wills)", NYS + "EPT/3-2.1"],
  ["NY", "EPTL § 3-3.2 (Interested witnesses)", NYS + "EPT/3-3.2"],
  ["NY", "SCPA § 1406 (Proof of wills)", NYS + "SCP/1406"],
];

// Held (WILLLINK2): each stands beside a summary judged wrong. Link them in the release that carries the approved will words.
const HELD: [string, string][] = [
  ["GA", "O.C.G.A. § 53-4-23 (Interested witnesses)"],
  ["IN", "IC 29-1-5-3 (Execution of wills)"],
  ["IA", "Iowa Code § 633.279 (Execution of wills; self-proving)"],
  ["OK", "84 Okla. Stat. § 54 (Holographic wills)"],
  ["OK", "84 Okla. Stat. § 55 (Execution of attested wills)"],
  ["WV", "W. Va. Code § 41-1-3 (Execution of wills)"],
  ["WI", "Wis. Stat. § 853.07 (Interested witnesses)"],
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const visible = (html: string) => html.replace(/<[^>]*>/g, "");

async function page(state: string) {
  const { default: Page } = await import("../../app/will-requirements/[slug]/page");
  return renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: stateToSlug(state) }) }));
}

test("each approved citation is itself a link that opens like the other law links", async () => {
  for (const [abbr, cite, url] of LINKS) {
    const html = await page(getAllStates().find((s) => s.abbreviation === abbr)!.state);
    const a = `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="text-[var(--color-brand)] underline">${esc(cite)}</a>`;
    assert.ok(html.includes(a), `${abbr} ${cite}`);
  }
});

test("no citation beside a summary judged wrong is linked yet", () => {
  for (const [abbr, cite] of HELD) {
    const state = getAllStates().find((s) => s.abbreviation === abbr)!;
    assert.ok(state.statute_citations.includes(cite), `${abbr} ${cite}`);
    assert.ok(!state.statute_sources?.some((s) => s.citation === cite), `${abbr} ${cite}`);
  }
});

test("linking a citation changes no visible word on its page", async () => {
  for (const abbr of new Set(LINKS.map((l) => l[0]))) {
    const state = getAllStates().find((s) => s.abbreviation === abbr)!;
    const after = visible(await page(state.state));
    const all = state.statute_sources ?? [];
    state.statute_sources = all.filter((s) => !s.on_citation);
    try {
      assert.ok(state.statute_sources.length < all.length, `${abbr} has a citation link to remove`);
      assert.equal(after, visible(await page(state.state)), abbr);
    } finally {
      state.statute_sources = all;
    }
  }
});

test("sites that refuse this Mac are marked for reading by hand, so the monthly check does not fail on them", () => {
  const byHand = (lawSources as { covers?: string }[]).flatMap((s) => (s.covers ? [s.covers] : []));
  for (const [abbr, cite, url] of LINKS.filter(([a]) => ["CA", "IL", "NY", "NM"].includes(a))) {
    assert.ok(byHand.some((c) => url.startsWith(c)), `${abbr} ${cite}`);
  }
});
