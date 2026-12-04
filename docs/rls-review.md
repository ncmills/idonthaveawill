# RLS policy review — from the migration SQL only

Scope: `email_subscribers`, `funnel_events`, `will_stats`. Source: `supabase/migrations/*.sql`
(3 files; only `0001_public_insert_policies.sql` creates policies — the two `is_test` files add
columns/indexes only). **This is a read of the SQL, not of the live database.** Live policies,
grants and any policy created in the Supabase dashboard are not visible here and stay on Nick's
list (dashboard → Authentication → Policies, and the table GRANTs).

Why it matters: `NEXT_PUBLIC_SUPABASE_ANON_KEY` is a `NEXT_PUBLIC_` variable (`src/lib/supabase.ts`),
so the anon key ships in the browser bundle. Anyone can use it against the PostgREST endpoint
directly. RLS is the only thing between that key and the lead list.

Note on the code path: every API route (`funnel`, `stats`, `stats/count`, `subscribe`) currently
uses `supabaseAdmin` (the service-role key, which bypasses RLS). The "flip the routes to
`supabaseAnon`" step in the 0001 header was not done. So these policies do **not** govern the
site's own writes today; they only bound what a stranger holding the public anon key can do.

## Policies (all from 0001)

RLS is enabled on all three tables (`alter table … enable row level security`). With RLS on and no
policy for a command, that command is denied for anon (default deny).

| Table | Policy | Command | Role | USING | WITH CHECK |
|---|---|---|---|---|---|
| funnel_events | `funnel_events anon insert` | INSERT | anon | — | `true` |
| will_stats | `will_stats anon insert` | INSERT | anon | — | `true` |
| email_subscribers | `email_subscribers anon insert` | INSERT | anon | — | `true` |
| email_subscribers | `email_subscribers anon update self` | UPDATE | anon | `true` | `true` |

No SELECT or DELETE policy exists on any of the three tables.

## What an anon-key holder can do (3 tables × 4 verbs), per the SQL

| Table | INSERT | SELECT | UPDATE | DELETE |
|---|---|---|---|---|
| email_subscribers | **Yes**, any row, any values (`with check (true)`) | No policy → denied | **Policy grants it to every row** (`using (true) with check (true)`); see finding 1 for why it may be inert | No policy → denied |
| funnel_events | **Yes**, any row (spam / skewed analytics possible) | No policy → denied | No policy → denied | No policy → denied |
| will_stats | **Yes**, any row (can pollute the research dataset) | No policy → denied | No policy → denied | No policy → denied |

## Findings

**1. `email_subscribers anon update self` is not "self". (Real, from the SQL.)** The comment in
0001 says the update policy "restricts to the row whose email matches the incoming row so an
attacker cannot rewrite someone else's subscription". The SQL is `using (true) with check (true)`:
there is no email comparison, and RLS cannot see "the incoming request" anyway. As written, the
policy permits an anon holder to update **every** row: overwrite any address, flip `is_test`, change
any column. Whether it is *reachable* depends on a point this SQL cannot settle: Postgres also applies
SELECT policies to the rows an UPDATE (or `ON CONFLICT DO UPDATE`) has to read, and there is no
SELECT policy, so an anon UPDATE with a WHERE clause likely matches zero rows. That is an inference
from Postgres's documented behaviour, **not measured**; it also implies the anon upsert in the 0001
header would fail, which suggests the live database has something this repo lacks. Treat the policy
as a defect either way: the live check is "as anon, `PATCH /rest/v1/email_subscribers?email=eq.<x>`".
Not fixed here (brief: do not edit migrations). A fix would replace the policy, e.g. drop the update
policy and keep the route on the service role, which is what it already uses.

**2. No anon SELECT of email addresses exists in the SQL.** No SELECT policy, no `for all` policy,
and no `to public` policy on `email_subscribers`; the test below asserts this. Two caveats: (a) a
`GRANT select … to anon` or a dashboard-made policy would not appear here; the test also fails on a
`grant select|update|delete|all … to anon|public` in a migration, but cannot see grants made outside
migrations. (b) `insert … returning` / `Prefer: return=representation` needs SELECT, so anon cannot read
back even its own row.

**3. Unrestricted anon INSERT on all three tables.** `with check (true)` means no column constraint
(any `email`, any `is_test`, any payload) and no rate limit at the database. A holder of the public
key can flood `email_subscribers` with junk or third parties' addresses, and pad `funnel_events` /
`will_stats`. This is the stated design of 0001; recorded as a risk, not a bug. Mitigation lives in
the API layer only for traffic that goes through the API, not for direct PostgREST calls.

**4. Migration comment vs SQL drift.** The 0001 header says three routes flip to `supabaseAnon`;
`grep supabaseAnon src/app/api` finds none (all four routes use `supabaseAdmin`).

## The test

`scripts/check-rls-policies.mjs` — a plain node script (the repo has `build` and `lint` scripts and
no `test` script, so no `npm test`). Run: `node scripts/check-rls-policies.mjs [dir]`.

It strips SQL comments, replays `create policy` / `drop policy` / `enable|disable row level security`
across the migration files in order, and fails if on any of the three tables RLS is not enabled, or a
policy for `anon` or `public` (the default when `to` is omitted) covers SELECT, UPDATE or DELETE
(including `for all`), or a migration grants those to anon/public. `alter policy` makes it fail
rather than guess. It also fails if it parsed no policies at all (positive control).

**The one deliberate softness.** Finding 1 is real, so a test that fails on any anon UPDATE would be
red on today's SQL. The check pins exactly one KNOWN finding (`email_subscribers anon update self`,
`using true`, `check true`, command `update`): green on today's SQL, red on any change to it or any
new update policy. `RLS_STRICT=1 node scripts/check-rls-policies.mjs` ignores the pin and **fails on
today's SQL**, which is the honest reading. Remove the pin when a migration replaces the policy.
