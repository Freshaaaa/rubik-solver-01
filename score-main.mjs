// Scores main.ts end-to-end on the practice set: runs main.ts as a
// subprocess (so the adaptive allocation in main.ts is exercised, not a
// direct solve() call), then scores the written solutions against the
// practice pars. Usage: node score-main.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const KIT = '/home/hatch/workspace/makefun/rubik-kit/rubiks-cube-solver-01-run-20261129-kit/practice/input';
const PARS = { i001: 14, i002: 15, i003: 14, i004: 14, i005: 16, i006: 14, i007: 14, i008: 15, i009: 16, i010: 15 };
const t0 = Date.now();
const r = spawnSync('node', ['main.ts'], {
  env: { ...process.env, MAKEFUN_INPUT_DIR: KIT, MAKEFUN_OUTPUT_DIR: '/tmp/rubik-adaptive-out' },
  encoding: 'utf8',
});
if (r.status !== 0) {
  console.error('main.ts failed:', r.stderr);
  process.exit(1);
}
const wall = Date.now() - t0;
const lens = [];
let total = 0;
for (const id of Object.keys(PARS).sort()) {
  const text = readFileSync(`/tmp/rubik-adaptive-out/${id}/solution.txt`, 'utf8').trim();
  const len = text === '' ? 0 : text.split(/\s+/).length;
  lens.push(len);
  total += 200 + 800 * (PARS[id] / len) ** 2;
}
console.log('lengths:', lens.join(' '));
console.log('TOTAL SCORE:', Math.round(total * 100), 'wall:', wall, 'ms');
