import { readFileSync } from 'node:fs';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
const PARS = { i001:14, i002:15, i003:14, i004:14, i005:16, i006:14, i007:14, i008:15, i009:16, i010:15 };
const KIT = '/home/hatch/workspace/makefun/rubik-kit/rubiks-cube-solver-01-run-20261129-kit/practice/input';
const nodes = Number(process.argv[2] || 50000000);
const t0 = Date.now();
initTables();
let total = 0; const lens = [];
for (const id of Object.keys(PARS).sort()) {
  const facelets = readFileSync(`${KIT}/${id}/cube.txt`, 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  const s0 = Date.now();
  const { moves, nodes: used } = solve(cube, { maxLength: 22, nodes });
  const ms = Date.now() - s0;
  const ok = moves && cube.clone().apply(moves).isSolved();
  const par = PARS[id];
  const pts = ok ? 200 + 800 * Math.min(1, par / moves.length) ** 2 : 0;
  total += pts; lens.push(moves ? moves.length : '-');
  console.log(id, 'len', moves ? moves.length : 'NONE', 'pts', pts.toFixed(1), 'nodes', used, ms + 'ms');
}
console.log('lengths:', lens.join(' '));
console.log('TOTAL SCORE:', Math.round(total * 1000 / 10), 'wall:', Date.now() - t0, 'ms');
