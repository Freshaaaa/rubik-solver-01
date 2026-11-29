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
// built once (~1s); the remaining wall is split evenly across the 10 cubes.
// Node budget per cube: NODES_PER_CUBE. Calibrated on the practice set to
// fit the 60-second wall on 1 CPU with margin.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Search nodes spent on one cube before moving on. Calibrated on the
 * practice set: 100M nodes/cube is ~42s of wall for the whole set of 10 on
 * 1 CPU, inside the 60s budget with margin, and scores ~675k. 120M scores
 * ~679k but the wall reaches ~50s — too close to the limit to risk. */
const NODES_PER_CUBE = 100000000;

/** The longest solution accepted, in the half-turn metric. */
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
