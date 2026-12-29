# WILLLINK3 report

## Verdict
Ready. 5 citation links, each to an address that names its section. The line under those 5 is gone. Nothing pushed.

## Kept
CA 6110, CA 6112, NY EPTL 3-2.1, NY EPTL 3-3.2, NY SCPA 1406. Each rests on Duet's reading only; we opened none.

## Later (address does not name the section)
CA 6111, IL 755 ILCS 5/4-6 and 5/6-4, NM 45-2-502 and 45-2-504. In `docs/DUETLAW1/matches.json` each is marked
`link_held: WILLLINK3`. The 7 held by WILLLINK2 are unchanged.

## What changed
- `src/app/will-requirements/[slug]/page.tsx` (`StatePage`): no "Official statute link coming" line under a linked citation.
- `data/states/all_states.json`: the 5 links removed, by re-running `load-will-links.mjs` on origin/main's file.
- `data/law-sources.json`: the IL "read by hand" entry and the NM `covers` field are back to origin/main.
- `src/lib/__tests__/will-cite-links.test.ts`: 5 links, 12 held or later, and the every-page text test.

## Proof
- Before the change, 2 tests failed (CA 6111 still linked; the line still there). After: pass.
- All test files through `sandbox_run.py` with tsx (package.json has no `test` script): 285 of 285.
- `tsc --noEmit`: clean. `load-will-links.mjs --verify`: 130 of 130.
- Engine site build (`scripts/site_build.py`) in the sandbox: pass, 203 pages.
- All 51 state pages, visible text against origin/main: only CA (2 lines) and NY (3 lines) differ, by that line alone.
- `npm run prebuild`: the data and copy checks passed; its last step (`npx tsx`) could not fetch tsx in the sandbox,
  so `gen-published-paths.ts` was run directly and passed. The file it rewrote was restored.
- origin/main: already contained (merge said "Already up to date").

## Not done
No browser look. CA, IL, NM and NY still carry `sourcePendingSince` (28 days left).

## Integrator steps
Review `git diff origin/main` and release the usual way. Undo: `git revert` the branch commits.
