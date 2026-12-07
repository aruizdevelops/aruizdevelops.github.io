import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const skipDirs = new Set(['node_modules', '.next', 'out']);
const skipFiles = new Set(['package-lock.json']);
const codeExt = new Set(['.js', '.mjs', '.css', '.html', '.svg', '.json']);

async function filesUnder(dir) {
  const found = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await filesUnder(full)));
    else if (
      codeExt.has(path.extname(entry.name)) &&
      !entry.name.endsWith('.test.js') &&
      !skipFiles.has(entry.name)
    ) {
      found.push(full);
    }
  }
  return found;
}

test('app source does not render with innerHTML or call localStorage', async () => {
  const needles = [
    'inner' + 'HTML',
    'dangerouslySet' + 'InnerHTML',
    'document.' + 'write',
    'local' + 'Storage',
    'fonts.googleapis',
    'cdn.jsdelivr',
    'unpkg.com',
  ];
  const hits = [];
  for (const file of await filesUnder(root)) {
    const text = await readFile(file, 'utf8');
    for (const needle of needles) {
      if (text.includes(needle)) hits.push(`${path.relative(root, file)}:${needle}`);
    }
  }
  assert.deepEqual(hits, []);
});
