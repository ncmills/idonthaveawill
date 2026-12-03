# RLS policy review (from migration SQL only)

Source: `supabase/migrations/*.sql` (3 files). The anon key ships in the browser, so these policies are the access control. **Live RLS state in the Supabase dashboard was NOT checked** (repo-only review); table-level GRANTs are not in any migration either, so they are NOT MEASURED. The two `is_test` migrations add columns/indexes only, no policies. No migration was edited.

Guard: `node tests/rls-policies.test.mjs` (plain node; the repo has no `test` script). It fails on any policy giving anon/PUBLIC SELECT or DELETE on `email_subscribers`, or UPDATE other than the known finding F1.

## Policies (all from `0001_public_insert_policies.sql`; RLS enabled on all 3 tables)

| Table | Policy | Command | Role | USING | WITH CHECK |
|---|---|---|---|---|---|
| funnel_events | funnel_events anon insert | INSERT | anon | n/a | `true` |
| will_stats | will_stats anon insert | INSERT | anon | n/a | `true` |
| email_subscribers | email_subscribers anon insert | INSERT | anon | n/a | `true` |
| email_subscribers | email_subscribers anon update self | UPDATE | anon | `true` | `true` |

## What an anon-key holder can do (per the SQL; RLS is default-deny, so no policy = no access)

| Table | INSERT | SELECT | UPDATE | DELETE |
|---|---|---|---|---|
| funnel_events | any row | no policy, denied | no policy, denied | no policy, denied |
| will_stats | any row | no policy, denied | no policy, denied | no policy, denied |
| email_subscribers | any row | no policy, denied | **any row, any column** (F1) | no policy, denied |

## Findings

- **F1 (medium): the "update self" policy is not self-scoped.** Its comment says it restricts to "the row whose email matches the incoming row", but both clauses are `true`. Any anon-key holder may UPDATE any existing `email_subscribers` row (rewrite `email`, flip `is_test`, etc.), subject to the caveat in F3. Fix would be a new migration (not done here, per scope). Allowlisted by name in the test so a *new* update grant still fails.
- **F2: no policy grants anon SELECT on `email_subscribers`** (or any table), so the SQL does not let anon read email addresses directly. Caveat F3.
- **F3 (unverified): Postgres evaluates SELECT policies for UPDATE with a WHERE/RETURNING and for `INSERT ... ON CONFLICT DO UPDATE`.** With no SELECT policy, anon updates filtered by email, and the upsert in `/api/subscribe` as the migration comment describes it, may be rejected in practice. That was not tested (no live DB access), so F1's real exposure may be narrower, or the upsert may depend on something outside these migrations (service-role key, a policy added in the dashboard). Needs checking live.
- **F4: INSERT is `with check (true)` on all three tables.** Anyone can write unlimited junk or spoofed `is_test` values; abuse control is only whatever the API routes do. Funnel and stats analytics are therefore forgeable.
- **F5: `/api/stats/count` uses `supabaseAdmin`** (per the migration header), bypassing RLS entirely; not reviewable from SQL.

## Left to Nick (dashboard)
Compare live policies and GRANTs against the table above; confirm whether anon can actually update/select (F3).
