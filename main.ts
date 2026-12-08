// Entry program for boost-x-daily-20261207-2000.
// Reads POSTS.json beside the program and copies it byte-for-byte to the
// output folder. The posts on X are the entry; this output is not scored.
// Run: MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(botDir, 'POSTS.json');
let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (err) {
  fail(`could not read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!.toString('utf8'));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown } | null)?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4 || !posts.every((p) => typeof p === 'string')) {
  fail('POSTS.json must hold a "posts" array of 1 to 4 address strings');
}

const seen = new Set<string>();
const accounts = new Set<string>();
for (const p of posts as string[]) {
  const match = /^https?:\/\/(www\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(p);
  if (!match) {
    fail(`not an X post address: ${p}`);
  }
  const [, , , account, statusId] = match;
  if (seen.has(statusId)) {
    fail(`duplicate post in POSTS.json: ${p}`);
  }
  seen.add(statusId);
  accounts.add(account.toLowerCase());
}
if (accounts.size !== 1) {
  fail(`POSTS.json posts must all come from one X account, found: ${[...accounts].join(', ')}`);
}
console.error(`main.ts: handing over ${posts.length} post(s) for scoring`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), raw!);
