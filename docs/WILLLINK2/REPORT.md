# WILLLINK2 report

## Verdict
Ready. 10 new citation links remain against origin/main (88a272e): CA 3, IL 2, NM 2, NY 3. No visible word changes.

## Held for a later release, with the approved will words
GA § 53-4-23, IN § 29-1-5-3, IA § 633.279, OK § 54, OK § 55, WV § 41-1-3, WI § 853.07.
Their addresses stay in `docs/DUETLAW1/matches.json`, marked `link_held`. To release: change `link_held` back to
`"link_approved": "CARD-1800-1228"`, run `node scripts/load-will-links.mjs`, move them back into `LINKS` in the test.
Approved Wisconsin address names 853.04, though the page returned holds § 853.07: look at it before release.

## The 10 kept links
The four states' sites refuse this Mac, so we opened none of them. No person's reading is recorded. Each rests on
Duet's CONFIRMED row, which gives this exact address and section number (`~/ops/duet-results-2026-12-27/`).

| Link | Duet date | Address itself names the section |
|---|---|---|
| CA 6110 | 2026-12-26 | yes |
| CA 6111 | 2026-12-26 | no, chapter 2 page |
| CA 6112 | 2026-12-26 | yes |
| IL 5/4-6 | 2026-12-26 | no, range of sections |
| IL 5/6-4 | 2026-12-26 | no, range of sections |
| NM 45-2-502 | 2026-12-27 | no, whole chapter document |
| NM 45-2-504 | 2026-12-27 | no, whole chapter document |
| NY EPTL 3-2.1 | 2026-12-26 | yes |
| NY EPTL 3-3.2 | 2026-12-26 | yes |
| NY SCPA 1406 | 2026-12-26 | yes |

## What changed
- `data/states/all_states.json`: GA, IN, IA, OK, WV, WI are back to origin/main exactly (IN, IA, WI pending dates return).
- `docs/DUETLAW1/matches.json`: the 7 rows marked `link_held`.
- `src/lib/__tests__/will-cite-links.test.ts`: 10 links; new test that the 7 stay unlinked (failed on the old data).

## Proof
- All 40 test files in the engine sandbox: 285 of 285. `tsc --noEmit`: clean.
- Data guards (state data, public copy, privacy claims, unsourced facts, stale datasets): pass.
- `load-will-links.mjs --verify`: 135 of 135.
- origin/main is already contained in the branch (nothing to merge).

## Not done
- No build, no browser look, nothing pushed. `check-law-sources --update` not run: no guard asked for it.
- "Official statute link coming" still shows under the 10 new links; removing it is a wording change.

## Integrator steps
Review `git diff origin/main`, run the site build, release the usual way. Undo: `git revert` the branch commits.
