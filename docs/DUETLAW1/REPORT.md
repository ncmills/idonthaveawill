# DUETLAW1 report

## Verdict
4 of the 45 pending state pages can be filled (KY, NV, PA, NC); 41 still fail the 27 January 2027 date check. 49 official links are loaded on this branch. Nothing is pushed, merged or live. The live pages also state some law wrongly or leave out a requirement: see `~/ops/ctl-out/hour/DUETLAW1.md`, which Control needs first. That file also lists every link still missing and why.

Set 1: **loaded** (on the branch). Refresh: **waiting** (runs on a schedule only after a push). Not "done": no independent check yet.

## What changed
| File | What |
|---|---|
| `data/states/all_states.json` | 49 `statute_sources` entries (citation, url, checked); `sourcePendingSince` removed from KY, NV, NC, PA. No summary wording changed. |
| `scripts/load-will-links.mjs` | New. Loads only rows marked `use` and CONFIRMED with an https link; keyed state + citation; old link kept in `history`; dated copy before any change; `--verify` reads every row back. |
| `scripts/check-law-sources.mjs`, `data/law-sources.json`, `data/law-sources-seen.json` | New. Monthly watch of the 12 refresh-sheet sources, 2 by-hand entries, and the loaded links. Reports only; never edits law data. |
| `.github/workflows/legal-data-research-due.yml` | Runs the checker, adds its flags to the monthly issue, fails the job on a changed or unfetched page. |
| `src/lib/__tests__/will-links-load.test.ts`, `law-sources-check.test.ts` | New tests. Each failed before its script existed or before the decoding fix. |
| `docs/DUETLAW1/matches.json` | All 184 missing citations: page, link, verdict, Duet check date, date checked today, near matches. |

## Proof
| Claim | How | Result |
|---|---|---|
| Inputs untouched | `shasum -a 256 -c` in `originals/` and `new-evening/` before loading | all OK |
| Totals | originals with the 18 open rows replaced by State + Topic | 177 = 166 CONFIRMED, 11 PARTLY, 0 NOT FOUND |
| Counts before and after | pending pages; missing links | 45 to 41; 184 to 135 |
| Read back | `node scripts/load-will-links.mjs --verify` | 49 of 49 equal (link and check date, the cells that are loaded) |
| No source refused, second load adds nothing, old value kept | `will-links-load.test.ts` on temp copies | pass |
| Backup restores | `cmp` of the dated copy with `git show HEAD:` of the data file | identical |
| Only links changed | field-by-field compare with the old file | only `statute_sources`, `sourcePendingSince` |
| Related tests | 8 test files on the final code | 35 of 35 |
| Types and guards | `tsc --noEmit`; validate-state-data, public-copy, privacy-claims, unsourced-facts, stale-datasets | clean |
| Local build | `python3 ~/engine/scripts/site_build.py` | 203 pages, exit 0 (Supabase placeholder errors expected) |
| Pages | served the build and read each affected page | 49 links present on 42 pages; 135 still say "link coming" |
| Screens | `~/ops/ctl-out/proofs/duetlaw1/nc-phone.png`, `nc-computer.png` | seen |
| Refresh, one real run | `node scripts/check-law-sources.mjs` | 59 watched, 15 flagged, 0 need action |
| Alert | one saved value broken in a copy | CHANGED md-code, exit 1 |

## Not done or not verified
- Nothing opened on the live site: nothing was published.
- Links were opened with curl (a plain fetch) and the browser, not WebFetch. Sites that answered 403 (CA, IL, NM) were not retried another way. New York was not opened.
- The workflow has not run on GitHub. Its e-mail on failure is assumed from GitHub's defaults, not shown. Sites may answer GitHub's machines differently, and some saved values may differ there, giving a false CHANGED on the first run.
- There is no alert for a run that never happens.
- The checker cannot detect a change on pages it lists as BY HAND or CANNOT READ.
- "use" means the section supports the page's summary for that subject. Where the page is stricter or slightly incomplete, the note is in `matches.json`.
- The `statute_sources` check date is new; `last_researched` was not moved.
- The wrong-law comparison was a script over the 166 rows, then reading the law for what it flagged plus the sections opened for links. A difference the script cannot express could remain.
- No database touched. No legal wording changed or published.

## Integrator steps
1. Give Control `~/ops/ctl-out/hour/DUETLAW1.md` now; the wrong-law items do not wait for this branch.
2. Review `lane/duetlaw1-b` (from origin/main 7dc3001). It can go as two pieces: code, then data with Control's signature.
3. After rebasing: `npm ci`, `npx tsx --test src/lib/__tests__/*.test.ts`, `node scripts/load-will-links.mjs --verify`, site build. Keep a code commit last.
4. After push: `gh workflow run legal-data-research-due.yml`, confirm the issue lists the flags, open the changed pages.
5. Before about 5 January decide how the other 135 links are sourced or removed.

## Undo
Before push: delete the branch. After: `git revert` the code and data commit. The dated copy of the old data file is in `~/ops/backups/duet/will-law-2026-12-28/`.
