/**
 * Minimal rules engine for the Infinite (vanishing) Tic-Tac-Toe variant,
 * used by the post's figures so the diagrams are replayed from move lists
 * rather than hand-drawn.
 *
 * Rule: each player keeps at most 3 marks. Placing a 4th removes that
 * player's oldest mark, and the removal happens BEFORE the win check --
 * so a line completed only through a vanishing mark does not count.
 */

export type Player = "X" | "O";

export const CELL_NAMES = [
  "a1", "a2", "a3",
  "b1", "b2", "b3",
  "c1", "c2", "c3",
] as const;

export const LINES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

/** Marks are stored oldest-first, which is what decides who vanishes next. */
export interface Position {
  X: number[];
  O: number[];
  turn: Player;
}

export const EMPTY: Position = { X: [], O: [], turn: "X" };

export const other = (p: Player): Player => (p === "X" ? "O" : "X");

/** The completed line, if these three cells form one. */
export function lineOf(cells: readonly number[]): readonly number[] | null {
  if (cells.length !== 3) return null;
  const s = [...cells].sort((a, b) => a - b);
  return LINES.find((l) => l[0] === s[0] && l[1] === s[1] && l[2] === s[2]) ?? null;
}

/**
 * Whether `cell` can legally be played in `pos`. Callers taking moves from
 * user input must check this: playing an occupied square would push a
 * duplicate into the owner's mark list and silently corrupt the position.
 */
export function isLegalMove(pos: Position, cell: number): boolean {
  if (!Number.isInteger(cell) || cell < 0 || cell > 8) return false;
  return !pos.X.includes(cell) && !pos.O.includes(cell);
}

export function step(pos: Position, cell: number): { pos: Position; win: readonly number[] | null } {
  const own = [...pos[pos.turn], cell];
  if (own.length > 3) own.shift();
  const next: Position =
    pos.turn === "X"
      ? { X: own, O: pos.O, turn: "O" }
      : { X: pos.X, O: own, turn: "X" };
  return { pos: next, win: lineOf(own) };
}

export interface Frame {
  pos: Position;
  /** Cell played to reach this frame; null for the starting frame. */
  played: number | null;
  /** Who played it. */
  by: Player | null;
  /** Winning line, if this move ended the game. */
  win: readonly number[] | null;
}

export function replay(moves: readonly number[], start: Position = EMPTY): Frame[] {
  const frames: Frame[] = [{ pos: start, played: null, by: null, win: null }];
  let cur = start;
  for (const m of moves) {
    const by = cur.turn;
    const r = step(cur, m);
    frames.push({ pos: r.pos, played: m, by, win: r.win });
    cur = r.pos;
    if (r.win) break;
  }
  return frames;
}

/** Owner of a cell, plus whether that mark is the next to vanish. */
export function cellState(pos: Position, cell: number): { owner: Player | null; vanishing: boolean } {
  const xi = pos.X.indexOf(cell);
  if (xi !== -1) return { owner: "X", vanishing: pos.X.length === 3 && xi === 0 };
  const oi = pos.O.indexOf(cell);
  if (oi !== -1) return { owner: "O", vanishing: pos.O.length === 3 && oi === 0 };
  return { owner: null, vanishing: false };
}

/** Stable key for a position, used to detect when a line starts repeating. */
export function positionKey(pos: Position): string {
  return `${pos.X.join(",")}|${pos.O.join(",")}|${pos.turn}`;
}
