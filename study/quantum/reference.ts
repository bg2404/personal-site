import { pathToFileURL } from 'node:url';
// Independent exact minimax using only the pinned production TypeScript transition API.
// Deliberately simple: D4 memoization, no heuristic evaluation, no beam/time cutoff.
import {
  availableCells,
  createInitialQuantumSnapshot,
  placeForced,
  placeSpooky,
  QuantumSnapshot,
  resolveCollapse,
} from '../../src/components/blog/quantum-engine';
import { WIN_LINES } from '../../src/components/blog/quantum-engine';

const transforms: number[][] = [];
for (let f = 0; f < 8; f += 1) {
  const tr: number[] = [];
  for (let i = 0; i < 9; i += 1) {
    const r = Math.floor(i / 3), c = i % 3;
    let x = 0, y = 0;
    if (f === 0) [x, y] = [r, c];
    if (f === 1) [x, y] = [c, 2-r];
    if (f === 2) [x, y] = [2-r, 2-c];
    if (f === 3) [x, y] = [2-c, r];
    if (f === 4) [x, y] = [r, 2-c];
    if (f === 5) [x, y] = [2-r, c];
    if (f === 6) [x, y] = [c, r];
    if (f === 7) [x, y] = [2-c, 2-r];
    tr.push(3*x+y);
  }
  transforms.push(tr);
}

function key(s: QuantumSnapshot): string {
  let best = '';
  for (const tr of transforms) {
    const board = Array<string>(9).fill('0');
    s.collapsed.forEach((m, c) => { if (m) board[tr[c]] = String(m.subscript); });
    const edges = s.spooky.map(m => {
      let a=tr[m.cells[0]], b=tr[m.cells[1]]; if(a>b)[a,b]=[b,a];
      return `${m.id}:${a}${b}`;
    }).join(',');
    const candidate = `${s.moveNumber}/${s.phase[0]}/${s.currentPlayer}/${board.join('.')}/${edges}`;
    if (!best || candidate < best) best = candidate;
  }
  return best;
}

type Entry = { value: number, flag: 'exact'|'lower'|'upper' };
const depthMetric=process.env.DEPTH_METRIC==='1';
const simultaneousDraw=process.env.SIMULTANEOUS_DRAW==='1';
const LOW=depthMetric?-100:-2, HIGH=depthMetric?100:2;
const memo = new Map<string, Entry>();
let calls=0, hits=0, generated=0, cutoffs=0;
export function solve(s: QuantumSnapshot, alpha=LOW, beta=HIGH): number {
  calls += 1;
  let effectiveWinner=s.winner;
  if(simultaneousDraw && (s.winner==='X'||s.winner==='O')){
    const winners=new Set(WIN_LINES.flatMap(line=>{
      const [a,b,c]=line,ma=s.collapsed[a],mb=s.collapsed[b],mc=s.collapsed[c];
      return ma&&mb&&mc&&ma.player===mb.player&&mb.player===mc.player?[ma.player]:[];
    }));
    if(winners.size>1)effectiveWinner='draw';
  }
  if (effectiveWinner === 'X') return depthMetric?20-s.moveNumber:1;
  if (effectiveWinner === 'O') return depthMetric?-(20-s.moveNumber):-1;
  if (effectiveWinner === 'draw') return 0;
  const k=key(s), alpha0=alpha, beta0=beta, old=memo.get(k);
  if(old !== undefined){
    hits += 1;
    if(old.flag==='exact')return old.value;
    if(old.flag==='lower')alpha=Math.max(alpha,old.value);else beta=Math.min(beta,old.value);
    if(alpha>=beta)return old.value;
  }
  const chooser=s.phase==='choosingCollapse' ? s.pending!.chooser : s.currentPlayer;
  const maximizing=chooser==='X';
  let v=maximizing?LOW:HIGH;
  const visit=(child: QuantumSnapshot) => {
    generated += 1;
    const cv=solve(child,alpha,beta);
    if(maximizing){v=Math.max(v,cv);alpha=Math.max(alpha,v);}else{v=Math.min(v,cv);beta=Math.min(beta,v);}
    return alpha>=beta;
  };
  if(s.phase==='choosingCollapse') {
    for(const option of [0,1] as const){if(visit(resolveCollapse(s,option))){cutoffs += 1;break;}}
  } else {
    const open=availableCells(s);
    if(open.length===1)visit(placeForced(s,open[0]));
    else {
      const children: { snap: QuantumSnapshot, score: number }[]=[];
      const cellScore=(c:number)=>c===4?9:c%2===0?4:1;
      for(let i=0;i<open.length;i+=1)for(let j=i+1;j<open.length;j+=1){
        const snap=placeSpooky(s,open[i],open[j]);
        children.push({snap,score:(snap.phase==='choosingCollapse'?1000:0)+cellScore(open[i])+cellScore(open[j])});
      }
      children.sort((x,y)=>y.score-x.score);
      for(const child of children)if(visit(child.snap)){cutoffs += 1;break;}
    }
  }
  const flag=v<=alpha0?'upper':v>=beta0?'lower':'exact';
  memo.set(k,{value:v,flag});return v;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const [a,b]=(process.argv[2]??'0,8').split(',').map(Number);
const initial=createInitialQuantumSnapshot();
let after=placeSpooky(initial,a,b);
const second=process.argv[3]?.split(',').map(Number);
if(second)after=placeSpooky(after,second[0],second[1]);
const before=performance.now();
const v=solve(after);
console.log(JSON.stringify({opening:[a,b],second:second??null,value:v,winner:v>0?'X':v<0?'O':'draw',terminalMove:depthMetric&&v?20-Math.abs(v):null,depthMetric,simultaneousDraw,seconds:(performance.now()-before)/1000,calls,generated,hits,cutoffs,memo:memo.size}));
if(process.env.LIST_RESPONSES==='1'&&after.phase==='placing'){
  const open=availableCells(after),rows=[];
  for(let i=0;i<open.length;i+=1)for(let j=i+1;j<open.length;j+=1){
    const child=placeSpooky(after,open[i],open[j]);const value=solve(child,LOW,HIGH);rows.push({pair:`${open[i]}${open[j]}`,value});
  }
  console.log(JSON.stringify(rows));
}

}
