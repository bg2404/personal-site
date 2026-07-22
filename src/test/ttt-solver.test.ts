import { describe, expect, it } from "vitest";
import { EMPTY, isLegalMove, replay, type Position } from "@/components/blog/ttt-engine";
import { annotateMoves, bestMove, solve, verdictOf } from "@/components/blog/ttt-solver";

/**
 * Guards the browser solver against the numbers reported by the study
 * (github.com/bg2404/infinite-tic-tac-toe → study/). If the port ever drifts
 * from the write-up, these fail.
 */

const CELL = { a1: 0, a2: 1, a3: 2, b1: 3, b2: 4, b3: 5, c1: 6, c2: 7, c3: 8 };
const after = (moves: number[]): Position => replay(moves).at(-1)!.pos;

describe("exact solve of Infinite mode", () => {
  it("reproduces the study's census of the state space", () => {
    expect(solve().census).toEqual({
      total: 116074,
      win: 78613,
      loss: 24268,
      draw: 13193,
    });
  });

  it("finds X's forced win from the empty board in 13 plies", () => {
    expect(verdictOf(EMPTY)).toEqual({ outcome: "X", dist: 13 });
  });

  it("wins from every edge opening and only draws from centre and corners", () => {
    const verdicts = Object.entries(CELL).map(([name, cell]) => {
      const v = verdictOf(after([cell]));
      return [name, v.outcome === "X" ? `X in ${v.dist}` : "infinite"];
    });
    expect(Object.fromEntries(verdicts)).toEqual({
      a1: "infinite", a2: "X in 12", a3: "infinite",
      b1: "X in 12", b2: "infinite", b3: "X in 12",
      c1: "infinite", c2: "X in 12", c3: "infinite",
    });
  });

  it("leaves O exactly one saving reply to a corner opening: the centre", () => {
    const safe = annotateMoves(after([CELL.a1]))
      .filter((m) => m.safe)
      .map((m) => m.cell);
    expect(safe).toEqual([CELL.b2]);
  });

  it("leaves O no saving reply at all to an edge opening", () => {
    // Every reply still leaves X with a forced win.
    const replies = annotateMoves(after([CELL.a2]));
    expect(replies).toHaveLength(8);
    expect(replies.filter((m) => m.verdict.outcome !== "X")).toHaveLength(0);
  });

  it("treats every move in an already-lost position as 'safe'", () => {
    // "Safe" means it does not worsen the mover's result. Once O is lost after
    // an edge opening there is nothing left to throw away, so the blunder
    // metric is vacuous there -- which is why the study excludes lost
    // positions from its blunder rates.
    expect(annotateMoves(after([CELL.a2])).every((m) => m.safe)).toBe(true);
  });

  it("gives O the four corners as saving replies to a centre opening", () => {
    const safe = annotateMoves(after([CELL.b2]))
      .filter((m) => m.safe)
      .map((m) => m.cell);
    expect(safe).toEqual([CELL.a1, CELL.a3, CELL.c1, CELL.c3]);
  });

  it("plays out the study's 13-ply winning line", () => {
    // a2 c1 b2 c2 c3 a1 a3 b3 c1 b2 b1 a2 a1 -- X wins on the left column.
    const line = [1, 6, 4, 7, 8, 0, 2, 5, 6, 4, 3, 1, 0];
    const frames = replay(line);
    expect(frames.at(-1)!.win).toEqual([0, 3, 6]);
    expect(frames).toHaveLength(line.length + 1);
  });

  it("closes the centre-opening draw into an 8-ply cycle", () => {
    // Both sides holding the draw returns to the ply-5 position at ply 13.
    let pos = after([CELL.b2]);
    const seen = new Map<string, number>();
    const key = (p: Position) => `${p.X}|${p.O}|${p.turn}`;
    seen.set(key(pos), 0);
    let period = 0;
    for (let ply = 1; ply <= 40; ply++) {
      pos = replay([bestMove(pos)!], pos).at(-1)!.pos;
      const k = key(pos);
      if (seen.has(k)) {
        period = ply - seen.get(k)!;
        break;
      }
      seen.set(k, ply);
    }
    expect(period).toBe(8);
  });

  it("rejects replaying an occupied square", () => {
    // The playground takes moves from clicks; two landing in one React batch
    // would both be computed from the pre-click board. Without this guard the
    // second appends an occupied square and corrupts the mark list.
    const pos = after([CELL.a1, CELL.b2]);
    expect(isLegalMove(pos, CELL.a1)).toBe(false);
    expect(isLegalMove(pos, CELL.b2)).toBe(false);
    expect(isLegalMove(pos, CELL.c3)).toBe(true);
    expect(isLegalMove(pos, 9)).toBe(false);
    expect(isLegalMove(pos, -1)).toBe(false);
  });

  it("still allows a square whose mark has since vanished", () => {
    // X plays a1, a2, b1 (no line), then c3 as a fourth mark — which expires
    // a1 and frees that square for either player again.
    const pos = after([
      CELL.a1, CELL.b2,
      CELL.a2, CELL.b3,
      CELL.b1, CELL.c1,
      CELL.c3,
    ]);
    expect(pos.X).toEqual([CELL.a2, CELL.b1, CELL.c3]);
    expect(isLegalMove(pos, CELL.a1)).toBe(true);
  });

  it("marks a position unreachable rather than guessing", () => {
    // X holds three marks but O has none and it is O to move -- impossible.
    expect(verdictOf({ X: [0, 1, 2], O: [], turn: "O" }).unknown).toBe(true);
  });
});
