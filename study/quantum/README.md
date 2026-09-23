# Quantum Tic-Tac-Toe: reproducible study

Rules: `bg2404/infinite-tic-tac-toe` at
`d3efc1679f769e0528cfd2083653f69b50f0c033`. The website's
`src/components/blog/quantum-engine.ts` preserves the production transition body
byte for byte; only dependency declarations are inlined. The article lives at
`/blog/quantum-tic-tac-toe-strategy`.

The scripts use **zero-based** cells; the article uses **1–9**, row-major.
`08` in solver output therefore means squares **1 and 9**, not a move number.

Run commands from the website repository root, or the root of the extracted
study bundle. Node.js with `npx` and a C++20 compiler are required. The recorded
run used Node 24.20.0 and Apple clang 21.0.0. `npx tsx` obtains the TypeScript
runner from npm; no application or cloud service is required.

## Exact conclusions

| Zero-based opening representative | Number of symmetric pairs | W/D/L value |
| --- | ---: | --- |
| 01 | 8 | draw |
| 02 | 4 | draw |
| 04 | 4 | draw |
| 05 | 8 | draw |
| 08 | 2 | X win |
| 13 | 4 | draw |
| 14 | 4 | draw |
| 17 | 2 | draw |

All 36 pairs are covered. Duration-aware minimax returns +11 with terminal
utility `sign(winner) * (20 - moveNumber)`: X can force a win by placement 9,
and O can prevent a forced earlier finish. A separate payoff where simultaneous
opposing lines draw makes every opening draw. These are separate objectives;
delaying a defeat and preventing a sole-player win need not select the same
defense. No stronger claim about a universal fixed move sequence is made.

After X1 08, O2 14/34/45/47 leaves exactly one winning X3 pair:
46/24/46/24 respectively. The other 35 pairs all draw.

## Build and run the independent C++ search

```sh
clang++ -O3 -DNDEBUG -std=c++20 study/quantum/solve.cpp -o /tmp/quantum-solve
/tmp/quantum-solve openings
/tmp/quantum-solve depthroot
/tmp/quantum-solve depthpv
/tmp/quantum-solve responses
/tmp/quantum-solve reply 1 4
/tmp/quantum-solve simdraw
```

The solver reaches terminal positions; no beam, heuristic leaf evaluation,
depth limit, or time cutoff is used. D4 symmetry preserves labelled edges and
classical subscripts. Alpha–beta cache entries carry exact/lower/upper flags.
The C++ cache stores resting positions only; cycle choice is an explicit
adversarial two-way decision by the non-closer, who also places next.
The cached move is only an ordering hint, never a selected move or proof.

`depth-pv.txt` records one duration-optimal line and every placement alternative
on that line. `responses.txt` records all 36 second-move choices. A principal
variation is one path through a strategy, not a certificate covering every
opponent choice on its own; rerun minimax to choose at a different branch.

The binary opening run produced 848,020 resting search calls, 1,409,834 generated
placement children, and 468,277 canonical cache entries. Runtime was about
1.3 seconds on the analysis machine. These are search-work counters, not a
reachable-state census. Collapse terminal checks occur in the caller, so the
program's `terminals` counter is not the number of terminal outcomes evaluated.

## Independent TypeScript check using the pinned game engine

```sh
for pair in 0,1 0,2 0,4 0,5 0,8 1,3 1,4 1,7; do
  npx --yes tsx study/quantum/reference.ts "$pair"
done
DEPTH_METRIC=1 npx --yes tsx study/quantum/reference.ts 0,8
DEPTH_METRIC=1 LIST_RESPONSES=1 npx --yes tsx study/quantum/reference.ts 0,8 1,4
SIMULTANEOUS_DRAW=1 npx --yes tsx study/quantum/reference.ts 0,8
```

Every opening value agrees with C++. The original validation imported the live
production engine directly. This bundled version imports its byte-identical
pinned transition body, making the study usable without the adjacent game repo.
Reference-search settings are fixed for one process, so cached values cannot
leak between payoff conventions.

## Transition parity across implementations

```sh
/tmp/quantum-solve trace 10000 0x6d2b79f5 > /tmp/quantum-cpp.txt
npx --yes tsx study/quantum/parity.ts 10000 0x6d2b79f5 > /tmp/quantum-ts.txt
cmp /tmp/quantum-cpp.txt /tmp/quantum-ts.txt
shasum -a 256 /tmp/quantum-cpp.txt /tmp/quantum-ts.txt
```

Expected: both files have SHA-256
`881f0d528184462f949594d19416994dcad113fa98e17e3cee8c0d1c76714772`.
They contain 94,190 rows (including initial boards), 82,933 spooky placements,
18,581 resolved collapses, and 1,257 forced final-cell placements. Rows compare
the move number, winner, all classical subscripts, and every active edge.
Cycle placement and its chosen collapse are compared as one resting transition;
pending UI metadata is outside this check. This is deterministic sampling,
not a comparison of every reachable internal state.

## Seeded experiments and collapse enumeration

```sh
npx --yes tsx study/quantum/validate-source.ts
npx --yes tsx study/quantum/analyze.ts --check
```

Omit `--check` only when deliberately regenerating `results.json`. To compare
the pinned body against a local copy of the original production source:

```sh
npx --yes tsx study/quantum/validate-source.ts ../infinite-tic-tac-toe/src/utils/quantum.ts
```

The 20,000-game experiment uses a 32-bit LCG seeded with 20260923, uniform legal
pairs, and uniform collapse choices. It finds X/O/draw counts 11639/5769/2592,
36,920 collapses, and 3,359 terminal simultaneous-line decisions.
It exhaustively assigns edges to endpoints for the first 10,000 pending
collapses, deriving the component separately, and compares both valid outcomes.

The first 500 distinct pending states at placement 6 are identified by their
literal state representation, not modulo symmetry. Both continuation boards
are solved to terminal: 195 pairs differ in value; 107 pairs are X-win versus
O-win. The continuation solver memoizes 47,615 nonterminal states. These
frequencies apply only to this sampling protocol, not the entire state space.

The article's tactical histories and simple exact endgame solver are in
`src/components/blog/quantum-analysis.ts`. The website test suite checks each
lesson, the opening classes, the unique reply, and a reachable 13-decision draw.
In the full website checkout, run `npm ci && npm test`.

## Sources and attribution

- Goff, *Quantum tic-tac-toe: A teaching metaphor for superposition in quantum
  mechanics* (2006): https://doi.org/10.1119/1.2213635
- Inventor's rules and original fractional scoring:
  https://cel.edu/Quantum/Tic-Tac-Toe/
- Ishizeki and Matsuura, *Analysis of Quantum Tic-Tac-Toe* (2010), the primary
  exact-solve tables: https://ipsj.ixsq.nii.ac.jp/records/71325
- The result was followed by their *Solving Quantum Tic-Tac-Toe* (2011).

The opening theorem predates this study. The original rules award fractional
points; this app uses a single winner under the same earlier-line ordering.
This study verifies the app's pinned binary outcome convention, not every
variant or multi-game scoring system called Quantum Tic-Tac-Toe.
