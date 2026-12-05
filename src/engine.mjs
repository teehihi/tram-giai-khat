// Flat row-major board. Tile identities survive swaps, gravity, and reshuffles.
export const SIZE = 7;
export const TYPES = 6;
export const adjacent = (a,b) => Number.isInteger(a) && Number.isInteger(b)
  && a >= 0 && b >= 0 && a < SIZE*SIZE && b < SIZE*SIZE
  && Math.abs(a%SIZE-b%SIZE) + Math.abs(Math.floor(a/SIZE)-Math.floor(b/SIZE)) === 1;

function randomInt(stream, max) {
  stream.seed = (Math.imul(1664525, stream.seed) + 1013904223) >>> 0;
  return Math.floor(stream.seed / 4294967296 * max);
}
function tile(stream,type) {
  return {id:stream.nextId++,type:type ?? randomInt(stream,TYPES),special:null};
}
export function runs(board) {
  const found=[];
  for (const axis of ['row','column']) {
    const step=axis==='row'?1:SIZE;
    for (let line=0;line<SIZE;line++) {
      const start=axis==='row'?line*SIZE:line;
      let group=[];
      const flush=()=>{if(group.length>=3) found.push({axis,indices:group}); group=[];};
      for(let d=0;d<SIZE;d++) {
        const pos=start+d*step;
        if(group.length && board[group[0]].type!==board[pos].type) flush();
        group.push(pos);
      }
      flush();
    }
  }
  return found;
}
export function swapped(board,a,b) {
  const out=board.slice();
  [out[a],out[b]]=[out[b],out[a]];
  return out;
}
export function legal(board,a,b,classic=false) {
  if(!adjacent(a,b)) return false;
  if(!classic && board[a].special && board[b].special) return true;
  if(board[a].special==='syrup'||board[b].special==='syrup') return true;
  if(board[a].type===board[b].type) return false;
  return runs(swapped(board,a,b)).some(r=>r.indices.includes(a)||r.indices.includes(b));
}
export function moves(board,classic=false) {
  const result=[];
  for (let i=0;i<board.length;i++) {
    for(const j of [i+1,i+SIZE]) if(legal(board,i,j,classic)) result.push([i,j]);
  }
  return result;
}
function freshBoard(stream) {
  const board=[];
  for(let i=0;i<SIZE*SIZE;i++) {
    const allowed=[];
    for(let k=0;k<TYPES;k++) {
      if(i%SIZE>=2 && board[i-1].type===k && board[i-2].type===k) continue;
      if(i>=2*SIZE && board[i-SIZE].type===k && board[i-2*SIZE].type===k) continue;
      allowed.push(k);
    }
    board.push(tile(stream,allowed[randomInt(stream,allowed.length)]));
  }
  return board;
}
export function ensurePlayable(board,stream,classic=false) {
  if(!runs(board).length && moves(board,classic).length) return board;
  let out=board.slice();
  for(let attempt=0;attempt<160;attempt++) {
    for(let i=out.length-1;i>0;i--) {
      const j=randomInt(stream,i+1);
      [out[i],out[j]]=[out[j],out[i]];
    }
    if(!runs(out).length && moves(out,classic).length) return out;
  }
  // A degenerate multiset may have no playable arrangement.
  do {out=freshBoard(stream);} while(!moves(out,classic).length);
  return out;
}
export function start(level,classic=false) {
  const stream={seed:(classic?(level.previousSeed??level.seed):level.seed)>>>0,nextId:1};
  const board=ensurePlayable(freshBoard(stream),stream);
  if(!classic && level.starter) board[level.starter.pos]={...board[level.starter.pos],special:level.starter.special};
  return {board,...stream,remaining:level.limit,counts:Array(TYPES).fill(0),goals:level.goals,status:'playing'};
}
function connectedRuns(found) {
  const groups=[];
  for(const run of found) {
    // A perpendicular run can join multiple previously disjoint groups.
    const touching=groups.filter(g=>run.indices.some(i=>g.indices.has(i)));
    const group={runs:[run],indices:new Set(run.indices)};
    for(const g of touching) {
      groups.splice(groups.indexOf(g),1);
      group.runs.push(...g.runs);
      g.indices.forEach(i=>group.indices.add(i));
    }
    groups.push(group);
  }
  return groups;
}
// Both tools are consumed. Only other tools reached by the recipe can chain.
export function mixedTools(board,a,b) {
  const first=board[a],second=board[b];
  if(!first.special || !second.special)return null;
  const has=kind=>first.special===kind||second.special===kind;
  const recipe=has('syrup')?(first.special===second.special?'all':has('shaker')?'syrupShake':'syrupLine')
    :has('shaker')?(first.special===second.special?'doubleShake':'wideCross'):'cross';
  const partner=first.special==='syrup'?second:first;
  const flavored=recipe.startsWith('syrup');
  const centers=flavored?board.flatMap((t,i)=>t.type===partner.type?[i]:[]):[a];
  const cells=new Set([a,b]);
  for(const center of centers){
    for(let i=0;i<board.length;i++){
      const dx=Math.abs(i%SIZE-center%SIZE),dy=Math.abs(Math.floor(i/SIZE)-Math.floor(center/SIZE));
      const hit=recipe==='all'||(recipe==='cross' && (dx===0||dy===0))
        ||(recipe==='wideCross' && (dx<=1||dy<=1))
        ||(recipe==='doubleShake' && Math.max(dx,dy)<=2)
        ||(recipe==='syrupShake' && Math.max(dx,dy)<=1)
        ||(recipe==='syrupLine' && (partner.special==='row'?dy:dx)===0);
      if(hit)cells.add(i);
    }
  }
  return {recipe,origin:a,tools:[a,b],cells};
}
export function planClear(board, found, preferred=[], syrupTargets=new Map(),mix=null) {
  const clear=new Set(mix?.cells);
  const created=new Map();
  for(const group of connectedRuns(found)) {
    const longest=group.runs.reduce((a,b)=>a.indices.length>=b.indices.length?a:b);
    const special=longest.indices.length>=5?'syrup':group.runs.length>1?'shaker':longest.indices.length===4?longest.axis:null;
    group.indices.forEach(i=>clear.add(i));
    if(special) {
      const overlap=group.runs.flatMap(r=>r.indices).filter((i,n,a)=>a.indexOf(i)!==n);
      const candidates=[...preferred,...overlap,longest.indices[Math.floor(longest.indices.length/2)],...group.indices];
      const place=candidates.find(i=>group.indices.has(i) && !board[i].special && !mix?.cells.has(i));
      if(place!==undefined) created.set(place,{...board[place],special});
    }
  }
  for(const p of syrupTargets.keys()) clear.add(p);
  const active=[];
  // Set iteration includes cells added by chained activations.
  for(const p of clear) {
    const special=board[p].special;
    if(!special) continue;
    active.push({p,special});
    if(mix?.tools.includes(p))continue;
    const type=syrupTargets.has(p)?syrupTargets.get(p):board[p].type;
    for(let i=0;i<board.length;i++) {
      const dx=Math.abs(i%SIZE-p%SIZE),dy=Math.abs(Math.floor(i/SIZE)-Math.floor(p/SIZE));
      if((special==='row' && dy===0)||(special==='column' && dx===0)
        ||(special==='shaker' && dx<=1 && dy<=1)||(special==='syrup' && (type===-1 || board[i].type===type))) clear.add(i);
    }
  }
  created.forEach((_,p)=>clear.delete(p));
  return {clear:[...clear],created,active};
}
export function refill(board,plan,stream) {
  const clear=new Set(plan.clear);
  const out=Array(board.length);
  for(let x=0;x<SIZE;x++) {
    let dest=x+SIZE*(SIZE-1);
    for(let p=dest;p>=0;p-=SIZE) {
      if(clear.has(p)) continue;
      out[dest]=plan.created.get(p)??board[p];
      dest-=SIZE;
    }
    for(;dest>=0;dest-=SIZE) out[dest]=tile(stream);
  }
  return out;
}
export function play(state,a,b,classic=false) {
  if(state.status!=='playing'||!legal(state.board,a,b,classic)) return {valid:false,state,frames:[]};
  const stream={seed:state.seed,nextId:state.nextId};
  let board=swapped(state.board,a,b);
  const counts=state.counts.slice();
  const frames=[];
  let targets=new Map();
  if(board[b].special==='syrup') targets.set(b,board[a].special==='syrup'?-1:board[a].type);
  if(board[a].special==='syrup') targets.set(a,board[b].special==='syrup'?-1:board[b].type);
  let mix=classic?null:mixedTools(board,a,b);
  let found=runs(board);
  while(found.length||targets.size||mix) {
    const plan=planClear(board,found,frames.length?[]:[b,a],targets,mix);
    plan.clear.forEach(i=>counts[board[i].type]++);
    const after=refill(board,plan,stream);
    frames.push({before:board,after,...plan,mix,counts:counts.slice()});
    board=after;
    found=runs(board);
    targets=new Map();mix=null;
    // Limit even a pathological refill streak to one wave per tray cell.
    if(!classic && frames.length>=SIZE*SIZE)break;
  }
  const remaining=state.remaining-1;
  const done=Object.entries(state.goals).every(([type,need])=>counts[type]>=need);
  const status=done?'won':remaining===0?'lost':'playing';
  const ready=status==='playing'||found.length?ensurePlayable(board,stream,classic):board;
  return {valid:true,frames,shuffled:ready!==board,state:{...state,...stream,board:ready,counts,remaining,status}};
}
