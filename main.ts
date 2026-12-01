// Entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261201-0600, Node 22, standard library only).
// It copies POSTS.json from the repository root to /output/POSTS.json
// and exits 0. The entry itself is the four X posts listed in POSTS.json:
// each one quotes a different recent post of @makefunai's pool (floor post
// 2127044154693984262 on), from the single public account @cekingzZ,
// carrying make.fun and the play code makefun-bilberry-cradle-camera.
// The house reads POSTS.json from this repository and each post's
// reposts, quotes and likes from X; nothing this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log('Copied POSTS.json to the output directory.');

// Validate the copied file: every entry must be a post URL of the form
// https://x.com/<handle>/status/<id>, then report how many were checked.
let copied: unknown;
try {
  copied = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POSTS.json'), 'utf8'));
} catch (err) {
  console.error(`POSTS.json is invalid: not valid JSON — ${(err as Error).message}`);
  process.exit(1);
}
const urls: unknown = (copied as { posts?: unknown }).posts;
if (!Array.isArray(urls)) {
  console.error('POSTS.json is invalid: expected a "posts" array.');
  process.exit(1);
}
for (const url of urls) {
  if (typeof url !== 'string' || !POST_URL.test(url)) {
    console.error(`POSTS.json is invalid: bad post URL ${JSON.stringify(url)}.`);
    process.exit(1);
  }
}
const seen = new Set<string>();
for (const url of urls as string[]) {
  if (seen.has(url)) {
    console.error(`POSTS.json is invalid: duplicate post URL ${url}.`);
    process.exit(1);
  }
  seen.add(url);
}
console.log(`Validated ${urls.length} post URLs in POSTS.json.`);
