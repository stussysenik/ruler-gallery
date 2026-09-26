#!/usr/bin/env node
import { gzipSync } from 'node:zlib';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../apps/web/dist/', import.meta.url).pathname;
const BUDGET_KB = 80;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

let files;
try {
  files = walk(DIST);
} catch {
  console.error('no dist/ — run `pnpm build` first.');
  process.exit(1);
}

const rows = files
  .map((path) => {
    const buffer = readFileSync(path);
    return { file: path.slice(DIST.length), raw: buffer.length, gzip: gzipSync(buffer, { level: 9 }).length };
  })
  .sort((a, b) => b.gzip - a.gzip);

const kb = (bytes) => (bytes / 1024).toFixed(2).padStart(7);
const total = rows.reduce((n, r) => n + r.gzip, 0);
const js = rows.filter((r) => r.file.endsWith('.js'));
const jsGzip = js.reduce((n, r) => n + r.gzip, 0);

console.log('file'.padEnd(38), 'raw KB'.padStart(8), 'gzip KB'.padStart(9));
console.log('-'.repeat(57));
for (const row of rows) console.log(row.file.padEnd(38), kb(row.raw), kb(row.gzip));
console.log('-'.repeat(57));
console.log('client JS'.padEnd(38), kb(js.reduce((n, r) => n + r.raw, 0)), kb(jsGzip));
console.log(`budget: ${BUDGET_KB} KB gzip — ${jsGzip / 1024 <= BUDGET_KB ? 'PASS' : `OVER by ${((jsGzip / 1024 - BUDGET_KB)).toFixed(2)} KB`}`);
console.log(`dist total: ${kb(total)} KB gzip (${statSync(DIST).isDirectory() ? 'all assets' : ''})`);
