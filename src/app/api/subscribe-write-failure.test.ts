// /api/subscribe must never say "signed up" when nothing was stored.
// Run: npx tsx --test src/app/api/subscribe-write-failure.test.ts
//
// Regression for 2026-11-24 (4da87b0): the upsert sent `is_test`, a column
// email_subscribers does not have. PostgREST rejected every row (42703) and the
// route still answered { success: true }, so sign-ups silently stored nothing
// from 2026-11-24 to 2026-12-20.
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";

// Columns email_subscribers actually has (checked read-only against production
// 2026-12-20: selecting is_test returns 42703).
const EMAIL_SUBSCRIBERS_COLUMNS = new Set(["email", "state", "subscribed_at"]);

const rows: Record<string, unknown>[] = [];

function stub(id: string, exports: unknown) {
  const filename = require.resolve(id);
  require.cache[filename] = { id: filename, filename, loaded: true, exports, children: [], paths: [] } as unknown as NodeJS.Module;
}

// A fake table that behaves like PostgREST: an unknown column fails the whole row.
function load(opts: { failAll?: boolean } = {}) {
  rows.length = 0;
  stub("@/lib/supabase", {
    supabaseAdmin: {
      from: (table: string) => ({
        upsert: async (row: Record<string, unknown>) => {
          assert.equal(table, "email_subscribers");
          if (opts.failAll) return { error: { code: "08006", message: "connection failure" } };
          const bad = Object.keys(row).find((k) => !EMAIL_SUBSCRIBERS_COLUMNS.has(k));
          if (bad) return { error: { code: "42703", message: `column email_subscribers.${bad} does not exist` } };
          rows.push(row);
          return { error: null };
        },
      }),
    },
  });
  delete require.cache[require.resolve("./subscribe/route")];
  return require("./subscribe/route") as typeof import("./subscribe/route");
}

afterEach(() => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_AUDIENCE_ID;
});

const post = (email = "real_person_q7@gmail.com") =>
  new Request("https://idonthaveawill.com/api/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, state: "ny" }),
  });

test("upsert sends only columns email_subscribers has, and the row is stored", async () => {
  const { POST } = load();
  const res = await POST(post());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true });
  assert.equal(rows.length, 1, "no row stored");
  assert.equal(rows[0].email, "real_person_q7@gmail.com");
  assert.equal(rows[0].state, "NY");
});

test("a failed write returns an error, never success", async () => {
  const origError = console.error;
  const origLog = console.log;
  console.error = () => {};
  console.log = () => {};
  try {
    const { POST } = load({ failAll: true });
    const res = await POST(post());
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.success, undefined);
    assert.ok(typeof body.error === "string" && body.error.length > 0);
  } finally {
    console.error = origError;
    console.log = origLog;
  }
});
