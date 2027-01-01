// Guard: every tool a build, prebuild or postbuild script calls must be
// declared in this repo's own package.json (dependencies or devDependencies).
// Otherwise a clean install cannot run the build: the tool is fetched on the
// fly, or not at all.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';

// Shell words and node itself: not npm packages, so they never need declaring.
const SYSTEM = new Set(['node', 'sh', 'bash', 'echo', 'rm', 'cp', 'mv', 'mkdir', 'cd', 'cat', 'test', 'true', 'false', 'env', 'npm', 'exit']);

function undeclaredTools(pkg) {
  const declared = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
  const missing = [];
  for (const key of ['build', 'prebuild', 'postbuild']) {
    for (const segment of (pkg.scripts?.[key] ?? '').replace(/[()]/g, ' ').split(/&&|\|\||;|\|/)) {
      const words = segment.trim().split(/\s+/);
      let i = words[0] === 'npx' ? 1 : 0;
      while (words[i] && (words[i].startsWith('-') || /^\w+=/.test(words[i]))) i++;
      const word = words[i] ?? '';
      const tool = word.startsWith('@') ? word : word.split('@')[0];
      if (!tool || tool.includes('/') || SYSTEM.has(tool) || declared.has(tool)) continue;
      missing.push(`${key}: ${tool}`);
    }
  }
  return missing;
}

test('every tool a build, prebuild or postbuild script calls is declared in package.json', () => {
  const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
  assert.deepEqual(undeclaredTools(pkg), []);
});

test('positive control: the guard does flag an undeclared npx tool', () => {
  assert.deepEqual(undeclaredTools({ scripts: { prebuild: 'npx tsx scripts/x.ts' } }), ['prebuild: tsx']);
  assert.deepEqual(undeclaredTools({ scripts: { postbuild: 'node a.js && (npx tsx b.ts || true)' } }), ['postbuild: tsx']);
});
