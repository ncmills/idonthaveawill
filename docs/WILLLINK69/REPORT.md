# WILLLINK69 report

## Verdict
Ready. 17 citations that stood as plain text are now links. No visible word changes on any of the 51 state pages.
Of the 69 approved rows: 17 linked here, 51 were already linked on origin/main, 1 left out.
(The list was compared with an older checkout, `67fd22a`, not origin/main.)

Left out: Wisconsin "Remote witnesses", § 853.03(2)(c). The site cites § 853.03 with no subsection, so it is not the same section.
It already links to another official page for § 853.03.

## Read before release
1. Under each of the 17 new links the line "Official statute link coming; citation above is the section number." still shows.
   It is now untrue there. It stays because no word may change. Removing it under linked citations needs a yes.
2. Seven of the 17 sit on pages an earlier lane (LINKS2) judged wrong in their summary: GA 53-4-23, IN 29-1-5-3,
   IA 633.279, OK 54, OK 55, WV 41-1-3, WI 853.07. The commit names on `lane/willwords-apply` suggest it corrects them. Release it first or together.
3. CA (3), IL (2), NM (2) and NY (3) pages refuse this Mac. Those 10 addresses rest on Duet's CONFIRMED; we did not open them.
4. The approved Wisconsin § 853.07 address names 853.04. The page it returns does contain § 853.07.

## What changed
- `data/states/all_states.json`: 17 `statute_sources` entries with `on_citation: true`; pending marks cleared on states now fully linked.
- `src/app/will-requirements/[slug]/page.tsx` (`StatePage`): for `on_citation`, the citation itself is the link; new tab, `noopener noreferrer`.
- `src/lib/types.ts`: the `on_citation` field.
- `scripts/load-will-links.mjs`: also loads rows marked `link_approved`.
- `docs/DUETLAW1/matches.json`: the 17 rows marked `link_approved: CARD-1800-1228`; their verdicts are unchanged.
- `data/law-sources.json`: CA, IL, NY, NM addresses are read by hand by the monthly check.
- Tests: new `will-cite-links.test.ts`; `will-links-load.test.ts` has one new test, and its "held row stays unlinked" guard now allows owner-approved rows.

## Proof
| What | How | Result |
|---|---|---|
| Red first | new tests before the change | 3 new page tests and 1 new loader test failed |
| All 40 test files | tsx --test through `sandbox_run.py` (package.json has no test script) | 284 of 284 |
| Types | `tsc --noEmit` in the sandbox | clean |
| Data guards | validate-state-data, public-copy, privacy-claims, unsourced-facts, stale-datasets | pass |
| Text before and after | rendered all 51 pages at origin/main and after | 0 pages differ; 17 links added, 0 lost |
| Loader read-back | `load-will-links.mjs --verify` | 142 of 142 |
| Monthly check, GA IN IA WV WI | `check-law-sources.mjs` on a temp copy | 0 need action; WV 41-1-3 cannot be compared by script |

## Not done or not verified
- No site build, no browser look, nothing pushed or live.
- Tests were not run on this branch merged with `lane/willwords-apply` (auto mode blocked my attempt). `git merge-tree` reports no conflict.
- The monthly check's baseline was not updated.

## Integrator steps
1. Review `git diff origin/main`.
2. Merge (with `lane/willwords-apply` if releasing together), run the tests and `python3 ~/engine/scripts/site_build.py`.
3. On the Mac: `node scripts/check-law-sources.mjs --update`, commit the baseline.
4. Release the usual way. Undo: `git revert` this branch's commits.
