import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// December 2026 Next.js security release: patched on the 15.5 line is 15.5.31.
const FLOOR = [15, 5, 31] as const;

function parse(v: string): number[] {
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(v);
  assert.ok(m, `unparseable version: ${v}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function atLeastFloorOn15_5(v: string): boolean {
  const [a, b, c] = parse(v);
  return a === FLOOR[0] && b === FLOOR[1] && c >= FLOOR[2];
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));

test("package.json declares next and eslint-config-next at the patched 15.5 floor", () => {
  for (const name of ["next", "eslint-config-next"]) {
    const range: string = pkg.dependencies?.[name] ?? pkg.devDependencies?.[name];
    assert.ok(range, `${name} not declared`);
    assert.ok(atLeastFloorOn15_5(range), `${name} declared ${range}, below 15.5.31`);
  }
});

test("every locked copy of next, @next/* and eslint-config-next is at the floor", () => {
  const copies = Object.entries<{ version: string }>(lock.packages).filter(([p]) =>
    /node_modules\/(next|eslint-config-next|@next\/(env|swc-[a-z0-9-]+))$/.test(p) &&
    !/eslint-plugin/.test(p),
  );
  assert.ok(copies.some(([p]) => p.endsWith("node_modules/next")), "no locked next");
  for (const [p, info] of copies) {
    assert.ok(atLeastFloorOn15_5(info.version), `${p} locked at ${info.version}, below 15.5.31`);
  }
});
