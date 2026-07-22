import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import {
  CELL_NAMES,
  EMPTY,
  cellState,
  positionKey,
  replay,
  type Frame,
  type Player,
  type Position,
} from "./ttt-engine";

/**
 * Figures for the "solving infinite tic-tac-toe" post. Every diagram is
 * replayed from a move list through the shared rules engine, so the boards
 * cannot drift out of sync with the lines quoted in the text.
 */

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

const markColor = (p: Player) =>
  p === "X" ? "text-primary" : "text-accent";

interface BoardProps {
  pos: Position;
  lastMove?: number | null;
  win?: readonly number[] | null;
  /** Cells to call out, e.g. the only move that holds a draw. */
  mark?: readonly number[];
  size?: "sm" | "md";
  onCell?: (cell: number) => void;
  selected?: number | null;
}

function Board({
  pos,
  lastMove = null,
  win = null,
  mark = [],
  size = "md",
  onCell,
  selected = null,
}: BoardProps) {
  const box = size === "sm" ? "w-[132px]" : "w-[192px]";
  const text = size === "sm" ? "text-lg" : "text-2xl";

  return (
    <div className={`${box} grid grid-cols-3 gap-1.5 shrink-0`}>
      {Array.from({ length: 9 }, (_, cell) => {
        const { owner, vanishing } = cellState(pos, cell);
        const inWin = win?.includes(cell) ?? false;
        const isMarked = mark.includes(cell);
        const isSelected = selected === cell;
        const interactive = Boolean(onCell);

        const Tag = interactive ? "button" : "div";
        return (
          <Tag
            key={cell}
            {...(interactive
              ? {
                  type: "button" as const,
                  onClick: () => onCell?.(cell),
                  "aria-label": `${CELL_NAMES[cell]}${owner ? `, ${owner}` : ", empty"}`,
                  "aria-pressed": isSelected,
                }
              : {})}
            className={[
              "aspect-square rounded-lg flex items-center justify-center font-semibold transition-all duration-200",
              text,
              inWin
                ? "bg-primary/15 ring-2 ring-primary"
                : isSelected
                  ? "bg-primary/10 ring-2 ring-primary/60"
                  : isMarked
                    ? "bg-accent/10 ring-2 ring-accent/50"
                    : "bg-muted/60",
              lastMove === cell && !inWin ? "ring-2 ring-foreground/20" : "",
              interactive ? "hover:bg-muted cursor-pointer" : "",
            ].join(" ")}
          >
            <span
              className={[
                owner ? markColor(owner) : "text-muted-foreground/35",
                vanishing ? "opacity-30" : "",
                "transition-opacity duration-300",
              ].join(" ")}
            >
              {owner ?? (isMarked ? "·" : "")}
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

function Figure({
  caption,
  children,
}: {
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className="my-10 rounded-xl border border-border bg-card p-5 sm:p-6">
      {children}
      <figcaption className="mt-5 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

/** Prev / play / next transport shared by the replay figures. */
function Transport({
  index,
  count,
  setIndex,
  playing,
  setPlaying,
  label,
}: {
  index: number;
  count: number;
  setIndex: (i: number) => void;
  playing: boolean;
  setPlaying: (p: boolean) => void;
  label: string;
}) {
  const btn =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-35 disabled:hover:bg-background";
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={btn}
        onClick={() => {
          setPlaying(false);
          setIndex(Math.max(0, index - 1));
        }}
        disabled={index === 0}
        aria-label="Previous move"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => setPlaying(!playing)}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          setPlaying(false);
          setIndex(Math.min(count - 1, index + 1));
        }}
        disabled={index === count - 1}
        aria-label="Next move"
      >
        <ChevronRight size={16} />
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          setPlaying(false);
          setIndex(0);
        }}
        aria-label="Restart"
      >
        <RotateCcw size={14} />
      </button>
      <span className="ml-1 text-xs tabular-nums text-muted-foreground">{label}</span>
    </div>
  );
}

function useAutoplay(playing: boolean, setIndex: React.Dispatch<React.SetStateAction<number>>, count: number, ms = 900) {
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), ms);
    return () => clearInterval(t);
  }, [playing, count, ms, setIndex]);
}

/** "1.Xa2 2.Oc1 …" move list with the current move highlighted. */
function MoveList({
  frames,
  index,
  onPick,
  cycleFrom,
}: {
  frames: Frame[];
  index: number;
  onPick: (i: number) => void;
  cycleFrom?: number;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {frames.slice(1).map((f, i) => {
        const active = i + 1 === index;
        const repeats = cycleFrom !== undefined && i + 1 > cycleFrom;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i + 1)}
            className={[
              "rounded px-1.5 py-0.5 font-mono text-[11px] transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : repeats
                  ? "text-muted-foreground/50 hover:bg-muted"
                  : "text-muted-foreground hover:bg-muted",
            ].join(" ")}
          >
            {f.by}
            {CELL_NAMES[f.played!]}
            {f.win ? "#" : ""}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Figure 1 — the verdict of every opening move
// ---------------------------------------------------------------------------

type Verdict = "X" | "infinite";

interface OpeningInfo {
  kind: "corner" | "edge" | "center";
  verdict: Verdict;
  /** Replies that avoid an immediate forced loss. */
  saving: number[];
}

// Solver output: all four edges win for X; center and corners are draws.
const OPENINGS: OpeningInfo[] = [
  { kind: "corner", verdict: "infinite", saving: [4] },
  { kind: "edge", verdict: "X", saving: [] },
  { kind: "corner", verdict: "infinite", saving: [4] },
  { kind: "edge", verdict: "X", saving: [] },
  { kind: "center", verdict: "infinite", saving: [0, 2, 6, 8] },
  { kind: "edge", verdict: "X", saving: [] },
  { kind: "corner", verdict: "infinite", saving: [4] },
  { kind: "edge", verdict: "X", saving: [] },
  { kind: "corner", verdict: "infinite", saving: [4] },
];

export function OpeningVerdicts() {
  const [pick, setPick] = useState(1); // the edge opening, the surprising one
  const info = OPENINGS[pick];
  const after: Position = { X: [pick], O: [], turn: "O" };

  return (
    <Figure
      caption={
        <>
          Every one of X's nine opening moves, coloured by its exact value. Click a
          square to see O's position after it. Verdicts come from a complete
          retrograde solve of all 116,074 reachable positions.
        </>
      }
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        <div>
          <div className="w-[192px] grid grid-cols-3 gap-1.5">
            {OPENINGS.map((o, cell) => (
              <button
                key={cell}
                type="button"
                onClick={() => setPick(cell)}
                aria-pressed={pick === cell}
                aria-label={`${CELL_NAMES[cell]}, ${o.kind}, ${
                  o.verdict === "X" ? "X forces a win" : "infinite game"
                }`}
                className={[
                  "aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all duration-200",
                  o.verdict === "X"
                    ? "bg-primary/15 hover:bg-primary/25"
                    : "bg-muted/60 hover:bg-muted",
                  pick === cell ? "ring-2 ring-foreground/40" : "",
                ].join(" ")}
              >
                <span
                  className={`text-lg font-semibold ${
                    o.verdict === "X" ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {o.verdict === "X" ? "X" : "∞"}
                </span>
                <span className="font-mono text-[9px] text-muted-foreground">
                  {CELL_NAMES[cell]}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary/40" /> X forces a win
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/30" /> infinite game
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-foreground">
            <span className="font-mono">1. X{CELL_NAMES[pick]}</span>{" "}
            <span className="text-muted-foreground">({info.kind})</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {info.verdict === "X" ? (
              <>
                <strong className="text-foreground">X forces a win in 13 plies.</strong>{" "}
                No reply saves O — all five distinct answers lose.
              </>
            ) : info.kind === "center" ? (
              <>
                <strong className="text-foreground">Infinite game</strong>, but only if
                O answers in a <strong className="text-foreground">corner</strong>. The
                four corners are marked below; anything else loses.
              </>
            ) : (
              <>
                <strong className="text-foreground">Infinite game</strong>, but only if
                O answers in the <strong className="text-foreground">centre</strong>. It
                is the single saving reply out of eight.
              </>
            )}
          </p>
          <div className="mt-4 flex items-center gap-4">
            <Board pos={after} lastMove={pick} mark={info.saving} size="sm" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {info.saving.length === 0 ? (
                <>O has no saving move.</>
              ) : (
                <>
                  O must play{" "}
                  <span className="font-mono text-accent">
                    {info.saving.map((c) => CELL_NAMES[c]).join(" / ")}
                  </span>
                  .
                  <br />
                  <span className="text-muted-foreground/70">
                    {info.saving.length} of {8} replies survive.
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </Figure>
  );
}

// ---------------------------------------------------------------------------
// Figure 2 — the 13-ply forced win
// ---------------------------------------------------------------------------

// a2 c1 b2 c2 c3 a1 a3 b3 c1 b2 b1 a2 a1
const WIN_LINE_MOVES = [1, 6, 4, 7, 8, 0, 2, 5, 6, 4, 3, 1, 0];

export function ForcedWinReplay() {
  const frames = useMemo(() => replay(WIN_LINE_MOVES), []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useAutoplay(playing, setIndex, frames.length);

  const f = frames[index];

  return (
    <Figure
      caption={
        <>
          X's forced win after the edge opening, with O defending as long as
          possible. Faded marks are about to vanish. The three marks that win are
          played on plies 9, 11 and 13 — two of them on squares O had occupied
          earlier and since lost. X's first four marks never appear in the final
          line; they exist only to force O's replies, then expire.
        </>
      }
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        <Board pos={f.pos} lastMove={f.played} win={f.win} />
        <div className="min-w-0 flex-1">
          <Transport
            index={index}
            count={frames.length}
            setIndex={setIndex}
            playing={playing}
            setPlaying={setPlaying}
            label={index === 0 ? "start" : `ply ${index} of ${frames.length - 1}`}
          />
          <div className="mt-4">
            <MoveList frames={frames} index={index} onPick={(i) => { setPlaying(false); setIndex(i); }} />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {f.win ? (
              <>
                <strong className="text-foreground">X wins.</strong> The three surviving
                X marks form a line — the two X marks played earlier have already
                vanished.
              </>
            ) : index === 0 ? (
              <>Empty board, X to move. The solve says X wins in 13 plies.</>
            ) : (
              <>
                {f.by} plays{" "}
                <span className="font-mono text-foreground">{CELL_NAMES[f.played!]}</span>.
                {f.pos.X.length === 3 && f.pos.O.length === 3
                  ? " Both players are now at their 3-mark ceiling — every move from here vanishes something."
                  : ""}
              </>
            )}
          </p>
        </div>
      </div>
    </Figure>
  );
}

// ---------------------------------------------------------------------------
// Figure 3 — the draw that is literally a loop
// ---------------------------------------------------------------------------

// After 1.Xb2. Then: a1 a2 c2 a3 b1 b3 c3 b2 a1 a2 c2 a3 b1
const CYCLE_START: Position = { X: [4], O: [], turn: "O" };
const CYCLE_MOVES = [0, 1, 7, 2, 3, 5, 8, 4, 0, 1, 7, 2, 3];

export function DrawCycleReplay() {
  const frames = useMemo(() => replay(CYCLE_MOVES, CYCLE_START), []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useAutoplay(playing, setIndex, frames.length, 800);

  // Find the first repeated position: that is where the game becomes a loop.
  const { firstSeenAt, period } = useMemo(() => {
    const seen = new Map<string, number>();
    for (let i = 0; i < frames.length; i++) {
      const k = positionKey(frames[i].pos);
      const prev = seen.get(k);
      if (prev !== undefined) return { firstSeenAt: prev, period: i - prev };
      seen.set(k, i);
    }
    return { firstSeenAt: -1, period: 0 };
  }, [frames]);

  const f = frames[index];
  const inLoop = firstSeenAt >= 0 && index >= firstSeenAt;
  const isRepeat = firstSeenAt >= 0 && index > firstSeenAt &&
    positionKey(f.pos) === positionKey(frames[firstSeenAt].pos);

  return (
    <Figure
      caption={
        <>
          After 1.Xb2 (centre) and O's only correct reply, best play closes into a{" "}
          {period}-ply loop: the position after ply {firstSeenAt} returns exactly at
          ply {firstSeenAt + period}, and repeats forever. This is what "draw" means
          in a game whose board never fills.
        </>
      }
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        <div className="shrink-0">
          <Board pos={f.pos} lastMove={f.played} />
          {isRepeat && (
            <p className="mt-2 w-[192px] rounded-md bg-accent/10 px-2 py-1.5 text-center text-[11px] font-medium text-accent">
              identical to ply {firstSeenAt}
            </p>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Transport
            index={index}
            count={frames.length}
            setIndex={setIndex}
            playing={playing}
            setPlaying={setPlaying}
            label={index === 0 ? "after 1.Xb2" : `ply ${index}`}
          />
          <div className="mt-4">
            <MoveList
              frames={frames}
              index={index}
              onPick={(i) => { setPlaying(false); setIndex(i); }}
              cycleFrom={firstSeenAt + period - 1}
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {inLoop ? (
              <>
                The game has entered a <strong className="text-foreground">{period}-ply cycle</strong>.
                Neither side can leave it without losing, so play continues forever.
              </>
            ) : (
              <>
                Both sides are still manoeuvring toward the cycle. The loop closes at
                ply {firstSeenAt}.
              </>
            )}
          </p>
        </div>
      </div>
    </Figure>
  );
}

// ---------------------------------------------------------------------------
// Figure 4 — blunder rate against search depth
// ---------------------------------------------------------------------------

interface DepthRow {
  depth: number;
  drawn: number;
  /** Undefined past depth 12: measuring all 91,806 positions gets expensive. */
  all?: number;
}

// Exhaustive: every reachable position that still has something to lose.
const DEPTH_ROWS: DepthRow[] = [
  { depth: 1, drawn: 29.14, all: 16.35 },
  { depth: 2, drawn: 25.86, all: 13.21 },
  { depth: 3, drawn: 16.83, all: 8.2 },
  { depth: 4, drawn: 13.1, all: 6.13 },
  { depth: 5, drawn: 11.33, all: 4.11 },
  { depth: 6, drawn: 8.67, all: 2.61 },
  { depth: 7, drawn: 6.25, all: 1.79 },
  { depth: 8, drawn: 5.62, all: 1.58 },
  { depth: 9, drawn: 6.55, all: 1.25 },
  { depth: 10, drawn: 2.49, all: 0.84 },
  { depth: 11, drawn: 3.52, all: 0.76 },
  { depth: 12, drawn: 1.03, all: 0.49 },
  { depth: 13, drawn: 1.27 },
  { depth: 14, drawn: 0.36 },
  { depth: 15, drawn: 0.36 },
  { depth: 16, drawn: 0.0 },
];


export function DepthChart() {
  const [series, setSeries] = useState<"drawn" | "all">("drawn");
  const rows = DEPTH_ROWS.filter((r) => r[series] !== undefined);
  const max = Math.max(...rows.map((r) => r[series]!));

  return (
    <Figure
      caption={
        <>
          How well depth-limited alpha-beta plays the variant, measured over every
          reachable position rather than a sample. A blunder is a move that throws
          away the result the mover already had. Red bars are odd depths, where the
          search ends on the searcher's own move rather than the reply; three of them
          (9, 11, 13) play <em>worse</em> than the shallower even depth before them.
          Drawn positions stay far harder than won ones at every depth, because they
          contain no terminal node for the search to stand on.
        </>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(
          [
            ["drawn", "Drawn positions"],
            ["all", "All positions"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSeries(key)}
            className={[
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              series === key
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-muted-foreground hover:bg-muted",
            ].join(" ")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {rows.map((r) => {
          const v = r[series]!;
          const odd = r.depth % 2 === 1;
          const prev = rows.find((x) => x.depth === r.depth - 1);
          const worse = prev ? v > prev[series]! : false;
          return (
            <div key={r.depth} className="flex items-center gap-2 text-xs">
              <span className="w-11 shrink-0 text-right tabular-nums text-muted-foreground">
                {r.depth}
              </span>
              <div className="relative h-5 flex-1 overflow-hidden rounded bg-muted/50">
                <div
                  className={`h-full rounded transition-all duration-500 ${
                    odd ? "bg-rose-500/70" : "bg-primary/70"
                  }`}
                  style={{ width: `${Math.max((v / max) * 100, 1.5)}%` }}
                />
              </div>
              <span
                className={`w-24 shrink-0 tabular-nums ${
                  worse ? "font-semibold text-rose-500" : "text-muted-foreground"
                }`}
              >
                {v.toFixed(2)}%{worse ? " ↑" : ""}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/70" /> odd depth
          (search ends on the engine's own move)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary/70" /> even depth (ends on
          the reply)
        </span>
      </div>
    </Figure>
  );
}

// ---------------------------------------------------------------------------
// Figure 5 — census of the state space
// ---------------------------------------------------------------------------

export function PositionCensus() {
  const rows = [
    { label: "Mover forces a win", n: 78613, tone: "bg-primary/70" },
    { label: "Mover is lost", n: 24268, tone: "bg-rose-500/70" },
    { label: "Neither — infinite game", n: 13193, tone: "bg-muted-foreground/40" },
  ];
  const total = 116074;

  return (
    <Figure
      caption={
        <>
          All 116,074 positions reachable from the empty board, classified exactly.
          Two thirds are already won for whoever is on move — which is why a single
          careless move decides most games.
        </>
      }
    >
      <div className="flex h-7 w-full overflow-hidden rounded-lg">
        {rows.map((r) => (
          <div
            key={r.label}
            className={r.tone}
            style={{ width: `${(r.n / total) * 100}%` }}
            title={`${r.label}: ${r.n.toLocaleString()}`}
          />
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2.5 text-sm">
            <span className={`h-3 w-3 shrink-0 rounded-sm ${r.tone}`} />
            <span className="flex-1 text-muted-foreground">{r.label}</span>
            <span className="tabular-nums text-foreground">
              {r.n.toLocaleString()}
            </span>
            <span className="w-14 text-right tabular-nums text-muted-foreground">
              {((100 * r.n) / total).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </Figure>
  );
}

export const FIGURES: Record<string, () => JSX.Element> = {
  "ttt-openings": OpeningVerdicts,
  "ttt-forced-win": ForcedWinReplay,
  "ttt-draw-cycle": DrawCycleReplay,
  "ttt-depth-chart": DepthChart,
  "ttt-census": PositionCensus,
};
