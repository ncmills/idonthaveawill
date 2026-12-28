# LINKS2 report

## Verdict
79 of the 135 missing statute links are loaded on branch lane/links2. 56 are still open on 15 state pages, which would fail the date check on 28 January 2027 (before this branch: 41). Nothing is pushed or live. The open list, with addresses, is in `~/ops/ctl-out/hour/LINKS2.md`.

## What changed
- `data/states/all_states.json`: 79 `statute_sources` entries; pending mark removed where a state is complete. No wording changed.
- `docs/DUETLAW1/matches.json`: each row decided, with `checked_by: LINKS2`, `checked_status`, and a note.
- `scripts/load-will-links.mjs`: also accepts `checked_status: CONFIRMED` (our own reading), not only Duet's.
- `src/lib/__tests__/will-links-load.test.ts`: one new test; it failed before the loader change.

## Proof
| What | Command | Result |
|---|---|---|
| Read back | `node scripts/load-will-links.mjs --verify` | 128 of 128 equal |
| Related tests | `npx tsx --test` on the 8 files that touch the state data | 36 of 36 |
| Types and data guards | `tsc --noEmit`; validate-state-data, public-copy, privacy-claims, unsourced-facts, stale-datasets | clean |
| Build | `python3 ~/engine/scripts/site_build.py` | 203 pages, exit 0 |
| 28 January | pending rows over 60 days with NOW=2027-01-28 | AR CA DC GA IL IN IA MD MS NM NY OK TN WV WI |

## Not done or not verified
- The built pages were not opened or screenshotted. Nothing checked on the live site.
- The monthly checker was not run with the new links. It cannot see changes on pages that load by script (Alabama, Texas, Utah).
- Sections were judged by one reader (this lane); Duet did not confirm them.
- Excerpts were read, not always the whole section or later amendments. The Georgia source is a legislature PDF dated 2021.

## Integrator steps
1. Review `git diff origin/main` (base 4298d84). Control signs the data.
2. Run `node scripts/load-will-links.mjs --verify` and the site build, then release the usual way.
3. Undo: `git revert` the LINKS2 commits.
