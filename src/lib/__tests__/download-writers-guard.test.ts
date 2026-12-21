import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// FLEET GUARD: any module that produces a downloadable file (docx / jspdf / file-saver)
// must be imported by at least one test, so "does the file open and match what the page
// shows" can never be left unchecked for a new or renamed download writer.

const SRC = resolve(__dirname, "../..");
const WRITER = /from\s+["'](docx|jspdf|file-saver|exceljs|pdf-lib|pdfkit|xlsx)["']/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

test("every file-writing module is imported by a test that opens its output", () => {
  const files = walk(SRC);
  const isTest = (f: string) => /(\.test\.tsx?$|__tests__)/.test(f);
  const writers = files.filter((f) => !isTest(f) && WRITER.test(readFileSync(f, "utf8")));
  assert.ok(writers.length > 0, "positive control: expected to find the Word/PDF writers");
  const testSrc = files.filter(isTest).map((f) => readFileSync(f, "utf8")).join("\n");
  const uncovered = writers.filter((f) => {
    const base = f.replace(/^.*\//, "").replace(/\.tsx?$/, "");
    return !new RegExp(`from\\s+["'][^"']*/${base}["']`).test(testSrc);
  });
  assert.deepEqual(
    uncovered.map((f) => f.slice(SRC.length + 1)),
    [],
    "download writers with no test that opens the produced file",
  );
});
