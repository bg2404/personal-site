import { useMemo, useState } from "react";
import {
  QUANTUM_LESSONS,
  QUANTUM_PERFECT_LINE,
  replayQuantum,
  type QuantumAction,
  type QuantumLesson,
} from "./quantum-analysis";
import {
  createInitialQuantumSnapshot,
  marksInCell,
  placeSpooky,
  resolveCollapse,
  type Player,
  type QuantumSnapshot,
  type SpookyMark,
} from "./quantum-engine";
import { Figure } from "./TicTacToeBoard";

const CELL_CENTERS = Array.from({ length: 9 }, (_, cell) => ({
  x: 42 + (cell % 3) * 108,
  y: 34 + Math.floor(cell / 3) * 72,
}));

const playerColor = (player: Player) =>
  player === "X" ? "text-blue-700 dark:text-blue-300" : "text-violet-700 dark:text-violet-300";

function actionLabel(action: QuantumAction, before: QuantumSnapshot) {
  if (typeof action === "number" && before.pending) {
    return `${before.pending.chooser}: collapse ${action === 0 ? 'A' : 'B'}`;
  }
  const move = `${before.currentPlayer}${before.moveNumber + 1}`;
  if (typeof action === "number") return `${move} → ${action + 1}`;
  return `${move}: ${action[0] + 1} + ${action[1] + 1}`;
}

function snapshotDescription(snapshot: QuantumSnapshot) {
  const classical = snapshot.collapsed.flatMap((mark, cell) =>
    mark ? [`cell ${cell + 1}: classical ${mark.player} subscript ${mark.subscript}`] : [],
  );
  const spooky = snapshot.spooky.map(
    (mark) =>
      `${mark.player} subscript ${mark.id} is spooky between cells ${mark.cells[0] + 1} and ${mark.cells[1] + 1}`,
  );
  const pending = snapshot.pending
    ? [`${snapshot.pending.chooser} chooses the collapse of cells ${snapshot.pending.componentCells.map(cell => cell + 1).join(", ")}`]
    : [];
  return [...classical, ...spooky, ...pending].join("; ") || "Empty board";
}

function QuantumBoard({
  snapshot,
  label,
  compact = false,
}: {
  snapshot: QuantumSnapshot;
  label: string;
  compact?: boolean;
}) {
  const pending = new Set(snapshot.pending?.componentCells ?? []);

  return (
    <div
      className={`grid w-full grid-cols-3 gap-1.5 ${compact ? "max-w-[220px]" : "max-w-[270px]"}`}
      role="img"
      aria-label={`${label}. ${snapshotDescription(snapshot)}`}
    >
      {Array.from({ length: 9 }, (_, cell) => {
        const classical = snapshot.collapsed[cell];
        const spooky = marksInCell(snapshot, cell);
        return (
          <div
            key={cell}
            className={[
              "relative aspect-square rounded-lg border border-border/60 bg-muted/55 p-1.5",
              "flex items-center justify-center",
              pending.has(cell) ? "ring-2 ring-amber-700 dark:ring-amber-400" : "",
            ].join(" ")}
          >
            <span className="absolute left-1.5 top-1 text-[9px] font-medium tabular-nums text-foreground">
              {cell + 1}
            </span>
            {classical ? (
              <span className={`text-2xl font-bold ${playerColor(classical.player)}`}>
                {classical.player}
                <sub className="text-[10px] font-semibold">{classical.subscript}</sub>
              </span>
            ) : spooky.length ? (
              <span className="flex max-w-full flex-wrap items-center justify-center gap-1 pt-2">
                {spooky.map((mark) => (
                  <span
                    key={mark.id}
                    className={`rounded border border-current/35 bg-background/70 px-1 py-0.5 text-xs font-medium ${playerColor(mark.player)}`}
                  >
                    {mark.player}
                    <sub className="text-[8px]">{mark.id}</sub>
                  </span>
                ))}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function edgeGeometry(mark: SpookyMark, duplicateIndex: number, duplicateCount: number) {
  const a = CELL_CENTERS[mark.cells[0]];
  const b = CELL_CENTERS[mark.cells[1]];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  // A long straight edge must not pass through a third vertex: that would
  // falsely suggest entanglement with the intermediate square and hide its label.
  const crossesVertex = CELL_CENTERS.some(p => p.x === (a.x+b.x)/2 && p.y === (a.y+b.y)/2);
  const offset = (crossesVertex ? 54 : 0) + (duplicateIndex - (duplicateCount - 1) / 2) * 24;
  const cx = (a.x + b.x) / 2 - (dy / length) * offset;
  const cy = (a.y + b.y) / 2 + (dx / length) * offset;
  return {
    path: `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`,
    labelX: (a.x + 2*cx + b.x)/4,
    labelY: (a.y + 2*cy + b.y)/4 - 5,
  };
}

function EntanglementGraph({ snapshot }: { snapshot: QuantumSnapshot }) {
  const duplicates = new Map<string, SpookyMark[]>();
  for (const mark of snapshot.spooky) {
    const key = mark.cells.join("-");
    duplicates.set(key, [...(duplicates.get(key) ?? []), mark]);
  }
  const description = snapshot.spooky.length
    ? snapshot.spooky
        .map(
          (mark) =>
            `${mark.player} subscript ${mark.id} links ${mark.cells[0] + 1} to ${mark.cells[1] + 1}`,
        )
        .join("; ")
    : "No active entanglement edges.";

  return (
    <svg
      viewBox="0 0 300 212"
      className="h-auto w-full max-w-[330px]"
      role="img"
      aria-label={`Entanglement graph. ${description}`}
    >
      {snapshot.spooky.map((mark) => {
        const group = duplicates.get(mark.cells.join("-")) ?? [mark];
        const index = group.findIndex((candidate) => candidate.id === mark.id);
        const { path, labelX, labelY } = edgeGeometry(mark, index, group.length);
        const cyclic = snapshot.pending?.cyclicEdgeIds.includes(mark.id) ?? false;
        return (
          <g key={mark.id}>
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth={cyclic ? 3 : 2}
              strokeDasharray={cyclic ? undefined : "5 4"}
              className={playerColor(mark.player)}
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              className="fill-background stroke-background"
              strokeWidth="5"
              paintOrder="stroke"
              fontSize="11"
              fontWeight="600"
            >
              {mark.player}{mark.id}
            </text>
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              className={`fill-current ${playerColor(mark.player)}`}
              fontSize="11"
              fontWeight="600"
            >
              {mark.player}{mark.id}
            </text>
          </g>
        );
      })}
      {CELL_CENTERS.map((point, cell) => (
        <g key={cell}>
          <circle
            cx={point.x}
            cy={point.y}
            r="15"
            className="fill-card stroke-border"
            strokeWidth="2"
          />
          <text
            x={point.x}
            y={point.y + 4}
            textAnchor="middle"
            className="fill-foreground"
            fontSize="11"
            fontWeight="600"
          >
            {cell + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LessonReplay({ lesson }: { lesson: QuantumLesson }) {
  const { frames, final, outcomes } = useMemo(() => {
    const frames = replayQuantum(lesson.history);
    const final = frames[frames.length - 1];
    const outcomes = final.pending
      ? ([resolveCollapse(final, 0), resolveCollapse(final, 1)] as const)
      : null;
    return { frames, final, outcomes };
  }, [lesson]);
  const [index, setIndex] = useState(frames.length - 1);
  const snapshot = frames[index];

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.9fr)] lg:items-start">
        <div className="flex justify-center lg:justify-start">
          <QuantumBoard snapshot={snapshot} label={`${lesson.title}, replay position`} />
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-foreground">{lesson.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {lesson.explanation}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
              disabled={index === 0}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-muted disabled:opacity-35"
            >
              ← Previous
            </button>
            <button
              type="button"
              onClick={() => setIndex((value) => Math.min(frames.length - 1, value + 1))}
              disabled={index === frames.length - 1}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-muted disabled:opacity-35"
            >
              Next →
            </button>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">
              {index}/{lesson.history.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label="Replay moves">
            {lesson.history.map((action, actionIndex) => (
              <button
                key={actionIndex}
                type="button"
                onClick={() => setIndex(actionIndex + 1)}
                className={[
                  "rounded px-2 py-1 font-mono text-[11px] transition-colors",
                  index === actionIndex + 1
                    ? "bg-blue-700 text-white dark:bg-blue-300 dark:text-slate-950"
                    : index > actionIndex
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted",
                ].join(" ")}
                aria-current={index === actionIndex + 1 ? "step" : undefined}
              >
                {actionLabel(action, frames[actionIndex])}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {snapshot.pending
              ? `${snapshot.pending.chooser} chooses the collapse and, if the game continues, places next.`
              : snapshot.winner ? `Result: ${snapshot.winner}` : `${snapshot.currentPlayer} places next.`}
          </p>
          <div className="rounded-lg border border-border/70 bg-background/60 p-2">
            <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Active edge graph
            </p>
            <EntanglementGraph snapshot={snapshot} />
          </div>
        </div>
      </div>

      {outcomes && (
        <div className="mt-7 border-t border-border pt-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Final collapse: {final.pending?.chooser}’s options after placement {final.moveNumber}
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            {outcomes.map((outcome, outcomeIndex) => (
              <div key={outcomeIndex} className="flex flex-col items-center gap-3">
                <QuantumBoard
                  snapshot={outcome}
                  compact
                  label={`Collapse ${outcomeIndex === 0 ? "A" : "B"}: ${lesson.outcomes[outcomeIndex]}`}
                />
                <p className="text-center text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {outcomeIndex === 0 ? "A" : "B"}.
                  </span>{" "}
                  {lesson.outcomes[outcomeIndex]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function QuantumTactics() {
  const [lessonId, setLessonId] = useState(QUANTUM_LESSONS[0].id);
  const lesson = QUANTUM_LESSONS.find((candidate) => candidate.id === lessonId) ?? QUANTUM_LESSONS[0];

  return (
    <Figure
      caption="Each example is replayed through the rules engine. Solid marks are classical; outlined, repeated marks are still spooky. A gold ring marks the component waiting to collapse."
    >
      <div className="mb-6 flex flex-wrap gap-2" aria-label="Quantum tactics lessons">
        {QUANTUM_LESSONS.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            onClick={() => setLessonId(candidate.id)}
            aria-pressed={candidate.id === lesson.id}
            className={[
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              candidate.id === lesson.id
                ? "border-blue-700 bg-blue-700 text-white dark:border-blue-300 dark:bg-blue-300 dark:text-slate-950"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {candidate.id[0].toUpperCase() + candidate.id.slice(1)}
          </button>
        ))}
      </div>
      <LessonReplay key={lesson.id} lesson={lesson} />
    </Figure>
  );
}

export function QuantumPerfectLine() {
  return (
    <Figure caption="One exact winning line, with the winner seeking an early finish and the defender delaying defeat. It is a branch of a strategy, not a fixed sequence that works against every reply. Final outcomes are always shown below the replay.">
      <LessonReplay lesson={QUANTUM_PERFECT_LINE} />
    </Figure>
  );
}

const OPENING_PAIRS = [
  [0, 1],
  [0, 2],
  [0, 4],
  [0, 5],
  [0, 8],
  [1, 3],
  [1, 4],
  [1, 7],
] as const;
const OPENING_CLASS_SIZES = [8, 4, 4, 8, 2, 4, 4, 2] as const;

export function QuantumOpenings() {
  const [selected, setSelected] = useState(4);
  const pair = OPENING_PAIRS[selected];
  const oppositeCorners = pair[0] === 0 && pair[1] === 8;

  return (
    <Figure
      caption="The eight symmetry classes cover all 36 first pairs. Independent C++ and TypeScript exact searches agree with the published result: opposite corners force an X win; every other class draws."
    >
      <div className="grid gap-6 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-start">
        <div className="flex justify-center sm:justify-start">
          <QuantumBoard
            snapshot={placeSpooky(createInitialQuantumSnapshot(), pair[0], pair[1])}
            compact
            label={`Opening on cells ${pair[0] + 1} and ${pair[1] + 1}`}
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">
            Cells {pair[0] + 1} + {pair[1] + 1}
          </p>
          <p className={`mt-1 text-sm font-medium ${oppositeCorners ? playerColor("X") : "text-muted-foreground"}`}>
            {oppositeCorners ? "X can force a win" : "Draw with perfect play"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {OPENING_CLASS_SIZES[selected]} of the 36 labelled opening pairs belong to this class.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Opening symmetry classes">
            {OPENING_PAIRS.map((candidate, index) => (
              <button
                key={`${candidate[0]}-${candidate[1]}`}
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={selected === index}
                className={[
                  "rounded-lg border px-2 py-2 text-left transition-colors",
                  selected === index
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:bg-muted",
                ].join(" ")}
              >
                <span className="block text-xs font-semibold text-foreground">
                  {candidate[0] + 1} + {candidate[1] + 1}
                </span>
                <span className="block text-[10px] text-muted-foreground">
                  {OPENING_CLASS_SIZES[index]} pairs
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Figure>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const QUANTUM_FIGURES: Record<string, () => JSX.Element> = {
  "quantum-tactics": QuantumTactics,
  "quantum-openings": QuantumOpenings,
  "quantum-perfect-line": QuantumPerfectLine,
};
