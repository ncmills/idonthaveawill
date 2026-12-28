// IW-09: renouncing a Kentucky will is KRS 392.080; 392.020 is the surviving spouse's interest
// (apps.legislature.ky.gov, chapter 392, read 2026-12-28). Run: npx tsx --test src/lib/__tests__/ky-renunciation-cite.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { getStateByAbbreviation } from "../stateData";

const KY = getStateByAbbreviation("KY")!;

test("renunciation is cited to KRS 392.080, with its official link", () => {
  const cite = "KRS 392.080 (Renunciation by surviving spouse)";
  assert.ok(KY.statute_citations.includes(cite));
  assert.ok(!KY.statute_citations.includes("KRS 392.020 (Renunciation by surviving spouse)"));
  assert.equal(KY.statute_sources!.find((s) => s.citation === cite)?.url,
    "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=36181");
  assert.match(KY.special_provisions, /renounce the will and take a statutory share \(KRS 392\.020, 392\.080\)/);
});
