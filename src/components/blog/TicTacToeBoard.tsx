import type { ReactNode } from "react";
import { CELL_NAMES, cellState, type Player, type Position } from "./ttt-engine";

/** Shared board rendering for the post's figures and the playground. */

export const markColor = (p: Player) => (p === "X" ? "text-primary" : "text-accent");

/** Tint applied to an empty cell to show what playing there would lead to. */
export type Tone = "good" | "bad" | "neutral";

const TONE_CELL: Record<Tone, string> = {
  good: "bg-emerald-500/15 hover:bg-emerald-500/25",
  bad: "bg-rose-500/15 hover:bg-rose-500/25",
  neutral: "bg-amber-500/15 hover:bg-amber-500/25",
};

const TONE_TEXT: Record<Tone, string> = {
  good: "text-emerald-600 dark:text-emerald-400",
  bad: "text-rose-600 dark:text-rose-400",
  neutral: "text-amber-600 dark:text-amber-400",
};

export interface Annotation {
  tone: Tone;
  label: string;
}

interface BoardProps {
  pos: Position;
  lastMove?: number | null;
  win?: readonly number[] | null;
  /** Cells to call out, e.g. the only move that holds a draw. */
  mark?: readonly number[];
  /** Per-cell verdict badges for empty cells. */
  annotations?: Record<number, Annotation>;
  /** Cell to ring as the optimal move. */
  best?: number | null;
  size?: "sm" | "md" | "lg";
  onCell?: (cell: number) => void;
  selected?: number | null;
  disabled?: boolean;
}

export function Board({
  pos,
  lastMove = null,
  win = null,
  mark = [],
  annotations,
  best = null,
  size = "md",
  onCell,
  selected = null,
  disabled = false,
}: BoardProps) {
  const box = size === "sm" ? "w-[132px]" : size === "lg" ? "w-[240px]" : "w-[192px]";
  const text = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";

  return (
    <div className={`${box} grid grid-cols-3 gap-1.5 shrink-0`}>
      {Array.from({ length: 9 }, (_, cell) => {
        const { owner, vanishing } = cellState(pos, cell);
        const inWin = win?.includes(cell) ?? false;
        const isMarked = mark.includes(cell);
        const isSelected = selected === cell;
        const note = !owner ? annotations?.[cell] : undefined;
        const interactive = Boolean(onCell) && !disabled;

        const Tag = interactive ? "button" : "div";
        return (
          <Tag
            key={cell}
            {...(interactive
              ? {
                  type: "button" as const,
                  onClick: () => onCell?.(cell),
                  "aria-label": `${CELL_NAMES[cell]}${
                    owner ? `, ${owner}` : note ? `, empty, ${note.label}` : ", empty"
                  }`,
                  "aria-pressed": isSelected,
                }
              : {})}
            className={[
              "relative aspect-square rounded-lg flex items-center justify-center font-semibold transition-all duration-200",
              text,
              inWin
                ? "bg-primary/15 ring-2 ring-primary"
                : isSelected
                  ? "bg-primary/10 ring-2 ring-primary/60"
                  : isMarked
                    ? "bg-accent/10 ring-2 ring-accent/50"
                    : note
                      ? TONE_CELL[note.tone]
                      : "bg-muted/60",
              lastMove === cell && !inWin ? "ring-2 ring-foreground/20" : "",
              best === cell ? "ring-2 ring-foreground/50" : "",
              interactive ? "cursor-pointer" : "",
              interactive && !note ? "hover:bg-muted" : "",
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
            {note && (
              <span
                className={`absolute bottom-1 text-[10px] font-medium leading-none tabular-nums ${
                  TONE_TEXT[note.tone]
                }`}
              >
                {note.label}
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
}

export function Figure({
  caption,
  children,
}: {
  caption: ReactNode;
  children: ReactNode;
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
