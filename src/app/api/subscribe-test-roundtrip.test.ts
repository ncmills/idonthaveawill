// A test-flagged subscribe for the ONE engine test address must prove the store works.
// Run: npx tsx --test src/app/api/subscribe-test-roundtrip.test.ts
import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";

const ADDR = "belmontmillsllc+sitetest@gmail.com";
const COLS = new Set(["email", "state", "subscribed_at"]);
let table = new Map<string, Record<string, unknown>>();
const calls: string[] = [];
const rows: Record<string, unknown>[] = [];

function stub(id: string, exports: unknown) {
  const filename = require.resolve(id);
  require.cache[filename] = { id: filename, filename, loaded: true, exports, children: [], paths: [] } as unknown as NodeJS.Module;
}
function load(opts: { breakWrite?: boolean; selectThrows?: boolean; deleteFails?: boolean } = {}) {
  table = new Map(); calls.length = 0; rows.length = 0;
  stub("@/lib/supabase", { supabaseAdmin: { from: () => ({
    upsert: async (row: Record<string, unknown>) => {
      calls.push("upsert"); rows.push(row);
      const bad = Object.keys(row).find((k) => !COLS.has(k));
      if (opts.breakWrite || bad) return { error: { code: "42703", message: "column does not exist" } };
      table.set(String(row.email), row); return { error: null };
    },
    select: () => ({ eq: (_c: string, v: string) => ({ maybeSingle: async () => { calls.push("select"); if (opts.selectThrows) throw new Error("network down"); return { data: table.get(v) ?? null, error: null }; } }) }),
    delete: () => ({ eq: async (_c: string, v: string) => { calls.push("delete"); if (opts.deleteFails) return { error: { message: "delete denied" } }; table.delete(v); return { error: null }; } }),
  }) } });
  delete require.cache[require.resolve("./subscribe/route")];
  return require("./subscribe/route") as typeof import("./subscribe/route");
}
const post = (email: string, testHeader = true) =>
  new Request("https://idonthaveawill.com/api/subscribe", { method: "POST", headers: testHeader ? { "x-sn-test-run": "s3cret" } : {}, body: JSON.stringify({ email, state: "ny" }) });

beforeEach(() => { process.env.SIGNAL_TEST_SECRET = "s3cret"; });
afterEach(() => { delete process.env.SIGNAL_TEST_SECRET; });

test("test address with the test header: written, read back, removed, answers stored:true", async () => {
  const { POST } = load();
  const res = await POST(post(ADDR));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true, stored: true });
  assert.deepEqual(calls, ["upsert", "select", "delete"]);
  assert.equal(table.size, 0, "the test row must not be left in the lead list");
});

test("a broken store makes the test-flagged call fail, never success", async () => {
  const { POST } = load({ breakWrite: true });
  const res = await POST(post(ADDR));
  assert.equal(res.status, 500);
  assert.equal((await res.json()).success, undefined);
});

test("any OTHER address with the test header still writes nothing", async () => {
  const { POST } = load();
  const res = await POST(post("someone_else_k3@gmail.com"));
  assert.deepEqual(await res.json(), { success: true });
  assert.deepEqual(calls, []);
});

test("the test address WITHOUT the header is a normal subscribe (stored, not removed)", async () => {
  const { POST } = load();
  const res = await POST(post(ADDR, false));
  assert.equal(res.status, 200);
  assert.equal(table.has(ADDR), true);
});

test("the test path and the real path write the SAME row shape (same columns, same values but the time)", async () => {
  const { POST } = load();
  await POST(post(ADDR, true));
  await POST(post(ADDR, false));
  assert.equal(rows.length, 2, "one upsert from each path");
  const [testRow, realRow] = rows;
  assert.deepEqual(Object.keys(testRow).sort(), Object.keys(realRow).sort(), "the two paths must write the same columns");
  const { subscribed_at: a, ...restTest } = testRow;
  const { subscribed_at: b, ...restReal } = realRow;
  assert.equal(typeof a, "string"); assert.equal(typeof b, "string");
  assert.deepEqual(restTest, restReal);
});

test("read-back that THROWS still deletes the test row and answers 500", async () => {
  const { POST } = load({ selectThrows: true });
  const res = await POST(post(ADDR));
  assert.equal(res.status, 500);
  assert.notEqual((await res.json()).stored, true);
  assert.ok(calls.includes("delete"), "delete must run even when select throws");
  assert.equal(table.size, 0, "the test row must not be left behind");
});

test("a failed delete never answers stored:true", async () => {
  const { POST } = load({ deleteFails: true });
  const res = await POST(post(ADDR));
  assert.equal(res.status, 500);
  assert.notEqual((await res.json()).stored, true);
});
