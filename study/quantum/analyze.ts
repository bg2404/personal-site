import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createInitialQuantumSnapshot, resolveCollapse, type QuantumSnapshot as State } from '../../src/components/blog/quantum-engine';
import { quantumChildren, makeQuantumSolver, type QuantumAction as Action } from '../../src/components/blog/quantum-analysis';

const children = (s: State): [Action, State][] => quantumChildren(s).map(({action,state}) => [action,state]);
let rng=20260923;
const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
const pick=<T,>(xs:T[])=>xs[Math.floor(random()*xs.length)];
const key=(s:State)=>JSON.stringify([s.collapsed,s.spooky,s.phase,s.currentPlayer]);
const solver = makeQuantumSolver();
const exact = solver.value;
function independentOptions(s:State) {
  const closing = s.spooky.find(e => e.id === s.moveNumber)!;
  const ids = new Set(closing.cells);
  let changed = true;
  while (changed) {
    const before = ids.size;
    for (const e of s.spooky) {
      if (e.cells.some(c => ids.has(c))) e.cells.forEach(c => ids.add(c));
    }
    changed = ids.size !== before;
  }
  assert.deepEqual([...ids].sort(), [...s.pending!.componentCells].sort(), 'Component mismatch');
  const edges=s.spooky.filter(e=>ids.has(e.cells[0]));
  const valid:string[]=[];
  for(let mask=0;mask<2**edges.length;mask++) {
    const board:Record<number,string>={};let ok=true;
    edges.forEach((e,i)=>{const cell=e.cells[(mask>>i)&1];if(board[cell])ok=false;board[cell]=`${e.player}${e.id}`;});
    if(ok && Object.keys(board).length===ids.size)valid.push(JSON.stringify(Object.entries(board).sort()));
  }
  const actual=s.pending!.options.map(o=>JSON.stringify(Object.entries(o.assignment).map(([c,m])=>[c,`${m.player}${m.subscript}`]).sort()));
  if(JSON.stringify(valid.sort())!==JSON.stringify(actual.sort()))throw Error('Independent collapse mismatch');
}
interface Example {
  history: Action[];
  state: State;
  winners?: State['winner'][];
  values?: number[];
  branchCells?: number[];
}
interface Result {
  seed: number; games: number; winners: Record<string, number>; lengths: Record<string, number>;
  collapses: number; tieBreaks: number; validatedCollapses: number; maxDecisions: number;
  examples: Record<string, Example>;
  lateChoices: { states: number; differentValues: number; winVersusLoss: number };
  exactNodes: number;
}
const result: Result={seed:20260923,games:20000,winners:{X:0,O:0,draw:0},lengths:{},collapses:0,tieBreaks:0,validatedCollapses:0,maxDecisions:0,examples:{},lateChoices:{states:0,differentValues:0,winVersusLoss:0},exactNodes:0};
const lateSeen=new Set<string>();
function save(name:string,history:Action[],state:State,extra: Partial<Pick<Example, 'winners' | 'values' | 'branchCells'>>={}) {
  const prev=result.examples[name];
  if(!prev||history.length<prev.history.length)result.examples[name]={history:[...history],state,...extra};
}
for(let game=0;game<result.games;game++) {
  let s=createInitialQuantumSnapshot();const history:Action[]=[];
  while(!s.winner) {
    if(s.collapsed.filter(Boolean).length+s.spooky.length!==s.moveNumber)throw Error('Conservation violated');
    if(history.length>13)throw Error('Decision bound violated');
    if(s.pending) {
      result.collapses++;
      if(result.validatedCollapses<10000){independentOptions(s);result.validatedCollapses++;}
      const outcomes=[resolveCollapse(s,0),resolveCollapse(s,1)];
      const winners=outcomes.map(x=>x.winner);
      if(winners[0]&&winners[1]&&winners[0]!==winners[1])save('chooseWinner',history,s,{winners});
      if(outcomes.some(x=>x.winByTieBreak&&x.winner==='O'))save('oTieBreak',history,s,{winners});
      const closer=s.currentPlayer==='X'?'O':'X';
      if(winners.every(w=>w===closer)) {
        const branchCells=s.pending.componentCells.filter(c=>s.pending!.options[0].assignment[c].subscript===s.pending!.options[1].assignment[c].subscript);
        if(branchCells.length&&outcomes.every(x=>x.winLine?.some(c=>branchCells.includes(c))))save('branchWin',history,s,{winners,branchCells});
      }
      if(s.moveNumber===6 && result.lateChoices.states<500 && !lateSeen.has(key(s))) {
        lateSeen.add(key(s));result.lateChoices.states++;
        const values=outcomes.map(exact);
        if(values[0]!==values[1])result.lateChoices.differentValues++;
        if(values.includes(1)&&values.includes(-1))result.lateChoices.winVersusLoss++;
        if(values[0]!==values[1]&&winners.every(w=>!w))save('quietChoice',history,s,{values});
      }
    }
    const [a,next]=pick(children(s));history.push(a);s=next;
  }
  assert(s.moveNumber <= 9 && history.length <= 13, 'Finite-game bound violated');
  result.winners[s.winner!]++;result.lengths[s.moveNumber]=(result.lengths[s.moveNumber]||0)+1;
  result.maxDecisions=Math.max(result.maxDecisions,history.length);
  if(s.winByTieBreak)result.tieBreaks++;
}
result.exactNodes=solver.nodes;
const output = new URL('./results.json', import.meta.url);
if (process.argv.includes('--check')) {
  assert.deepEqual(result, JSON.parse(readFileSync(output, 'utf8')), 'Seeded results drifted');
} else {
  writeFileSync(output, JSON.stringify(result,null,2));
}
console.log(JSON.stringify({...result,examples:Object.fromEntries(Object.entries(result.examples).map(([k,v])=>[k,{history:v.history,winners:v.winners,values:v.values,branchCells:v.branchCells}]))},null,2));
