// Rubik's Cube solver entry: a two-phase solver that keeps searching for
// shorter solutions instead of stopping at the first one.
//
// The house baseline (two-phase 1.0.0) answers each cube with its FIRST
// solution of at most 22 moves. This entry runs the same two-phase search
// but does not stop there: for every cube it keeps the best solution found
// and goes on for shorter ones until its node budget is spent. Shorter
// solutions score quadratically more against par (200 + 800*(par/moves)^2),
// so the extra search is the whole edge.
//
// The budget is counted in search nodes, never in wall-clock seconds, so
// two runs of the same set write byte-identical answers. The tables are
// built once (~1s).
//
// ADAPTIVE ALLOCATION (v1.5): a uniform budget caps at ~686k on the practice
// set — 200M and 300M nodes/cube score the same as 150M, because the
// remaining improvements need far more nodes on SPECIFIC cubes (i002 finds
// 19 moves only past 300M nodes; i008 finds 18 only past 1B). A uniform
// budget cannot afford that inside 60s. So this entry probes every cube
// at the full 150M baseline (v1.4 probed at 100M and REGRESSED i005 from
// 18 to 19 moves — the probe must not be cheaper than the uniform baseline),
// then spends the remaining node budget re-solving the LONGEST cubes (the
// ones with the most to gain) with a much larger budget, keeping whichever
// solution is shorter. The probe length decides who gets refined, so the
// allocation adapts to any set of cubes, not just the practice set.
// Total nodes are capped so the wall stays inside 60s on a standard cloud
// 1-CPU runner.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Probe budget: full uniform baseline per cube, so no cube regresses
 * against the 150M uniform entry (v1.4 probed at 100M and lost i005's
 * 18-move solution). */
const PROBE_NODES = 150000000;
/** Refine budget: re-solve a long cube from scratch with this many nodes. */
const REFINE_NODES = 700000000;
/** Total node budget across probe + refine. Calibrated so the wall stays
 * inside 60s on a standard cloud 1-CPU runner (GitHub Actions, Node 22:
 * ~40M nodes/sec). */
const TOTAL_NODES = 2200000000;

/** The longest solution accepted, in the half-turn metric. */
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
const ids = readdirSync(I).sort();
const cubes = new Map();
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  cubes.set(id, cube);
}

// Pass 1 — probe every cube cheaply.
const best = new Map();
let spent = 0;
for (const id of ids) {
  const { moves } = solve(cubes.get(id), { maxLength: MAX_LENGTH, nodes: PROBE_NODES });
  best.set(id, moves ?? []);
  spent += PROBE_NODES;
}

// Pass 2 — refine the longest cubes first, longest = most to gain.
// Order by probe length descending, then by id (deterministic tiebreak).
const order = [...ids].sort((a, b) => {
  const d = best.get(b).length - best.get(a).length;
  return d !== 0 ? d : (a < b ? -1 : 1);
});
for (const id of order) {
  if (spent + REFINE_NODES > TOTAL_NODES) break;
  const { moves } = solve(cubes.get(id), { maxLength: MAX_LENGTH, nodes: REFINE_NODES });
  spent += REFINE_NODES;
  if (moves && moves.length < best.get(id).length) best.set(id, moves);
}

for (const id of ids) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.get(id).map(moveName).join(' ') + '\n');
}
