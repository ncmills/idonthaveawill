import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image, { alt } from "./opengraph-image";

const dir = join(process.cwd(), "src/app");
const png = readFileSync(join(dir, "opengraph-card.png"));

test("link preview is a 1200 by 630 PNG under 300 KB", () => {
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(png.length < 300 * 1024);
});
test("the route serves that picture, with a matching cache-buster line", async () => {
  assert.ok(Buffer.from(await (await Image()).arrayBuffer()).equals(png));
  const src = readFileSync(join(dir, "opengraph-image.tsx"), "utf8");
  assert.ok(src.includes("card sha256: " + createHash("sha256").update(png).digest("hex").slice(0, 16)));
});
test("says what it shows", () => {
  assert.match(alt, /unsigned last will and testament/);
});
