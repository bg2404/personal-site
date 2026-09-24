// Deterministic reachable-game corpus using the pinned production transition engine.
import {
  availableCells,
  createInitialQuantumSnapshot,
  placeForced,
  placeSpooky,
  QuantumSnapshot,
  resolveCollapse,
} from '../../src/components/blog/quantum-engine';

let rngState=(Number(process.argv[3]??'0x6d2b79f5')>>>0);
function nextRng():number {
  let x=rngState;
  x=(x^(x<<13))>>>0;x=(x^(x>>>17))>>>0;x=(x^(x<<5))>>>0;
  rngState=x;return x;
}
function line(game:number,step:number,action:string,s:QuantumSnapshot):string {
  const w=s.winner===null?'N':s.winner==='draw'?'D':s.winner;
  const b=s.collapsed.map(c=>c?String(c.subscript):'.').join('');
  const e=s.spooky.map(m=>`${m.id}${m.cells[0]}${m.cells[1]},`).join('');
  return `${game}:${step}:${action}:m${s.moveNumber}:w${w}:b${b}:e${e}`;
}
const games=Number(process.argv[2]??10000);
for(let g=0;g<games;g+=1){
  let s=createInitialQuantumSnapshot(),step=0;
  console.log(line(g,step,'I',s));
  while(!s.winner){
    const open=availableCells(s);let action='';
    if(open.length===1){action=`F${open[0]}`;s=placeForced(s,open[0]);}
    else {
      const pairs:[number,number][]=[];
      for(let i=0;i<open.length;i+=1)for(let j=i+1;j<open.length;j+=1)pairs.push([open[i],open[j]]);
      const [a,b]=pairs[nextRng()%pairs.length];action=`P${a}${b}`;s=placeSpooky(s,a,b);
      if(s.phase==='choosingCollapse') {const dir=(nextRng()%2) as 0|1;action+=`C${dir}`;s=resolveCollapse(s,dir);}
    }
    console.log(line(g,++step,action,s));
  }
}
