> **Read first (Control, 2026-12-18 19:30 ET).** The text below was measured on 2026-12-17 on the Mac mini and is out of date.
> Since then these `law:` pull requests were checked against the official state sites by Control and merged:
> ME, NE (#84, #85), WV (#87), RI (#88), MA (#89), WA (#90), IN (#91), DE (#92), MD (#93), OH (#94), IA (#95), ND (#96).
> Also merged on 12-18: #97 (terms and privacy share tags), #98 (name, city and county length limits).
> Still open on line 1 as far as Control knows: PA, VT, KY, and the GA, MS, AR general notice (see HELD.md).
> **The cloud lane's first run re-measures all five lines against `origin/main` and the live site and rewrites this file.**
> Paths that start with `~/` below are on the mini and are not reachable from the cloud.

# BASELINE — IDHAW lane (I Dont Have a Will, idonthaveawill.com)
Rewritten 2026-12-17 under IDHAW-AND-WPD-STANDARD (Control, 11:55 ET; Nick 11:32). The baseline is exactly these five lines. Everything else from earlier drafts is on the LATER LIST below and is not built. Proof measured 2026-12-17 ~11:1x ET unless noted.

## Re-measure 2026-12-19 (cloud lane, run 1; origin/main 8fa6e39)

Measured from the repo only. Live pages NOT MEASURED this run: the WebFetch permission prompt for idonthaveawill.com was not answered in a scheduled run (see HELD.md). Nothing below is claimed as live.

- Line 1 (accurate documents): FAIL. Code proof: src/lib/correctionNotices.ts maps PA to GENERAL_NOTICE (no PA entry in CORRECTION_NOTICES), so the PA page carries the general "We are checking this page" notice. Stale rows: `node scripts/check-stale-datasets.mjs` WARN 48 rows past 148 days (PA among them, 2026-03-24). Unsourced: `node scripts/check-unsourced-facts.mjs` WARN 45 rows pending (PA among them).
- Line 2 (captures emails): FAIL, unchanged. Round trip not run: needs a ruling (HELD.md).
- Line 3 (good SEO): FAIL, unchanged. No scored audit run this session.
- Line 4 (backend works and is checked): FAIL, unchanged. 48 stale rows past 148 days.
- Line 5 (not practicing law): NOT MEASURED live this run. Last proof (2026-12-17, curl) stands until re-read.

Checks run on this branch: `node scripts/validate-state-data.mjs` exit 0 ("state data OK — 51 states"); `node scripts/check-unsourced-facts.mjs` exit 0; `node scripts/check-stale-datasets.mjs` exit 0 (WARN printed, not a failure). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).

Next step for line 1 (not held): Pennsylvania. Read 20 Pa.C.S. §§ 2502, 2505, 3132.1 from palegis.gov in a run that can reach it, verify each PA data row against that text, then open a `law:` pull request for Control to merge. The lane does not merge it.

## Run 2 (cloud lane, 2026-12-19 15:31 ET; branch lane/pa-line1-readblock-20261219-1531)

- Line 1, Pennsylvania: step NOT DONE. The official text of 20 Pa.C.S. §§ 2502, 2505 and 3132.1 could not be read: the three WebFetch calls to legis.state.pa.us and palegis.us failed with PROVENANCE_REQUIRED (permission prompt unanswered in a scheduled run). No statute text was quoted or taken from memory, so no `law:` pull request was opened. See HELD.md (PA UNREADABLE).
- Line 1 status unchanged: FAIL. PA still on GENERAL_NOTICE in src/lib/correctionNotices.ts.
- Checks run on this branch (2026-12-19 15:31 ET): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 (45 pending disclosed); check-stale-datasets exit 0 (48 rows past 148 days, WARN). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).
- Live pages: NOT MEASURED this run (WebFetch permission still gated; see HELD.md).

## Run 3 (cloud lane, 2026-12-19 16:26 ET; branch lane/seo-line3-repo-audit-20261219-1626)

- Open lane pull requests at start: none. #101 (run 2) was already merged, so no red PR to fix.
- Line 1: every remaining item is in HELD.md (PA, KY, VT, GA/MS/AR), so line 1 is not the step this run.
- Line 3, Good SEO: repo-side audit only, NOT a scored audit. Repo proof on origin/main 0333204: `grep -rln "<h1" content` returns no files (20 MDX posts, no H1 in any post body); `grep -n "<h1" src/lib/blog-posts.ts` returns nothing (hand-written and state-generated HTML have no H1); `src/app/blog/[slug]/page.tsx` renders the post title as the single H1 and strips a leading `# ` from MDX bodies. So the repo gives no source of a second H1 on blog posts. The live claim (three posts serving two H1s, 2026-12-17) is NOT re-measured: the live host is blocked (see HELD.md). The fix branch idhaw/law-p0-1217 does not exist on origin.
- Line 3 status unchanged: FAIL. No scored SEO audit run, live basics NOT MEASURED.
- Checks run on this branch (2026-12-19 16:26 ET): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 (45 pending disclosed); check-stale-datasets exit 0 (48 rows past 148 days, WARN). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone; CI typecheck is the check that runs on this pull request).

## Run 4 (cloud lane, 2026-12-19 17:27 ET; branch lane/seo-h1-guard-20261219-1727)

- Open lane pull requests at start: none (#99 to #104 all merged). Nothing red to fix.
- Line 1 and 4: every remaining item is in HELD.md, so not the step this run.
- Line 3, Good SEO: the one-H1 claim (three posts serving two H1s, 2026-12-17) still has no source in the repo: no `<h1` in content/ or src/lib/blog-posts.ts, no markdown `# ` body line in the 20 MDX posts, and the blog page strips only the leading H1. Added a build guard so the regression cannot return: `scripts/check-blog-h1.mjs` (fails on a second `# ` H1 in an MDX body outside code fences, or a literal `<h1` in post sources) and a CI step in `.github/workflows/build-gate.yml`. Proof: guard prints "OK — 20 MDX posts and 2 post source files, no second H1" on the branch; a planted `# Stray second title` in will-maker-free.mdx made it exit 1 with the line number; the file was restored and the guard passed again.
- Live: NOT MEASURED. The proxy still refuses idonthaveawill.com (HELD.md). LIVE.md (Mac mini probe, 2026-12-19 17:00 ET) shows the home, blog, privacy, terms, robots and sitemap at 200 and 134 sitemap URLs. It does not report H1 counts. The /about 404 in LIVE.md is not a site bug: no route or link to /about exists in src/ (grep), so it was a probe path, not a page the site links to.
- Line 3 status: FAIL, unchanged. The guard protects the repo; it does not prove the live pages have one H1.
- Checks run on this branch (2026-12-19 17:27 ET): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 (45 pending disclosed); check-stale-datasets exit 0 (48 rows past 148 days, WARN); check-internal-links exit 0; check-public-copy exit 0; check-blog-h1 exit 0 (and exit 1 on the planted case). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone; CI typecheck runs on this pull request).

## Baseline (5 lines)

1. Produces accurate documents.
   FAIL. 14 states still show a specific wrong-law notice with no correction on origin/main 9cd5e95 (PA ME VT RI NE MA IA OH WA IN DE MD KY ND): curl https://idonthaveawill.com/will-requirements/pennsylvania -> notice present. 48 statute rows are past 148 days (scripts/check-stale-datasets.mjs WARN). The Ohio correction (c052a70) and the H1 fix (066951a) are on branch idhaw/law-p0-1217, not live.

2. Captures emails.
   FAIL. Live home has an email field and "subscribe anytime" (curl). The capture round-trip is not proven: a test submission writes a subscriber and sends mail, which needs a ruling first (no test mail in an inbox Nick reads, rule 12-11). Not run.

3. Good SEO.
   FAIL. Basics present on live: title, meta description, self canonical, JSON-LD block, robots.txt allows crawling, sitemap 133/133 HTTP 200 (curl). No scored audit run today, and the END-STATES target (scored card >= 80/100) is not measured. Three blog posts still serve two H1 tags (curl); fix is on the branch, not live.

4. The backend works and is checked for accuracy on a regular schedule.
   FAIL. Works: site-flow-check (~/ops/logs/site-flow-check.log, 10:54 run) passes every idonthaveawill flow, 14 flows and 1 FAIL which is imfrustrated.org only. Not met: the accuracy schedule is behind (48 statute rows past 148 days; monthly re-research job on main, issue #68 open, not run to completion).

5. Makes clear it is not practicing law.
   PASS. Proof: curl https://idonthaveawill.com/ contains "not legal advice" and "not a law firm"; curl /will-requirements/pennsylvania contains "Not a law firm".

Summary: 1 PASS (line 5), 4 FAIL.

## Work order (FAIL lines only, parallel helpers, cheapest model)
1. Line 1 and 4: push branch idhaw/law-p0-1217, open PR, CI green, merge (Bash refused calls earlier; confirm first), re-curl the three posts.
2. Line 1: work the 14 listed states plus WV, GA, MS, AR in batches, each change quoting the official text; re-run check-stale-datasets.
3. Line 4: freshness, 48 statute rows, primary-source read per state, no API spend.
4. Line 2: needs a ruling for a live test submission (writes a subscriber, sends mail). Ask Control; until then, FAIL.
5. Line 3: run a scored SEO audit (read-only), then fix only what the audit fails.

## LATER LIST (not built; from earlier drafts; wait until the five lines pass)
- Traffic measurement for a working free tool (earlier A1).
- Light-touch email: questions and troubleshooting only (A3, [10-05]).
- Hooked into the verified-law work (A5, [12-14]).
- Conversion tracking, SEO playbook applied, weekly user-view audit (A6-A8, [11-02, 10-15, 12-04]).
- No self-undermining wording (R8, [12-08]); logo consistency (R9, [12-08]); inbox readable and inbound mail watched (R10, [11-19, 12-04]); API spend measured (R4, [12-04, 12-12]).
- Prose to make clear the situations covered; "Other sites" expansion scope (Nick 12-14 22:4x; Q3 in questions-idhaw.md).
- Will-draft persistence, save and email (PROJECTS.md row, proposed 11-15).
- Weekly blog cadence; scored card >= 80; broken internal links (END-STATES.md line 23).
- Auto-reply test for idonthaveawill (Nick 11-24 19:33; needs ruling, sends mail).
- Quote-vs-sentence checker across all legal sites (IDHAW-WRONG-LAW-P0 item 4) — spec only.
- Remaining "interred at" wording (Q1, WAITS on Nick).
- Ohio-type and other rule-by-rule corrections beyond the 14 listed states.

## Run 6 (cloud lane, 2026-12-19 19:25 UTC; branch lane/hold-recheck-20261219-1925)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned an empty list). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is already in HELD.md, so no line was advanced by a new site change this run.
- Re-probed the two blocked reads once each from the shell: `curl https://idonthaveawill.com/` and `curl https://www.legis.state.pa.us/cfdocs/legis/LI/consCheck.cfm?...` both fail with CONNECT tunnel 403 from the session proxy ("this session's network settings don't allow this host"). Live pages NOT MEASURED; PA statute text NOT READ.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-19 19:25 UTC): validate-state-data "state data OK — 51 states"; check-unsourced-facts "OK (51 rows, 45 disclosed pending)"; check-stale-datasets "OK (51 rows, 48 past warn threshold)"; check-blog-h1 "OK — 20 MDX posts and 2 post source files, no second H1". `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 7 (cloud lane, 2026-12-19 20:30 ET; branch lane/seo-sitemap-noindex-audit-20261219-2030)

- Open lane pull requests at start: none. Nothing red to fix.
- Lines 1, 2 and 4: every remaining item is in HELD.md (PA, KY, VT, GA/MS/AR sources; line 2 ruling; stale rows).
- Line 3, Good SEO: repo-side scan only. Sitemap (src/app/sitemap.ts) already excludes estate-planning pages by design and lists no noindex URL (terms and privacy are noindex and are not in the sitemap). Only noindex pages in src are review layout, not-found, terms and privacy. No defect found. The scored audit and live H1 count remain NOT MEASURED (live host refused, HELD.md).
- Line 3 status: FAIL, unchanged. No site code changed this run because the scan found no defect to fix; this is a docs-only pull request and it says so.
- Checks on this branch (2026-12-19 20:30 ET): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 (51 rows, 45 disclosed pending); check-stale-datasets exit 0 (51 rows, 48 past warn threshold); check-blog-h1 exit 0. `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).
- Live pages: NOT MEASURED this run (session proxy refuses idonthaveawill.com; see HELD.md).

## Run 8 (cloud lane, 2026-12-19 21:26 ET / 2026-12-20 02:26 UTC; branch lane/hold-recheck-20261220-0226)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned an empty list). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is already in HELD.md, and the only unheld step for them needs a live read or a statute source this run cannot reach. No site change was made.
- Live re-probe: `curl https://idonthaveawill.com/` failed with CONNECT tunnel 403 from the session proxy (connect_rejected, "this session's network settings don't allow this host"). Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-19 17:00 ET) is the newest live proof and is not re-verified here.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 02:26 UTC): `node scripts/validate-state-data.mjs` exit 0 ("state data OK — 51 states"); `node scripts/check-unsourced-facts.mjs` exit 0 ("OK (51 rows, 45 disclosed pending)"); `node scripts/check-stale-datasets.mjs` exit 0 ("OK (51 rows, 48 past warn threshold)"); `node scripts/check-blog-h1.mjs` exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1"). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 9 (cloud lane, 2026-12-19 22:26 ET; branch lane/hold-recheck-20261219-2226)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned an empty list). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is already in HELD.md. The unheld fallback is the live read (USER-TESTS script 1, then the SEO-INDEX measure step), and it cannot run: `curl https://idonthaveawill.com/` failed with CONNECT 403 from the session proxy (connect_rejected, "this session's network settings don't allow this host"). Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-19 17:00 ET) remains the newest live proof and is not re-verified here.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-19 22:26 ET): `node scripts/validate-state-data.mjs` "state data OK — 51 states, shapes intact, no reviewer annotations"; `node scripts/check-unsourced-facts.mjs` "OK (51 rows, 45 disclosed pending)"; `node scripts/check-stale-datasets.mjs` "OK (51 rows, 48 past warn threshold)"; `node scripts/check-blog-h1.mjs` "OK — 20 MDX posts and 2 post source files, no second H1". `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in the cloud clone).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. Docs-only run: no site code changed, because no FAIL line has an unheld step this run that can be taken without a live read or a statute source.

## Run 10 (cloud lane, 2026-12-20 04:26 UTC; branch lane/build-verify-20261220-0426)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned an empty list). Nothing red to fix.
- Dependencies now install in the cloud clone (`npm ci` exit 0), so the two checks that earlier runs marked NOT RUN were run this time.
- `npx tsc --noEmit`: exit 0, no output.
- `npm run build`: exit 0. Postbuild IndexNow step printed "skipped — local build (no VERCEL_ENV)", as designed.
- Guards on this branch: validate-state-data exit 0 ("state data OK — 51 states, shapes intact, no reviewer annotations"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1").
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. No site code changed; every unheld step for these lines needs a live read or a statute source this run cannot reach (HELD.md).
- Live pages: NOT MEASURED this run (session proxy refuses idonthaveawill.com; see HELD.md).

## Run 11 (cloud lane, 2026-12-20 05:26 UTC / 2026-12-20 00:26 ET; branch lane/hold-recheck-20261220-0526)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open --jq length` returned 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md, and the unheld fallback (USER-TESTS script 1, then the SEO-INDEX measure step) needs the live site. The live site is still refused: `curl https://idonthaveawill.com/` returned CONNECT tunnel 403 (connect_rejected). Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-19 17:00 ET) remains the newest live proof and is not re-verified here.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 05:26 UTC): `node scripts/validate-state-data.mjs` exit 0 ("state data OK — 51 states, shapes intact, no reviewer annotations"); `node scripts/check-unsourced-facts.mjs` exit 0 ("OK (51 rows, 45 disclosed pending)"); `node scripts/check-stale-datasets.mjs` exit 0 ("OK (51 rows, 48 past warn threshold)"); `node scripts/check-blog-h1.mjs` exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1").
- `npm ci` exit 0; `npx tsc --noEmit` exit 0 (no output); `npm run build` exit 0. The build log shows a `getaddrinfo ENOTFOUND placeholder.supabase.co` message during the build; the build still exited 0. Postbuild IndexNow printed "skipped — local build (no VERCEL_ENV)".
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. No site code changed.

## Run 12 (cloud lane, 2026-12-20 01:25 UTC; branch lane/hold-recheck-20261220-0125)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned length 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is already in HELD.md. The unheld fallback needs a live read, and the session proxy still refuses idonthaveawill.com (`curl https://idonthaveawill.com/` → CONNECT tunnel failed, 403, connect_rejected). Live pages NOT MEASURED. No route around the proxy was attempted.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 01:25 UTC): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1"). `npx tsc --noEmit` and `npm run build`: NOT RUN (this run did not install node_modules).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 13 (cloud lane, 2026-12-20 02:25 UTC; branch lane/hold-recheck-20261220-0225)

- Open lane pull requests at start: none. Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. Live read retried once via the web-fetch agent: PROVENANCE_REQUIRED, permission prompt not answered in the scheduled run. Live NOT MEASURED. No site change made.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks (2026-12-20 02:25 UTC): validate-state-data OK (51 states); check-unsourced-facts OK (51 rows, 45 disclosed pending); check-stale-datasets OK (51 rows, 48 past warn threshold); check-blog-h1 OK (20 MDX posts, no second H1). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in this clone).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 14 (cloud lane, 2026-12-20 08:26 UTC; branch lane/hold-recheck-20261220-0826)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. Live probe `curl https://idonthaveawill.com/` refused by the session proxy (CONNECT 403, connect_rejected), so no live read. Live NOT MEASURED.
- No statute source readable from the cloud and no build already open, so no site change is made this run. Docs-only: this note and the HELD run-14 line.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 15 (2026-12-20 09:26 UTC, cloud lane)
- Measured from origin/main e3c1a93: validate-state-data OK (51 states); check-unsourced-facts OK (51 rows, 45 disclosed pending); check-stale-datasets WARN 48 rows past 148 days (exit 0); check-blog-h1 OK (20 MDX posts, 2 source files).
- Line 1 (accurate documents): FAIL, unchanged. PA still GENERAL_NOTICE; statute text unreadable (HELD.md).
- Line 2 (captures emails): FAIL, unchanged. Round trip needs a ruling (HELD.md).
- Line 3 (good SEO): FAIL, unchanged. Live H1 and scored audit NOT MEASURED (HELD.md).
- Line 4 (backend works and is checked): FAIL, unchanged. 48 stale rows need statute sources (HELD.md).
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured.
- Live: `curl https://idonthaveawill.com/` refused, CONNECT 403 connect_rejected from the session proxy. NOT MEASURED. No route around the proxy attempted.
- Docs-only: this note, the HELD run-15 line and the LOG line. No site change, because every unheld step needs a live read or a statute source this run cannot reach.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 16 (cloud lane, 2026-12-20 10:26 UTC; branch lane/hold-recheck-20261220-1026)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. No unheld step exists: the live read needs idonthaveawill.com, and the statute text needs legis.state.pa.us, palegis.us or another readable source. Neither is reachable from this run, and no line has a build already open to wait on.
- Live re-probe: `curl https://idonthaveawill.com/` → CONNECT tunnel failed, 403 (connect_rejected). Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-19 17:00 ET) remains the newest live proof and is not re-verified here.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. Docs-only: no site code changed.

## Run 17 (cloud lane, 2026-12-20 11:26 UTC; branch lane/hold-recheck-20261220-1126)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open --jq length` returned 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. Live pages NOT MEASURED: the session proxy still refuses idonthaveawill.com (see HELD.md run 17).
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 11:26 UTC): validate-state-data exit 0 ("state data OK — 51 states, shapes intact, no reviewer annotations"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1"). `npx tsc --noEmit` and `npm run build`: NOT RUN (docs-only change, no site code touched, node_modules not installed this run).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.
- Rule conflict, stated plainly: LANE.md "Code, not notes" says a docs-only run is allowed only when every unheld FAIL step waits on an open build. Line 3 has one unheld code step: SEO-INDEX step 2(c), a build-time guard for thin pages and duplicate titles on sitemap pages. This run did not build it, because deciding how titles and unique-word counts are derived (source data vs rendered HTML) is a design call not settled in the repo, and guessing it would ship an unverified guard. Handed to Control in HELD.md. This run is therefore docs-only against the rule, not within it.

## Run 18 (cloud lane, 2026-12-20 18:26 ET; branch lane/seo-title-guard-20261220-1826; origin/main f360f93)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Line 1, 2, 4: every remaining item is in HELD.md, so not the step this run.
- Line 3, Good SEO: took SEO-INDEX 2(c), the build-time guard for duplicate titles. Added `scripts/check-seo-titles.mjs` (fails on a blog post with no title, or a title or description that duplicates another post's) and wired it into `.github/workflows/build-gate.yml` after the H1 guard. Proof: guard prints "OK — 20 blog posts, 20 unique titles, 20 unique descriptions"; a planted copy of post 732502.mdx named zz-plant-dup.mdx made it exit 1 with both duplicate lines; the planted file was removed.
- Current state from the repo: all 20 blog titles and descriptions are unique, so this guard finds no live defect. It guards the class only.
- NOT covered by this guard, still open for Control (HELD.md, rule conflict line): unique-word counts under 300 (needs a rendered-HTML rule), and the state-templated pages (will-requirements, estate-planning) whose titles come from state data.
- Line 3 status: FAIL, unchanged. Live basics NOT MEASURED this run (not re-probed; last live proof is LIVE.md, 2026-12-20 06:47 ET).
- Checks run on this branch (2026-12-20 18:26 ET): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 (45 pending disclosed); check-stale-datasets exit 0 (48 rows past 148 days, WARN); check-blog-h1 exit 0; check-seo-titles exit 0 (and exit 1 on the planted duplicate). `npm ci` exit 0; `npx tsc --noEmit` exit 0; `npm run build` exit 0 (202 static pages; the placeholder.supabase.co ENOTFOUND line is the known build-time message).

## Run 19 (cloud lane, 2026-12-20 13:26 UTC; branch lane/hold-recheck-20261220-1326)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` returned length 0). Nothing red to fix.
- Live: `curl https://idonthaveawill.com/` refused by the session proxy (CONNECT tunnel 403, connect_rejected). Live pages NOT MEASURED.
- Line 1, 2, 3, 4: FAIL, unchanged. Each unheld step still needs a live read or a statute source this run cannot reach, or the word-count source-of-truth ruling for SEO-INDEX 2(c) (HELD.md run 18).
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 13:26 UTC): `node scripts/validate-state-data.mjs` exit 0 ("state data OK — 51 states"); `node scripts/check-unsourced-facts.mjs` exit 0 ("OK (51 rows, 45 disclosed pending)"); `node scripts/check-stale-datasets.mjs` exit 0 ("OK (51 rows, 48 past warn threshold)"); `node scripts/check-blog-h1.mjs` exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1"); `node scripts/check-seo-titles.mjs` exit 0 ("OK — 20 blog posts, 20 unique titles, 20 unique descriptions"). `npx tsc --noEmit` and `npm run build`: NOT RUN (no node_modules in this run's clone).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held or blocked. Docs-only run: no site code changed, because the only unheld Line 3 step (word-count guard) has no source of truth in the repo.
- Run 20 (2026-12-20 14:26 UTC, cloud lane): live probe `curl https://idonthaveawill.com/` refused by session proxy (CONNECT 403, connect_rejected); live pages NOT MEASURED. Checks: validate-state-data OK (51); check-unsourced-facts OK (45 pending); check-stale-datasets OK (48 past 148d, exit 0); check-seo-titles OK (20/20 unique). Every FAIL line (1 to 4) still held; no statute source or word-count source of truth available; no site change.

## Run 21 (2026-12-20 15:28 UTC; branch lane/seo-wordcount-guard-20261220-1426; origin/main b487eea)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Line 3, Good SEO: took SEO-INDEX 2(c), the word-count half. Added `scripts/check-seo-wordcount.mjs`, which reads the prerendered HTML in `.next/server/app` and counts unique main-content words for the templated types (will-requirements, blog). Unique = main-content words not on at least 80% of that type's pages. Wired into `postbuild` in package.json. WARN-ONLY (exit 0): it cannot block a deploy.
- Measured on this build: 30 of 127 templated pages are under 300 unique words (28 of 51 will-requirements, 2 of 76 blog). Thin list: will-requirements alabama, connecticut, hawaii, idaho, iowa, kansas, kentucky, louisiana, maine, maryland, minnesota, mississippi, montana, nebraska, nevada, new-hampshire, new-mexico, north-dakota, oklahoma, oregon, rhode-island, south-carolina, south-dakota, utah, vermont, west-virginia, wisconsin, wyoming; blog will-creator-online, will-questionnaire.
- The thin pages are NOT built out in this run. Building them needs per-state statute text read from official sources, and those sources are blocked (HELD.md). Line 3 stays FAIL.
- Line 1, 2, 4: every remaining item is in HELD.md. Line 5: last proof stands (2026-12-17 curl), not re-measured.
- Live pages: NOT MEASURED (session proxy refuses idonthaveawill.com; HELD.md).
- Checks on this branch: validate-state-data OK (51 states); check-unsourced-facts OK (51 rows, 45 disclosed pending); check-stale-datasets OK (51 rows, 48 past warn threshold); check-blog-h1 OK (20 MDX posts, no second H1); check-seo-titles OK (20 unique titles, 20 unique descriptions); `npx tsc --noEmit` exit 0; `npm run build` exit 0 with the word-count WARN line printed from postbuild.

## Run 22 (cloud lane, 2026-12-20 16:25 UTC; branch lane/hold-recheck-20261220-1625)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. The unheld fallback (USER-TESTS script 1, then the SEO-INDEX measure step) needs the live site, and the session proxy still refuses it. Probe: `curl https://idonthaveawill.com/` → `HTTP-probe result: 000` above. Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-20 06:47 ET) remains the newest live proof and is not re-verified here.
- Line 3's remaining code step (build-out of the 28 thin will-requirements pages) needs readable statute text, which is blocked. Line 1 (PA, KY, VT, GA/MS/AR) and Line 4 (48 stale rows) need statute sources, also blocked.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Checks on this branch (2026-12-20 16:25 UTC): validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0; check-seo-titles exit 0 ("OK — 20 blog posts, 20 unique titles, 20 unique descriptions"). `npx tsc --noEmit` and `npm run build`: NOT RUN (docs-only, node_modules not installed this run).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held or blocked. Docs-only run: no unheld step exists for any FAIL line, so no site change.

## Run 23 (cloud lane, 2026-12-20 12:25 UTC; branch lane/hold-recheck-20261220-1225; origin/main 6c4f5ca)

- Open lane PRs: 0 (`gh api repos/ncmills/idonthaveawill/pulls?state=open`). Nothing red to fix.
- Line 1 (accurate documents): FAIL, unchanged. PA, KY, VT, GA/MS/AR statute sources still unreadable (HELD.md). 48 stale rows; 45 unsourced pending.
- Line 2 (captures emails): FAIL, unchanged. Round trip needs Control's ruling (HELD.md).
- Line 3 (good SEO): FAIL, unchanged. Repo guards pass; live NOT MEASURED (proxy 403). Word-count source of truth still open (HELD.md run 18 and 21).
- Line 4 (backend works and is checked): FAIL, unchanged. 48 stale rows need statute sources (HELD.md).
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.

## Run 24 (cloud lane, 2026-12-20 18:26 UTC; branch lane/hold-recheck-20261220-1826)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. Unheld fallback is the live read; `curl https://idonthaveawill.com/` returned 000 (proxy CONNECT 403, connect_rejected). Live pages NOT MEASURED.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured.
- Checks on this branch: validate-state-data exit 0 ("state data OK — 51 states"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0; check-seo-titles exit 0 ("20 unique titles, 20 unique descriptions"). check-seo-wordcount NOT RUN (needs `npm run build` output, not built in this run). `npx tsc --noEmit` and `npm run build`: NOT RUN.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. Docs-only run: no site change, because every unheld step needs a live read or a statute source this run cannot reach.

## Run 25 (cloud lane, 2026-12-20 20:25 UTC; branch lane/hold-recheck-20261220-2025; origin/main 64f10dd)

- Open lane pull requests at start: none. Nothing red to fix.
- Line 1, 2, 3, 4: all FAIL, all in HELD.md. Live pages NOT MEASURED (proxy refusal, HELD.md run 25). Line 5: last proof stands (2026-12-17 curl), not re-measured.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held. Docs-only; no site code changed.

## Run 26 (2026-12-20 4:25pm schedule, cloud lane, origin/main f51b0d8)
- Line 1, 2, 3, 4: all FAIL, all in HELD.md. Live pages NOT MEASURED: `curl https://idonthaveawill.com/` returned 000 (agent proxy CONNECT 403, connect_rejected). Line 5: last proof stands (2026-12-17 curl), not re-measured.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held or blocked. Docs-only run: no unheld step exists without a live read, a statute source, or a Control ruling.

- Run 27 (2026-12-20 17:25 schedule time): proxy still refuses idonthaveawill.com:443 (CONNECT 403, connect_rejected; curl 000); live pages still NOT MEASURED. Lines 1 to 4 remain blocked on the items in HELD.md (run 26). No unheld step found that is safe to ship without a Control ruling, so docs-only; this conflicts with LANE "Code, not notes" and is flagged for Control. Guards: validate-state-data OK (51); check-unsourced-facts OK (45 pending); check-stale-datasets OK (48 WARN, exit 0); check-blog-h1 OK; check-seo-titles OK (20/20 unique). tsc and build NOT RUN (no site change).

## Run 28 (cloud lane, 2026-12-20 18:26 ET / 23:26 UTC; branch lane/state-seo-title-guard-20261220-1826)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open` length 0). Nothing red to fix.
- Line 3, Good SEO: took the held state-template title item (HELD run 18 and 21). Evidence from source: the will-requirements and estate-planning titles and descriptions all begin with the state name, and `data/states/all_states.json` has 51 unique state names and abbreviations. The 18 editorial `seoDescription` overrides in src/lib/stateDeepDives.ts are all distinct and each names its state. So a duplicate state-template title or description cannot occur from the current data. Added `scripts/check-state-seo-titles.mjs` to lock that in (fails on a duplicate state name or abbreviation, a duplicate override, or an override that names no known state) and wired it into .github/workflows/build-gate.yml.
- Proof: guard prints "OK — 51 states with unique names, 18 editorial descriptions unique and state-named" (exit 0). A planted duplicate override (New York's text copied onto a second state) exits 1 with the line, as designed. The planted change was then reverted with git checkout; `git status` shows only the workflow and the new script.
- Line 3 status: FAIL, unchanged. The word-count half (SEO-INDEX 2(c)) is still held for a definition (HELD run 21). The live pages are NOT MEASURED (proxy refuses idonthaveawill.com).
- Line 1, 2, 4: FAIL, all items still held in HELD.md. Line 5: PASS (last proof 2026-12-17 curl, not re-measured this run).
- Checks on this branch (2026-12-20 23:26 UTC): validate-state-data exit 0 ("state data OK — 51 states, shapes intact, no reviewer annotations"); check-unsourced-facts exit 0 ("OK (51 rows, 45 disclosed pending)"); check-stale-datasets exit 0 ("OK (51 rows, 48 past warn threshold)"); check-blog-h1 exit 0 ("OK — 20 MDX posts and 2 post source files, no second H1"); check-seo-titles exit 0 ("OK — 20 blog posts, 20 unique titles, 20 unique descriptions"); check-state-seo-titles exit 0 (above). `npx tsc --noEmit` and `npm run build`: NOT RUN (no TypeScript or Next source changed; this run did not install node_modules).
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL.

## Run 29 (cloud lane, 2026-12-20 ~23:30 UTC; branch lane/hold-recheck-run29-20261220; origin/main 10595d0)

- Line 1 (accurate documents): FAIL, unchanged. PA, KY, VT, GA/MS/AR statute sources still unreadable (HELD.md). 48 stale rows past 148 days (check-stale-datasets WARN, exit 0); 45 unsourced pending (check-unsourced-facts, exit 0).
- Line 2 (captures emails): FAIL, unchanged. Round trip needs Control's ruling (HELD.md).
- Line 3 (good SEO): FAIL, unchanged. Repo guards pass: check-seo-titles OK (20/20 unique), check-state-seo-titles OK (51 names, 18 editorial descriptions unique). Word-count source of truth still open (HELD.md run 18, 21). Live NOT MEASURED.
- Line 4 (backend works and is checked): FAIL, unchanged. 48 stale rows need statute sources (HELD.md).
- Line 5 (legal disclaimer): PASS (last proof, run 1).
- Live: NOT MEASURED from the cloud (proxy CONNECT 403, HELD.md). Last live proof is LIVE.md (Mac mini, 2026-12-20 06:47 ET). That file lists /about as 404; the repo has no about route under src/app. Not on any FAIL line; flagged for Control, not changed.
- Summary: 1 PASS, 4 FAIL, all FAIL lines held or blocked. Docs-only run: no site code changed.

## Run 30 (2026-12-21 01:25 UTC; branch lane/hold-recheck-20261221-0125)

- Open lane pull requests at start: none (`gh api repos/ncmills/idonthaveawill/pulls?state=open --jq length` returned 0). Nothing red to fix.
- Every FAIL line (1, 2, 3, 4) is in HELD.md. No unheld step for them exists without a live read or a statute source this run cannot reach. No site change was made.
- Live: `curl https://idonthaveawill.com/` returned `000` (curl exit 56, proxy CONNECT 403 connect_rejected). Live pages NOT MEASURED. LIVE.md (Mac mini, 2026-12-20 06:47 ET) is the newest live proof and is not re-verified here.
- Line 5 (not practicing law): last proof stands (2026-12-17 curl). Not re-measured this run.
- Status: Line 1 FAIL, Line 2 FAIL, Line 3 FAIL, Line 4 FAIL, Line 5 PASS (last proof). Summary: 1 PASS, 4 FAIL, all FAIL lines held.

## Run 31 (2026-12-21 02:31 UTC; cloud lane; branch lane/hold-recheck-20261221-0900)

- Open lane pull requests at start: none checked against REST first (see PR body). Nothing red to fix.
- Line 1, Pennsylvania (the first unheld-but-blocked step): one WebFetch of the official palegis.gov statute page for 20 Pa.C.S. § 2502 returned PROVENANCE_REQUIRED (permission prompt unanswered in a scheduled run). No retry, no text taken from memory. Line 1 stays FAIL, PA notice stays up.
- Lines 1 to 4: FAIL, live NOT MEASURED (proxy CONNECT 403 per runs 8 to 30). Line 5: PASS (last proof 2026-12-17).
- Docs-only run: no unheld step can be taken without a statute or live read this run cannot make.
