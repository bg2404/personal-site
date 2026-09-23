import {
  availableCells, createInitialQuantumSnapshot, placeForced, placeSpooky,
  resolveCollapse, type QuantumSnapshot,
} from './quantum-engine';

/** Pairs are zero-based placements. A number is a collapse option, or the forced last cell. */
export type QuantumAction = readonly [number, number] | number;
export type QuantumValue = -1 | 0 | 1; // O win, draw, X win

export function applyQuantumAction(s: QuantumSnapshot, action: QuantumAction): QuantumSnapshot {
  let next = s;
  if (typeof action !== 'number') {
    next = placeSpooky(s, action[0], action[1]);
  } else if (s.pending) {
    if (action === 0 || action === 1) next = resolveCollapse(s, action);
  } else {
    next = placeForced(s, action);
  }
  if (next === s) throw new Error('Illegal quantum replay action');
  return next;
}

export function replayQuantum(actions: readonly QuantumAction[]): QuantumSnapshot[] {
  const frames = [createInitialQuantumSnapshot()];
  for (const action of actions) frames.push(applyQuantumAction(frames[frames.length - 1], action));
  return frames;
}

export function quantumChildren(s: QuantumSnapshot): { action: QuantumAction; state: QuantumSnapshot }[] {
  if (s.winner) return [];
  if (s.pending) return ([0, 1] as const).map(action => ({ action, state: resolveCollapse(s, action) }));
  const open = availableCells(s);
  if (open.length === 1) return [{ action: open[0], state: placeForced(s, open[0]) }];
  return open.flatMap((a, i) => open.slice(i + 1).map(b => ({
    action: [a, b] as const, state: placeSpooky(s, a, b),
  })));
}

/** Complete endgame search. No heuristic leaves, beam, or alternating-turn assumption.
 * Intended for the small late-game examples, never invoked from the empty board in the UI.
 * Early return only at the best possible value, so every cached value is exact.
 */
export function makeQuantumSolver() {
  const cache = new Map<string, QuantumValue>();
  const value = (s: QuantumSnapshot): QuantumValue => {
    if (s.winner) return s.winner === 'X' ? 1 : s.winner === 'O' ? -1 : 0;
    const key = JSON.stringify([s.collapsed, s.spooky, s.phase, s.currentPlayer]);
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const maximizing = s.currentPlayer === 'X';
    let best: QuantumValue = maximizing ? -1 : 1;
    for (const child of quantumChildren(s)) {
      const v = value(child.state);
      best = (maximizing ? Math.max(best, v) : Math.min(best, v)) as QuantumValue;
      if (best === (maximizing ? 1 : -1)) break;
    }
    cache.set(key, best);
    return best;
  };
  return { value, get nodes() { return cache.size; } };
}

export interface QuantumLesson {
  id: string;
  title: string;
  history: readonly QuantumAction[];
  explanation: string;
  outcomes: readonly [string, string];
}

export const QUANTUM_PERFECT_LINE: QuantumLesson = {
  id: 'perfect', title: 'A nine-placement winning continuation',
  history: [[0,8],[0,1],[0,2],[0,3],[0,2],0,[4,6],[4,5],[4,7],[4,5]],
  explanation: 'Every decision on this line preserves the exact result, then favors faster wins or longer resistance. After X₅, O chooses A. At the final collapse, either orientation gives X a win. Step back to follow the whole game; collapse choices do not increment the placement number.',
  outcomes: ['X wins on placement 9', 'X wins on placement 9'],
};

export const QUANTUM_LESSONS: readonly QuantumLesson[] = [
  {
    id: 'triangle', title: 'Win in either world',
    history: [[0,1],[3,4],[1,2],[4,5],[0,2]],
    explanation: 'X owns all three edges of the top-row triangle. O chooses the orientation, but both outcomes put three X marks on the top row. O’s separate component stays spooky.',
    outcomes: ['X wins', 'X wins'],
  },
  {
    id: 'branch', title: 'The branch is forced',
    history: [[2,4],[6,8],[4,6],[3,6],[4,6]],
    explanation: 'X₃ and X₅ form a two-edge loop between 5 and 7. Both cycle cells must be X. The branch X₁ must land at 3 in either outcome, completing the diagonal 3–5–7. The O branches land at 4 and 9.',
    outcomes: ['X wins', 'X wins'],
  },
  {
    id: 'choice', title: 'Choose the winner',
    history: [[3,7],[1,6],[0,7],[2,6],[3,6],[0,7]],
    explanation: 'O closes the loop on move 6. X gets the choice: A gives O the top row; B gives X the left column. Handing over this choice is a losing move by O.',
    outcomes: ['O wins', 'X wins'],
  },
  {
    id: 'quiet', title: 'Look beyond the collapse',
    history: [[0,3],[4,6],[2,8],[3,4],[1,6],[0,6]],
    explanation: 'X chooses after O’s sixth placement. Neither board has a completed line. A draws with perfect play; B lets X force a win. The continuation values come from a complete search to terminal positions.',
    outcomes: ['Draw with perfect play', 'X can force a win'],
  },
  {
    id: 'timestamp', title: 'O can win the tie-break',
    history: [[2,5],[1,5],[6,8],[4,5],[2,8],[4,7],[2,6]],
    explanation: 'X closes the loop on move 7, so O chooses. In A, X’s right column has latest tag 7, while O’s middle column has latest tag 6: O wins. B gives X a line. Compare the largest tag, not the sum.',
    outcomes: ['O wins the tie-break', 'X wins'],
  },
];
