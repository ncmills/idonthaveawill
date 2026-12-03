#!/usr/bin/env node
// RLS policy review, from the migration SQL only (no database connection).
//
// There is no `test` script in package.json, so this is a plain node script:
//   node scripts/check-rls-policies.mjs [migrations-dir]      (default supabase/migrations)
//   RLS_STRICT=1 node scripts/check-rls-policies.mjs          (no known-finding pin)
// Exit 0 = pass, 1 = a rule failed. See docs/rls-review.md.
//
// The anon key ships in the browser, so these policies ARE the access control.
// Rules, for table public.email_subscribers (the lead list):
//   R1  RLS must be enabled (without it every policy is moot and anon has full access).
//   R2  no policy may let anon (or PUBLIC, the default when `to` is omitted) SELECT.
//   R3  no policy may let anon DELETE.
//   R4  no policy may let anon UPDATE, except the one pinned KNOWN_FINDINGS entry below.
//   R5  no `for all` policy and no GRANT select/update/delete/all to anon/public.
// For funnel_events and will_stats: RLS enabled, and no anon SELECT/UPDATE/DELETE.
// `alter policy` is refused (we cannot model it) rather than silently ignored.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const TABLES = ["email_subscribers", "funnel_events", "will_stats"];

// KNOWN FINDING, pinned so the test is green on today's SQL but red on any CHANGE.
// 0001's comment says this policy is restricted to the row whose email matches the incoming
// row; the SQL is `using (true) with check (true)`, i.e. any anon holder may update any row.
// Remove this entry when a migration replaces the policy; RLS_STRICT=1 ignores it.
export const KNOWN_FINDINGS = [
  {
    table: "email_subscribers",
    name: "email_subscribers anon update self",
    cmd: "update",
    using: "true",
    check: "true",
  },
];

export function stripComments(sql) {
  return sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

const norm = (s) => (s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const unq = (s) => s.replace(/"/g, "").replace(/^public\./i, "");

// Returns { policies: Map(key -> policy), rls: Set(table), grants: [], unsupported: [] }
export function parseSql(files) {
  const policies = new Map();
  const rls = new Set();
  const grants = [];
  const unsupported = [];
  for (const { file, sql } of files) {
    for (const raw of stripComments(sql).split(";")) {
      const st = raw.replace(/\s+/g, " ").trim();
      if (!st) continue;
      let m;
      if ((m = /^alter table (?:only )?(?:if exists )?(\S+) enable row level security/i.exec(st))) {
        rls.add(unq(m[1]).toLowerCase());
      } else if ((m = /^alter table (?:only )?(?:if exists )?(\S+) disable row level security/i.exec(st))) {
        rls.delete(unq(m[1]).toLowerCase());
      } else if ((m = /^drop policy (?:if exists )?("[^"]+"|\S+) on (\S+)/i.exec(st))) {
        policies.delete(`${unq(m[2]).toLowerCase()}::${unq(m[1])}`);
      } else if (/^alter policy/i.test(st)) {
        unsupported.push(`${file}: ${st.slice(0, 80)}`);
      } else if ((m = /^create policy ("[^"]+"|\S+) on (\S+)(.*)$/i.exec(st))) {
        const name = unq(m[1]);
        const table = unq(m[2]).toLowerCase();
        const rest = m[3];
        const cmd = (/\bfor (all|select|insert|update|delete)\b/i.exec(rest)?.[1] ?? "all").toLowerCase();
        const toM = /\bto (.+?)(?= using\b| with check\b|$)/i.exec(rest);
        const roles = toM ? toM[1].split(",").map((r) => r.trim().toLowerCase()) : ["public"];
        const using = /\busing \((.*?)\)(?= with check\b|$)/i.exec(rest)?.[1] ?? null;
        const check = /\bwith check \((.*)\)$/i.exec(rest)?.[1] ?? null;
        policies.set(`${table}::${name}`, { table, name, cmd, roles, using: using && norm(using), check: check && norm(check), file });
      } else if (/^grant /i.test(st)) {
        grants.push({ file, st });
      }
    }
  }
  return { policies: [...policies.values()], rls, grants, unsupported };
}

const hitsAnon = (p) => p.roles.some((r) => r === "anon" || r === "public");
const covers = (p, verb) => p.cmd === "all" || p.cmd === verb;

export function review(parsed, { strict = false } = {}) {
  const fails = [];
  for (const u of parsed.unsupported) fails.push(`unparseable statement (refusing to guess): ${u}`);
  for (const t of TABLES) if (!parsed.rls.has(t)) fails.push(`${t}: row level security is not enabled by any migration`);
  for (const p of parsed.policies) {
    if (!TABLES.includes(p.table) || !hitsAnon(p)) continue;
    for (const verb of ["select", "update", "delete"]) {
      if (!covers(p, verb)) continue;
      const known =
        !strict &&
        KNOWN_FINDINGS.some(
          (k) => k.table === p.table && k.name === p.name && k.cmd === verb && p.cmd === verb && k.using === p.using && k.check === p.check,
        );
      if (known) continue;
      const lead = p.table === "email_subscribers" ? "LEAD LIST: " : "";
      fails.push(`${lead}${p.table}: policy "${p.name}" (${p.cmd}, to ${p.roles.join(",")}, using ${p.using}, check ${p.check}) grants anon ${verb.toUpperCase()}`);
    }
  }
  for (const g of parsed.grants) {
    if (/\b(select|update|delete|all)\b/i.test(g.st) && /\bto\b.*\b(anon|public)\b/i.test(g.st) && TABLES.some((t) => g.st.toLowerCase().includes(t))) {
      fails.push(`${g.file}: grant widens anon access: ${g.st.slice(0, 100)}`);
    }
  }
  return fails;
}

export function loadDir(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => ({ file: f, sql: readFileSync(join(dir, f), "utf8") }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? "supabase/migrations";
  const strict = process.env.RLS_STRICT === "1";
  const files = loadDir(dir);
  const parsed = parseSql(files);
  console.log(`parsed ${files.length} migration file(s), ${parsed.policies.length} polic(ies) from ${dir}${strict ? " [strict]" : ""}`);
  for (const p of parsed.policies) console.log(`  ${p.table} | ${p.name} | ${p.cmd} | to ${p.roles.join(",")} | using ${p.using} | check ${p.check}`);
  // Positive control: the parser must have seen the three tables and at least one policy.
  if (parsed.policies.length === 0 || parsed.rls.size === 0) {
    console.error("FAIL: parser found no policies or no RLS statements (cannot read the SQL)");
    process.exit(1);
  }
  const fails = review(parsed, { strict });
  if (fails.length) {
    for (const f of fails) console.error(`FAIL: ${f}`);
    process.exit(1);
  }
  console.log("PASS: no anon SELECT/DELETE, no unpinned anon UPDATE on the three tables; RLS enabled on all three");
}
