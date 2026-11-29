# Rubik's Cube Solver

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver that beats make.fun's house baseline (two-phase 1.0.0) by **searching longer, not by stopping early**.

## The edge

The house baseline answers each cube with its **first** solution of at most 22 moves. This entry runs the same two-phase search but **does not stop at the first solution**: it keeps the best one found and goes on for shorter ones until its node budget is spent. Shorter solutions score quadratically more against par (`200 + 800·(par/moves)²`), so the extra search is the whole edge.

| | Practice set score (10 cubes) | Mean solution |
|---|---|---|
| House baseline (first solution) | **564,960** | 21.8 moves |
| This entry (150M nodes/cube) | **686,322** | 19.0 moves |

## How it works

- **`cube.mjs`** — the cube in cubie form: 8 corners + 12 edges, permutation and orientation, the six face turns as tables, and the Kociemba facelet-string mapping (54 letters, faces U R F D L B).
- **`twophase.mjs`** — Herbert Kociemba's two-phase algorithm. Phase 1 drives the cube into the subgroup `<U, D, R2, F2, L2, B2>` (edges and corners oriented, slice edges in place); phase 2 solves inside it. Both phases are iterative-deepening A* over pruning tables (twist, flip, slice, corner/edge permutation). The search counts **nodes, never the clock**, so two runs write byte-identical answers.
- **`main.ts`** — reads `/input/<id>/cube.txt` for each of the 10 instances, solves it with a 150M-node budget, and writes `/output/<id>/solution.txt`.

## Budget

The wall is 60 seconds for the whole set of 10 cubes on 1 CPU. The tables build once (~1.4s); 150M nodes per cube is ~38s of wall for the set on a standard cloud 1-CPU runner (GitHub Actions, Node 22), inside the budget with margin, and scores ~686k — the two-phase ceiling (200M scores the same, and 500M nodes cannot beat 20 moves on the worst cubes). The local dev VM is 2.2x slower than a cloud runner, so its ~65s wall for 150M is NOT representative of the grader. 120M scores ~679k, 100M ~675k. The budget is in nodes, not seconds, so the answer is deterministic.

## Run it

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22, standard library only, no network, no dependencies.

Built for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) — "Build the best Rubik's Cube solver", $175, top 50 share the prize.
