import { describe, expect, it } from 'vitest';
import {
  applyQuantumAction, makeQuantumSolver, QUANTUM_LESSONS, QUANTUM_PERFECT_LINE, quantumChildren,
  replayQuantum, type QuantumAction,
} from '@/components/blog/quantum-analysis';
import { resolveCollapse, WIN_LINES, type QuantumSnapshot } from '@/components/blog/quantum-engine';
import results from '../../study/quantum/results.json';
import { solve as openingValue } from '../../study/quantum/reference';

function countComponents(s: QuantumSnapshot): number {
  const parent = Array.from({ length: 9 }, (_, i) => i);
  const root = (n: number): number => parent[n] === n ? n : root(parent[n]);
  for (const edge of s.spooky) parent[root(edge.cells[0])] = root(edge.cells[1]);
  return new Set(s.collapsed.flatMap((c, i) => c ? [] : [root(i)])).size;
}

describe('Quantum article evidence', () => {
  const solver = makeQuantumSolver();
  const expected = [[1,1],[1,1],[-1,1],[0,1],[-1,1]];

  it('reproduces every opening-class verdict by complete search', () => {
    const representatives = [[0,1],[0,2],[0,4],[0,5],[0,8],[1,3],[1,4],[1,7]] as const;
    const values = representatives.map(pair => openingValue(replayQuantum([pair]).at(-1)!));
    expect(values).toEqual([0,0,0,0,1,0,0,0]);
  }, 30000);

  it('finds the sole winning reply after X1 1–9, O2 2–5', () => {
    const s = replayQuantum([[0,8],[1,4]]).at(-1)!;
    const children = quantumChildren(s);
    expect(children).toHaveLength(36);
    const values = children.map(child => ({ action: child.action, value: openingValue(child.state) }));
    expect(values.filter(row => row.value === 1).map(row => row.action)).toEqual([[4,6]]);
    expect(values.filter(row => row.value === 0)).toHaveLength(35);
  }, 30000);

  it('replays the duration-optimal line through its earlier collapse', () => {
    const s = replayQuantum(QUANTUM_PERFECT_LINE.history).at(-1)!;
    expect(s.moveNumber).toBe(9);
    expect(s.pending?.chooser).toBe('O');
    expect(resolveCollapse(s,0).winner).toBe('X');
    expect(resolveCollapse(s,1).winner).toBe('X');
    expect(resolveCollapse(s,0).winLine).toEqual([2,5,8]);
    expect(resolveCollapse(s,1).winLine).toEqual([0,4,8]);
  });

  it.each(QUANTUM_LESSONS.map((lesson, i) => ({ lesson, values: expected[i] })))(
    'replays $lesson.id legally and proves both continuation values', ({ lesson, values }) => {
      const frames = replayQuantum(lesson.history);
      const pending = frames.at(-1)!;
      expect(pending.phase).toBe('choosingCollapse');
      expect([0,1].map(i => solver.value(resolveCollapse(pending, i as 0|1)))).toEqual(values);
      for (const s of frames) {
        expect(s.moveNumber).toBe(s.collapsed.filter(Boolean).length + s.spooky.length);
        if (s.phase === 'placing') expect(countComponents(s)).toBe(9-s.moveNumber);
      }
    },
  );

  it('keeps the forced branch fixed even when the cycle reverses', () => {
    const s = replayQuantum(QUANTUM_LESSONS[1].history).at(-1)!;
    const [a,b] = s.pending!.options;
    expect(a.assignment[2]).toEqual({ player: 'X', subscript: 1 });
    expect(b.assignment[2]).toEqual(a.assignment[2]);
    expect(a.assignment[4].subscript).not.toBe(b.assignment[4].subscript);
  });

  it('lets the chooser place next and win the quiet-choice example', () => {
    const s = replayQuantum(QUANTUM_LESSONS[3].history).at(-1)!;
    const b = resolveCollapse(s, 1);
    expect(b.currentPlayer).toBe('X');
    expect(b.moveNumber).toBe(6);
    const close = applyQuantumAction(b, [2,8]);
    expect(close.pending?.chooser).toBe('O');
    expect(resolveCollapse(close, 0).winner).toBe('X');
    expect(resolveCollapse(close, 1).winner).toBe('X');
  });

  it('uses the largest subscript on reachable simultaneous lines', () => {
    const s = replayQuantum(QUANTUM_LESSONS[4].history).at(-1)!;
    const a = resolveCollapse(s, 0);
    expect(a.winByTieBreak).toBe(true);
    expect(a.winner).toBe('O');
    expect(a.winLine).toEqual([1,4,7]);
    const xLines = WIN_LINES.filter(line => line.every(c => a.collapsed[c]?.player === 'X'));
    expect(xLines).toEqual([[2,5,8]]);
    expect(Math.max(...xLines[0].map(c => a.collapsed[c]!.subscript))).toBe(7);
    expect(Math.max(...a.winLine!.map(c => a.collapsed[c]!.subscript))).toBe(6);
  });

  it('attains nine placements and thirteen decisions in a reachable draw', () => {
    const actions: QuantumAction[] = [
      [0,1],[0,1],1,[2,4],[2,4],1,[3,5],[3,5],1,[6,7],[6,7],0,8,
    ];
    const frames = replayQuantum(actions);
    expect(frames).toHaveLength(14);
    expect(frames.at(-1)!.moveNumber).toBe(9);
    expect(frames.at(-1)!.winner).toBe('draw');
    expect(frames.filter(s => s.pending)).toHaveLength(4);
  });

  it('round-trips stored experiment histories to their actual pending states', () => {
    for (const example of Object.values(results.examples)) {
      const actions = example.history.map(pair => {
        expect(pair).toHaveLength(2);
        return [pair[0], pair[1]] as const;
      });
      const s = replayQuantum(actions).at(-1)!;
      expect(s).toEqual(example.state);
    }
    expect(results.winners).toEqual({ X: 11639, O: 5769, draw: 2592 });
    expect(results.lateChoices).toEqual({ states: 500, differentValues: 195, winVersusLoss: 107 });
    expect(results.validatedCollapses).toBe(10000);
  });

  it('preserves the component budget and ends bounded seeded games', () => {
    let seed = 234567;
    for (let game=0;game<200;game++) {
      let s = replayQuantum([])[0], decisions=0, collapses=0;
      while (!s.winner) {
        expect(s.moveNumber).toBe(s.collapsed.filter(Boolean).length+s.spooky.length);
        if (s.phase === 'placing') expect(countComponents(s)).toBe(9-s.moveNumber);
        if (s.pending) collapses++;
        const children = quantumChildren(s);
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        s = children[Math.floor(seed/2**32*children.length)].state;
        decisions++;
        expect(decisions).toBeLessThanOrEqual(13);
      }
      expect(s.moveNumber).toBeLessThanOrEqual(9);
      expect(collapses).toBeLessThanOrEqual(4);
    }
  });
});
