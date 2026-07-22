/**
 * Browser port of the study's exact solver
 * (github.com/bg2404/infinite-tic-tac-toe → study/tablebase.ts).
 *
 * The playground runs the real retrograde analysis rather than shipping a
 * precomputed table, so what you see here cannot drift from what the study
 * reports. The whole solve is ~116k positions and takes a few hundred
 * milliseconds; it runs once and is cached at module level.
 *
 * Why retrograde analysis and not minimax: the board never fills, so drawn
 * lines are infinite cycles and the game graph has no bottom. See the post.
 */
import { lineOf, other, type Player, type Position } from "./ttt-engine";

export const enum Label {
  DRAW = 0,
  WIN = 1,
  LOSS = 2,
}

const P10 = [1, 10, 100];
const ABSENT = 9;
const KEY_SPACE = 2_000_000;

function encode(xs: readonly number[], os: readonly number[], turn: number): number {
  let xc = 0;
  let oc = 0;
  for (let i = 0; i < 3; i++) {
    xc += (i < xs.length ? xs[i] : ABSENT) * P10[i];
    oc += (i < os.length ? os[i] : ABSENT) * P10[i];
  }
  return (xc * 1000 + oc) * 2 + turn;
}

const keyOf = (pos: Position) => encode(pos.X, pos.O, pos.turn === "X" ? 0 : 1);

/** Applies a move; returns null when the move completes a line (terminal). */
function successor(pos: Position, cell: number): Position | null {
  const own = [...pos[pos.turn], cell];
  if (own.length > 3) own.shift();
  if (lineOf(own)) return null;
  return pos.turn === "X"
    ? { X: own, O: pos.O, turn: "O" }
    : { X: pos.X, O: own, turn: "X" };
}

export function emptyCells(pos: Position): number[] {
  const occupied = new Set([...pos.X, ...pos.O]);
  const out: number[] = [];
  for (let c = 0; c < 9; c++) if (!occupied.has(c)) out.push(c);
  return out;
}

interface Solved {
  idOf: Int32Array;
  label: Uint8Array;
  /** Plies to the forced result under optimal play; 0 for draws. */
  dist: Int16Array;
  count: number;
  census: { total: number; win: number; loss: number; draw: number };
  solveMs: number;
}

let cached: Solved | null = null;

export function solve(): Solved {
  if (cached) return cached;
  const started = performance.now();

  // 1. Enumerate every position reachable from the empty board.
  const idOf = new Int32Array(KEY_SPACE).fill(-1);
  const positions: Position[] = [{ X: [], O: [], turn: "X" }];
  idOf[keyOf(positions[0])] = 0;

  const childOff: number[] = [0];
  const childIdx: number[] = [];
  const hasWin: boolean[] = [];

  for (let id = 0; id < positions.length; id++) {
    const pos = positions[id];
    let win = false;
    for (const cell of emptyCells(pos)) {
      const next = successor(pos, cell);
      if (next === null) {
        win = true; // an immediate line for the side to move
        continue;
      }
      const k = keyOf(next);
      let cid = idOf[k];
      if (cid === -1) {
        cid = positions.length;
        idOf[k] = cid;
        positions.push(next);
      }
      childIdx.push(cid);
    }
    hasWin.push(win);
    childOff.push(childIdx.length);
  }

  const n = positions.length;

  // 2. Reverse the edges so labels can propagate backwards.
  const parentOff = new Int32Array(n + 1);
  for (const c of childIdx) parentOff[c + 1]++;
  for (let i = 0; i < n; i++) parentOff[i + 1] += parentOff[i];
  const parentIdx = new Int32Array(childIdx.length);
  const cursor = parentOff.slice(0, n);
  for (let p = 0; p < n; p++) {
    for (let e = childOff[p]; e < childOff[p + 1]; e++) {
      parentIdx[cursor[childIdx[e]]++] = p;
    }
  }

  // 3. Retrograde analysis. Unlabelled at the end means DRAW: neither side
  //    can force a win, so play continues forever.
  const label = new Uint8Array(n);
  const dist = new Int16Array(n);
  const remaining = new Int32Array(n);
  for (let i = 0; i < n; i++) remaining[i] = childOff[i + 1] - childOff[i];

  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;
  for (let i = 0; i < n; i++) {
    if (hasWin[i]) {
      label[i] = Label.WIN;
      dist[i] = 1;
      queue[tail++] = i;
    }
  }
  while (head < tail) {
    const s = queue[head++];
    const sLabel = label[s];
    for (let e = parentOff[s]; e < parentOff[s + 1]; e++) {
      const p = parentIdx[e];
      if (label[p] !== Label.DRAW) continue;
      if (sLabel === Label.LOSS) {
        label[p] = Label.WIN;
        dist[p] = dist[s] + 1;
        queue[tail++] = p;
      } else if (--remaining[p] === 0) {
        label[p] = Label.LOSS;
        dist[p] = dist[s] + 1;
        queue[tail++] = p;
      }
    }
  }

  let win = 0;
  let loss = 0;
  let draw = 0;
  for (let i = 0; i < n; i++) {
    if (label[i] === Label.WIN) win++;
    else if (label[i] === Label.LOSS) loss++;
    else draw++;
  }

  cached = {
    idOf,
    label,
    dist,
    count: n,
    census: { total: n, win, loss, draw },
    solveMs: performance.now() - started,
  };
  return cached;
}

// --- querying -------------------------------------------------------------

export type Outcome = "X" | "O" | "infinite";

export interface Verdict {
  outcome: Outcome;
  /** Plies to the forced win under optimal play; 0 when infinite. */
  dist: number;
  /** True when the position is unreachable from an empty board. */
  unknown?: boolean;
}

export function verdictOf(pos: Position, tb = solve()): Verdict {
  const id = tb.idOf[keyOf(pos)];
  if (id === -1) return { outcome: "infinite", dist: 0, unknown: true };
  const lab = tb.label[id];
  if (lab === Label.DRAW) return { outcome: "infinite", dist: 0 };
  const moverWins = lab === Label.WIN;
  return {
    outcome: (moverWins === (pos.turn === "X") ? "X" : "O") as Outcome,
    dist: tb.dist[id],
  };
}

export interface MoveInfo {
  cell: number;
  /** This move completes a line and wins on the spot. */
  immediateWin: boolean;
  /** Verdict of the position this move leads to. */
  verdict: Verdict;
  /** True if the move preserves the result the mover already had. */
  safe: boolean;
}

/** Every legal move, annotated with what it does to the game's value. */
export function annotateMoves(pos: Position, tb = solve()): MoveInfo[] {
  const before = verdictOf(pos, tb);
  const moverIsX = pos.turn === "X";
  const mover: Outcome = moverIsX ? "X" : "O";
  const winningAlready = before.outcome === mover;

  return emptyCells(pos).map((cell) => {
    const next = successor(pos, cell);
    if (next === null) {
      return {
        cell,
        immediateWin: true,
        verdict: { outcome: mover, dist: 0 },
        safe: true,
      };
    }
    const v = verdictOf(next, tb);
    // Keeping a win means moving to a position lost for the opponent; keeping
    // a draw means not handing them a win. If already lost, nothing to keep.
    const safe =
      before.outcome === (moverIsX ? "O" : "X")
        ? true
        : winningAlready
          ? v.outcome === mover
          : v.outcome !== (moverIsX ? "O" : "X");
    return { cell, immediateWin: false, verdict: v, safe };
  });
}

/** Optimal move: win fastest, or hold the draw, or resist longest. */
export function bestMove(pos: Position, tb = solve()): number | null {
  const moves = annotateMoves(pos, tb);
  if (moves.length === 0) return null;
  const mover: Outcome = pos.turn === "X" ? "X" : "O";
  const opponent: Outcome = pos.turn === "X" ? "O" : "X";

  const immediate = moves.find((m) => m.immediateWin);
  if (immediate) return immediate.cell;

  const wins = moves.filter((m) => m.verdict.outcome === mover);
  if (wins.length) {
    return wins.reduce((a, b) => (b.verdict.dist < a.verdict.dist ? b : a)).cell;
  }
  const draws = moves.filter((m) => m.verdict.outcome === "infinite");
  if (draws.length) return draws[0].cell;
  // Lost: drag it out as long as possible.
  return moves.reduce((a, b) =>
    b.verdict.dist > a.verdict.dist ? b : a
  ).cell;
}

export { other };
export type { Player, Position };
