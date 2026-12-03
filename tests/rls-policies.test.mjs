// RLS policy guard. Plain node script (the repo has no `test` script / runner).
//   node tests/rls-policies.test.mjs                 -> checks supabase/migrations
//   RLS_MIGRATIONS_DIR=<dir> node tests/rls-policies.test.mjs   -> checks another copy (mutant runs)
//
// Fails if any policy lets anon (or PUBLIC, the default role) SELECT or DELETE on
// email_subscribers, or UPDATE it other than the one documented, known finding below.
// `for all` / no `for` clause covers every verb. See docs/rls-review.md.
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.env.RLS_MIGRATIONS_DIR || join(root, "supabase", "migrations");
const TABLE = "email_subscribers";

// KNOWN FINDING (docs/rls-review.md, finding F1): anon UPDATE using (true). Allowlisted by exact
// policy name so this test still fails on any NEW update grant. Remove once the policy is tightened.
const KNOWN_UPDATE = new Set(["email_subscribers anon update self"]);

export function parsePolicies(sql) {
  const clean = sql.replace(/--[^\n]*/g, "");
  const out = [];
  for (const stmt of clean.split(";")) {
    const m = stmt.match(
      /create\s+policy\s+"([^"]+)"\s+on\s+(?:public\.)?"?(\w+)"?([\s\S]*)/i,
    );
    if (!m) continue;
    const [, name, table, rest] = m;
    const cmd = (rest.match(/\bfor\s+(all|select|insert|update|delete)\b/i)?.[1] || "all").toLowerCase();
    const to = rest.match(/\bto\s+([\w",\s]+?)(?=\s+(?:using|with)\b|$)/i)?.[1];
    const roles = (to || "public").split(",").map((r) => r.replace(/"/g, "").trim().toLowerCase());
    out.push({ name, table: table.toLowerCase(), cmd, roles });
  }
  return out;
}

export function violations(policies) {
  const bad = [];
  for (const p of policies) {
    if (p.table !== TABLE) continue;
    if (!p.roles.some((r) => r === "anon" || r === "public")) continue;
    const verbs = p.cmd === "all" ? ["select", "update", "delete"] : [p.cmd];
    for (const v of verbs) {
      if (v === "insert") continue;
      if (v === "update" && KNOWN_UPDATE.has(p.name) && p.cmd === "update") continue;
      bad.push(`${p.name}: anon ${v.toUpperCase()} on ${TABLE}`);
    }
  }
  return bad;
}

const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const policies = files.flatMap((f) => parsePolicies(readFileSync(join(dir, f), "utf8")));
const bad = violations(policies);

if (!policies.some((p) => p.table === TABLE)) {
  console.log(`FAIL: parsed no policy on ${TABLE} in ${dir} (parser would pass vacuously)`);
  process.exit(1);
}
if (bad.length) {
  console.log(`FAIL (${policies.length} policies parsed in ${files.length} files):`);
  for (const b of bad) console.log("  - " + b);
  process.exit(1);
}
console.log(`PASS: ${policies.length} policies parsed in ${files.length} files; no anon SELECT/DELETE, no unlisted anon UPDATE on ${TABLE}`);
