import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Sparkles, Undo2, Wand2 } from "lucide-react";
import { CELL_NAMES, EMPTY, isLegalMove, replay, type Position } from "./ttt-engine";
import { Board, type Annotation } from "./TicTacToeBoard";
import {
  annotateMoves,
  bestMove,
  solve,
  verdictOf,
  type MoveInfo,
  type Verdict,
} from "./ttt-solver";

/**
 * Interactive playground over the exact solution.
 *
 * Positions are built by playing moves rather than by placing marks freely.
 * That is not a shortcut: the solver only knows positions reachable from an
 * empty board, and free placement would routinely produce states that are
 * unreachable (wrong mark counts, impossible age orderings) and therefore
 * have no defined value.
 */

interface Preset {
  label: string;
  moves: number[];
  hint: string;
}

const PRESETS: Preset[] = [
  { label: "Empty board", moves: [], hint: "X forces a win in 13 — with exactly one opening" },
  { label: "Edge opening", moves: [1], hint: "1.Xa2 — O is already lost, no reply saves it" },
  { label: "Centre opening", moves: [4], hint: "1.Xb2 — a draw, if O answers in a corner" },
  { label: "Corner opening", moves: [0], hint: "1.Xa1 — a draw, if O finds the centre" },
  {
    label: "Inside the draw cycle",
    moves: [4, 0, 1, 7, 2, 3],
    hint: "both players at 3 marks, circling forever",
  },
  {
    label: "Winning attack, ply 8",
    moves: [1, 6, 4, 7, 8, 0, 2, 5],
    hint: "X is 5 plies from mate; every X move here is forced",
  },
];

function VerdictBanner({ verdict, terminal }: { verdict: Verdict; terminal: string | null }) {
  if (terminal) {
    return (
      <div className="rounded-lg bg-primary/10 px-4 py-3 ring-1 ring-primary/30">
        <p className="text-sm font-semibold text-foreground">{terminal}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Three marks in a line, with none of them vanishing.
        </p>
      </div>
    );
  }
  if (verdict.unknown) {
    return (
      <div className="rounded-lg bg-muted px-4 py-3">
        <p className="text-sm font-semibold text-foreground">Unreachable position</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          No sequence of legal moves produces this, so it has no value.
        </p>
      </div>
    );
  }
  const infinite = verdict.outcome === "infinite";
  return (
    <div
      className={`rounded-lg px-4 py-3 ring-1 ${
        infinite ? "bg-amber-500/10 ring-amber-500/30" : "bg-primary/10 ring-primary/30"
      }`}
    >
      <p className="text-sm font-semibold text-foreground">
        {infinite ? "Infinite game" : `${verdict.outcome} forces a win in ${verdict.dist} plies`}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {infinite
          ? "Neither side can force a line. With correct play this repeats forever."
          : "Against any defence, with correct play."}
      </p>
    </div>
  );
}

export default function TicTacToeLab() {
  const [ready, setReady] = useState(false);
  const [moves, setMoves] = useState<number[]>([]);
  const [showValues, setShowValues] = useState(true);
  const [auto, setAuto] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  // Prefer to solve on first view — it is a few hundred milliseconds of
  // main-thread work and the lab may be far down a long page. But never rely
  // on that alone: IntersectionObserver callbacks are throttled in background
  // tabs, so a fallback timer guarantees the lab always becomes usable.
  useEffect(() => {
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      // Yield a frame so the skeleton paints before the solve blocks.
      setTimeout(() => {
        solve();
        setReady(true);
      }, 0);
    };

    const fallback = setTimeout(start, 1200);
    let io: IntersectionObserver | undefined;
    if (host.current && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) start();
        },
        { rootMargin: "200px" }
      );
      io.observe(host.current);
    }
    return () => {
      clearTimeout(fallback);
      io?.disconnect();
    };
  }, []);

  const frames = useMemo(() => replay(moves), [moves]);
  const current = frames[frames.length - 1];
  const pos: Position = current.pos;
  const finished = Boolean(current.win);

  const analysis = useMemo(() => {
    if (!ready || finished) return null;
    return {
      verdict: verdictOf(pos),
      moves: annotateMoves(pos),
      best: bestMove(pos),
    };
  }, [ready, finished, pos]);

  /**
   * Both of these resolve the move against the latest state inside the
   * updater rather than against the position captured at render time. Two
   * clicks landing in the same batch would otherwise both append a move
   * computed from the pre-click board — appending an already-occupied square
   * and silently corrupting the position.
   */
  const play = useCallback((cell: number) => {
    setMoves((m) => {
      const frames = replay(m);
      const cur = frames[frames.length - 1];
      if (cur.win) return m; // game already over
      if (!isLegalMove(cur.pos, cell)) return m; // occupied or out of range
      return [...m, cell];
    });
  }, []);

  const playBest = useCallback(() => {
    if (!ready) return;
    setMoves((m) => {
      const frames = replay(m);
      const cur = frames[frames.length - 1];
      if (cur.win) return m;
      const cell = bestMove(cur.pos);
      return cell === null ? m : [...m, cell];
    });
  }, [ready]);

  // Autoplay: both sides play optimally. In a drawn line this never ends, so
  // it is capped -- which is itself the point being demonstrated.
  useEffect(() => {
    if (!auto || !ready) return;
    if (finished || moves.length >= 40) {
      setAuto(false);
      return;
    }
    const t = setTimeout(playBest, 650);
    return () => clearTimeout(t);
  }, [auto, ready, finished, moves.length, playBest]);

  const annotations = useMemo(() => {
    if (!analysis || !showValues) return undefined;
    const mover = pos.turn;
    const out: Record<number, Annotation> = {};
    for (const m of analysis.moves) {
      out[m.cell] = annotationFor(m, mover);
    }
    return out;
  }, [analysis, showValues, pos.turn]);

  const safeCount = analysis?.moves.filter((m) => m.safe).length ?? 0;
  const terminal = current.win ? `${current.by} wins` : null;

  return (
    <div ref={host} className="space-y-5">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <div className="shrink-0 space-y-3">
          <Board
            pos={pos}
            lastMove={current.played}
            win={current.win}
            annotations={annotations}
            best={showValues && analysis ? analysis.best : null}
            size="lg"
            onCell={ready && !finished ? play : undefined}
          />
          <p className="w-[240px] text-center text-xs text-muted-foreground">
            {finished
              ? "Game over — undo or reset to keep exploring."
              : ready
                ? `${pos.turn} to move. Click a square to play it.`
                : "Solving…"}
          </p>
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          {!ready ? (
            <div className="space-y-3">
              <div className="h-16 animate-pulse rounded-lg bg-muted" />
              <p className="text-xs text-muted-foreground">
                Solving all 116,074 positions in your browser…
              </p>
            </div>
          ) : (
            <>
              <VerdictBanner
                verdict={analysis?.verdict ?? { outcome: "infinite", dist: 0 }}
                terminal={terminal}
              />

              {analysis && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="text-foreground">
                    {safeCount} of {analysis.moves.length}
                  </span>{" "}
                  {analysis.moves.length === 1 ? "move" : "moves"} keep{" "}
                  {pos.turn}'s result.{" "}
                  {safeCount === 1
                    ? "Exactly one — everything else throws the game away."
                    : safeCount === 0
                      ? "The position is already lost; nothing left to protect."
                      : ""}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Btn onClick={playBest} disabled={finished} icon={<Wand2 size={14} />}>
                  Best move
                </Btn>
                <Btn
                  onClick={() => setAuto((a) => !a)}
                  disabled={finished}
                  icon={<Sparkles size={14} />}
                  active={auto}
                >
                  {auto ? "Stop" : "Autoplay both"}
                </Btn>
                <Btn
                  onClick={() => {
                    setAuto(false);
                    setMoves((m) => m.slice(0, -1));
                  }}
                  disabled={moves.length === 0}
                  icon={<Undo2 size={14} />}
                >
                  Undo
                </Btn>
                <Btn
                  onClick={() => {
                    setAuto(false);
                    setMoves([]);
                  }}
                  disabled={moves.length === 0}
                  icon={<RotateCcw size={13} />}
                >
                  Reset
                </Btn>
                <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={showValues}
                    onChange={(e) => setShowValues(e.target.checked)}
                    className="h-3.5 w-3.5 accent-current"
                  />
                  Show move values
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Start from
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p) => {
                    const active = p.moves.join() === moves.join();
                    return (
                      <button
                        key={p.label}
                        type="button"
                        title={p.hint}
                        onClick={() => {
                          setAuto(false);
                          setMoves(p.moves);
                        }}
                        className={[
                          "rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-background text-muted-foreground hover:bg-muted",
                        ].join(" ")}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Moves
                </p>
                {moves.length === 0 ? (
                  <p className="text-xs text-muted-foreground/70">No moves yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {frames.slice(1).map((f, i) => (
                      <span
                        key={i}
                        className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {f.by}
                        {CELL_NAMES[f.played!]}
                        {f.win ? "#" : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {ready && showValues && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3 text-[11px] text-muted-foreground">
          <Legend cls="bg-emerald-500/40">wins for the player to move</Legend>
          <Legend cls="bg-amber-500/40">infinite game</Legend>
          <Legend cls="bg-rose-500/40">loses for the player to move</Legend>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-foreground/50" /> optimal move
          </span>
          <span>numbers are plies to the forced result</span>
        </div>
      )}
    </div>
  );
}

/** A move's colour and badge, from the perspective of the player to move. */
function annotationFor(m: MoveInfo, mover: "X" | "O"): Annotation {
  if (m.immediateWin) return { tone: "good", label: "win" };
  if (m.verdict.outcome === "infinite") return { tone: "neutral", label: "∞" };
  const moverWins = m.verdict.outcome === mover;
  return {
    tone: moverWins ? "good" : "bad",
    label: `${moverWins ? "win" : "loss"} ${m.verdict.dist}`,
  };
}

function Legend({ cls, children }: { cls: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${cls}`} />
      {children}
    </span>
  );
}

function Btn({
  onClick,
  disabled,
  icon,
  active,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  icon: React.ReactNode;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-background text-foreground hover:bg-muted",
        "disabled:opacity-35 disabled:hover:bg-background",
      ].join(" ")}
    >
      {icon}
      {children}
    </button>
  );
}

export { EMPTY };
