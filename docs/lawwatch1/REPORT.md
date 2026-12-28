# LAWWATCH1 report

## Verdict

The two "need action" were the two Wisconsin pages, Wis. Stat. 853.03 and 853.04. Both timed out from GitHub's runner (`UND_ERR_CONNECT_TIMEOUT`) and both answer from this Mac (HTTP 200). The NM and TN 403s were not the cause: those two are marked `partly`, so they never count toward "need action", and both also return 403 from this Mac.

The fix is option 2 from the brief: the two Wisconsin URLs are listed in `data/law-read-from-mac.json`. On a runner they are reported as `READ FROM THE MAC` and not fetched, so they cannot fail the job. Two more gaps from REVLINKS1 are also closed: a weekly watchdog alerts when the monthly check has not run for 35 days, and in January any address that names an earlier year is flagged `YEAR-FIXED`. Flags never fail the job.

**Open gap:** nothing runs the check on this Mac, so the two Wisconsin pages are not checked monthly until someone does. See "Integrator steps".

## What changed

- `scripts/check-law-sources.mjs`
  - New args: `--mac <file>` (default `data/law-read-from-mac.json`), `--today YYYY-MM-DD` (default today).
  - On a runner (`GITHUB_ACTIONS=true`), a source whose URL is in the Mac list is skipped with a `READ FROM THE MAC` flag.
  - In January, any URL containing a year earlier than the current one gets a `YEAR-FIXED` flag. Flag only; nothing fails.
- `data/law-read-from-mac.json` (new): the two Wisconsin URLs.
- `scripts/check-law-run-age.mjs` (new): reads `gh run list ... --json createdAt` output. Exits 1 if the newest run is more than 35 days old, or if there is none.
- `.github/workflows/law-check-watchdog.yml` (new): Mondays 15:00 UTC, `actions: read`, runs the watchdog. A failed run is the alert, using the same e-mail path as the monthly check.
- `src/lib/__tests__/law-watch-lawwatch1.test.ts` (new): 3 tests.
- `docs/lawwatch1/REPORT.md` (this file).

## How each part is proven

- Red first: before any code change, the 3 new tests failed 3 of 3.
- Green: `node /tmp/lw1-run.mjs <abs path to law-watch-lawwatch1.test.ts>` gives `# pass 3 # fail 0`.
- Existing test: `law-sources-check.test.ts` gives `# pass 1 # fail 0`.
- Real Mac run, read only, no `--update`: `check-law-sources: 59 watched, 15 flagged, 0 need action`, exit 0. This matches the earlier Mac result.
- Simulated runner (`GITHUB_ACTIONS=true node scripts/check-law-sources.mjs --today 2027-01-05`): exit 0, `0 need action`, both Wisconsin lines read `READ FROM THE MAC`, and 8 `YEAR-FIXED` flags (MD, AR, CO x2, GA, IN, IA x2).
- Watchdog on today's real run list (`gh run list --workflow legal-data-research-due.yml`): `last run 2026-12-28, 0 days ago; within 35`, exit 0.
- `node --check` passes for both scripts. The workflow YAML parses with the repo's `yaml` package and has the expected cron and 4 steps.
- Test-run note: this Mac has Node 20 and no `tsx` installed. I transpiled the test with the repo's own `typescript` into a temporary `.mjs` next to it and ran it with `node --test`, then deleted the copy. CI runs `npx tsx --test`. The test file is the same.
- Test correction (disclosed): my first draft asserted exactly one request to the Mac-read page. The script requests a NEW page twice on purpose (the "same on every request" re-check), so the assertion is now `hits > 0`. The runner assertion stays strict: zero requests.

## Second-cause check on the Wisconsin timeouts

Hypotheses that produce the same "need action" symptom:

1. The Wisconsin host drops connections from GitHub's address ranges. Fits the evidence: both timeouts were for the same host, and the same Mac fetch returns 200 in 0.37s. Not separated from 2 by this work.
2. A transient network problem at that moment. Not ruled out. Both fetches failed in the same run, so this is weaker, but I cannot exclude it from here.
3. A runner-wide egress or IPv6 problem. Ruled out by the same run: the runner reached other hosts in the same minutes (Texas, South Dakota, Arkansas, New Mexico and Tennessee all answered, even if some with 403), and Node 20 enables happy-eyeballs by default.

The fix is the same whichever of 1 or 2 is true, because the job no longer fetches those two pages on the runner. Which one it is can only be settled by a `workflow_dispatch` run after merge.

## What I did NOT do or verify

- Did not push, merge, deploy, or load anything. The branch `lawwatch1` is local only.
- Did not run the watchdog or the monthly workflow on GitHub. Neither was tested on a runner.
- Did not add a Mac schedule. The two Mac-read pages have no monthly run on the Mac. That needs an owner decision (see below).
- Did not run `next build` or any site test suite.
- Did not touch the main checkout `~/idonthaveawill`, which has uncommitted changes to `.gitignore` and `src/generated/published-paths.json`. Did not touch the other worktrees.
- Did not change `data/states/all_states.json`, `data/law-sources*.json` or the baseline `data/law-sources-seen.json`. No `--update` run.
- Did not verify the 60-day issue: GitHub can switch off scheduled workflows in a public repo after 60 quiet days. This applies to the watchdog too. Repo activity is frequent, so the risk is low but not zero.
- Did not verify the watchdog's `gh` call inside Actions (only the same query locally).
- Left unchanged: the Wisconsin 853.01 and 853.11 links are not `checked`, so the script does not watch them.
- Did not look at the SD and TX "CANNOT READ" flags beyond the existing behaviour. They remain flags, not failures.

## Integrator steps

1. Review branch `lawwatch1` in `~/idonthaveawill-lawwatch1` (commit in the READY line of `~/ops/ctl-out/hour/LAWWATCH1.md`).
2. Re-run the tests: `node /tmp/lw1-run.mjs <abs path>` for `law-watch-lawwatch1.test.ts` and `law-sources-check.test.ts`. Or in the repo with `npx tsx --test`.
3. Owner decision: merge to `main` (not done here).
4. After merge, on GitHub, dispatch `legal-data-research-due` and check the log: the two Wisconsin lines should read `READ FROM THE MAC`, and the job should be green unless a real source changed. Then dispatch `law-check-watchdog`; it should pass.
5. Owner decision: who runs the Mac side monthly. The command is `node scripts/check-law-sources.mjs` in the idonthaveawill repo. Exit 1 means act. Options: add it to the engine's holding refresh, or a calendar reminder. Until this exists, Wisconsin 853.03 and 853.04 go unchecked.
6. In January 2027, expect `YEAR-FIXED` flags for Iowa, Indiana, Colorado, Maryland, Arkansas and Georgia. They are flags only and do not fail the job.
