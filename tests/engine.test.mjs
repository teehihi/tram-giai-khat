import test from 'node:test';
import assert from 'node:assert/strict';
import {SIZE,adjacent,start,runs,legal,moves,swapped,planClear,refill,ensurePlayable,play} from '../src/engine.mjs';
import {SHIFTS,LESSONS,earnedStars,starThresholds} from '../src/levels.mjs';
import {route} from './routes.mjs';
import {campaignFrom} from '../src/campaign.mjs';
const latin=()=>Array.from({length:49},(_,i)=>({id:i+1,type:(Math.floor(i/7)+i%7)%6,special:null}));
const stream=()=>({seed:18,nextId:50});
const boardWith=(indices,type=5)=>latin().map((t,i)=>({...t,type:indices.includes(i)?type:(t.type%5)}));

test('adjacency excludes row wrapping, diagonal, noninteger and out-of-bounds inputs',()=>{
  for(const [a,b] of [[6,7],[0,8],[-1,0],[48,49],[3,3],[0.5,1]])assert.equal(adjacent(a,b),false);
  assert.ok(adjacent(0,1)&&adjacent(7,0)&&adjacent(41,48));
});
test('256 seeded starts have unique tile identities, no prematches and a legal move',()=>{
  for(let seed=0;seed<256;seed++){
    const s=start({...SHIFTS[0],seed});assert.equal(new Set(s.board.map(t=>t.id)).size,49);
    assert.deepEqual(runs(s.board),[]);assert.ok(moves(s.board).length);
  }
});
test('nonmatching adjacent swap is rejected without consuming randomness or turns',()=>{
  const s=start(SHIFTS[0]),copy=structuredClone(s),r=play(s,1,2);
  assert.notEqual(s.board[1].type,s.board[2].type);assert.equal(r.valid,false);assert.equal(r.state,s);assert.deepEqual(s,copy);
});
test('T intersection joins both axes, records one shaker and never double-counts',()=>{
  const indices=[16,23,29,30,31,32],board=boardWith(indices);
  const groups=runs(board).filter(r=>board[r.indices[0]].type===5);
  assert.equal(groups.length,2);
  const plan=planClear(board,groups);
  assert.equal(plan.created.get(30).special,'shaker');
  assert.equal(plan.clear.length,5);assert.equal(new Set(plan.clear).size,5);
  assert.ok(!plan.clear.includes(30));
});
test('disjoint fours both generate their own special, with preferred swapped position',()=>{
  const board=latin(),found=[{axis:'row',indices:[0,1,2,3]},{axis:'column',indices:[13,20,27,34]}];
  const plan=planClear(board,found,[1,13]);
  assert.equal(plan.created.get(1).special,'row');assert.equal(plan.created.get(13).special,'column');
  assert.equal(plan.clear.length,6);
});
test('five in a straight line takes precedence over an intersection',()=>{
  const p=planClear(latin(),[{axis:'row',indices:[21,22,23,24,25]},{axis:'column',indices:[10,17,24]}],[24]);
  assert.equal(p.created.get(24).special,'syrup');assert.equal(p.clear.length,6);
});
test('row activation chains into a column activation and deduplicates their crossing',()=>{
  const board=latin();board[21].special='row';board[24].special='column';
  const plan=planClear(board,[{axis:'row',indices:[21,22,23]}]);
  assert.equal(plan.clear.length,13);assert.equal(plan.active.length,2);
  for(let n=0;n<SIZE;n++)assert.ok(plan.clear.includes(21+n)&&plan.clear.includes(3+SIZE*n));
});
test('corner shaker clips to the four in-bounds cells',()=>{
  const board=latin();board[0].special='shaker';
  assert.deepEqual(planClear(board,[],[],new Map([[0,0]])).clear.sort((a,b)=>a-b),[0,1,7,8]);
});
test('syrup swipe targets all partner tiles; two syrups clear the board',()=>{
  const s={...start(SHIFTS[0]),board:latin()};s.board[0].special='syrup';
  assert.ok(legal(s.board,0,1));let f=play(s,0,1).frames[0];
  const expected=swapped(s.board,0,1).map((t,i)=>t.type===1||i===1?i:null).filter(i=>i!==null);
  assert.deepEqual(f.clear.sort((a,b)=>a-b),expected);
  s.board[1].special='syrup';f=play(s,0,1).frames[0];assert.equal(f.clear.length,49);
});
test('gravity preserves survivor ordering and fills only the vacant positions',()=>{
  const board=latin(),clear=[14,35,48],plan={clear,created:new Map()},after=refill(board,plan,stream());
  assert.deepEqual([14,21,28,35,42].map(i=>after[i].id),[0,7,21,28,42].map(i=>board[i].id));
  assert.equal(new Set(after.map(t=>t.id)).size,49);assert.equal(after.filter(t=>t.id>49).length,3);
});
test('dead board reshuffles the existing pieces and preserves their specials',()=>{
  const board=latin();board[0].special='row';assert.equal(moves(board).length,0);
  const out=ensurePlayable(board,stream());assert.equal(runs(out).length,0);assert.ok(moves(out).length);
  assert.deepEqual(out.map(t=>t.id).sort(),board.map(t=>t.id).sort());assert.equal(out.find(t=>t.id===1).special,'row');
});
test('ordinary move reaching a deadlock automatically shuffles without charging another turn',()=>{
  const state=start({...SHIFTS[0],seed:150}),result=play(state,18,25);
  assert.equal(result.shuffled,true);assert.equal(moves(result.frames.at(-1).after).length,0);assert.ok(moves(result.state.board).length);
  assert.equal(result.state.remaining,state.remaining-1);
});
test('degenerate board recovers to a playable distribution',()=>{
  const out=ensurePlayable(latin().map(t=>({...t,type:0})),stream());
  assert.ok(moves(out).length);assert.equal(runs(out).length,0);
});
test('cascades use settled totals, spending exactly one move and leaving input intact',()=>{
  const s=start(SHIFTS[1]),copy=structuredClone(s),r=play(s,...SHIFTS[1].opening);
  assert.deepEqual(s,copy);assert.equal(r.frames.length,2);assert.equal(r.state.remaining,s.remaining-1);
  assert.equal(r.state.counts.reduce((a,b)=>a+b),r.frames.reduce((a,f)=>a+f.clear.length,0));
  assert.deepEqual(play(s,...SHIFTS[1].opening),r);assert.equal(runs(r.state.board).length,0);
});
test('win wins precedence on last move; terminal input is inert',()=>{
  const s={...start(SHIFTS[0]),remaining:1,goals:{0:3}},r=play(s,...SHIFTS[0].opening);
  assert.equal(r.state.remaining,0);assert.equal(r.state.status,'won');assert.equal(play(r.state,0,1).valid,false);
  const loss=play({...s,goals:{1:100}},...SHIFTS[0].opening);
  assert.equal(loss.state.status,'lost');assert.equal(play(loss.state,0,1).valid,false);
});
for(const [i,l] of SHIFTS.entries())test('shift '+(i+1)+' has its intended lesson and a deterministic winning route',()=>{
  const s=start(l);assert.ok(legal(s.board,...l.opening));const r=play(s,...l.opening);
  if(i===1 || i===5)assert.ok(r.frames.length>=2);
  if(i>=2)assert.ok([...r.frames[0].created.values()].some(t=>([['row','column'],['syrup'],['shaker'],['row','column']][i-2]).includes(t.special)));
  const solved=route(l,true);assert.equal(solved.at(-1).status,'won');assert.ok(solved.length<=l.limit);
});
test('intentionally neglecting lime exhausts shift one, retry restores its exact opening',()=>{
  const s=start(SHIFTS[0]),path=route(SHIFTS[0],false);
  assert.equal(path.at(-1).status,'lost');assert.equal(path.length,12);
  assert.deepEqual(start(SHIFTS[0]),s);
});

test('the first three lessons create the advertised match, tool and playable mixed pair',()=>{
  const first=play(start(SHIFTS[0]),...LESSONS[0][0].pair);
  assert.equal(first.state.counts[0],3);
  const second=play(start(SHIFTS[1]),...LESSONS[1][0].pair);
  assert.equal(second.state.board[47].special,'row');assert.equal(second.frames.length,2);
  const third=start(SHIFTS[2]),[make,mix]=LESSONS[2];
  assert.equal(third.board[18].special,'shaker');
  const prepared=play(third,...make.pair).state;
  assert.equal(prepared.board[11].special,'row');
  const mixed=play(prepared,...mix.pair);
  assert.equal(mixed.frames[0].mix.recipe,'wideCross');
  assert.equal(mixed.frames[0].clear.length,33);
  assert.equal(mixed.state.remaining,third.remaining-2);
});
const cases=[
 ['row','column','cross',(x,y)=>x===3||y===3],
 ['column','shaker','wideCross',(x,y)=>Math.abs(x-3)<2||Math.abs(y-3)<2],
 ['shaker','shaker','doubleShake',(x,y)=>Math.abs(x-3)<=2&&Math.abs(y-3)<=2],
 ['syrup','row','syrupLine',(x,y,centers)=>centers.some(p=>Math.floor(p/7)===y)],
 ['column','syrup','syrupLine',(x,y,centers)=>centers.some(p=>p%7===x)],
 ['syrup','shaker','syrupShake',(x,y,centers)=>centers.some(p=>Math.abs(p%7-x)<2&&Math.abs(Math.floor(p/7)-y)<2)],
 ['syrup','syrup','all',()=>true]
];
for(const [left,right,recipe,hit] of cases)test(left+' × '+right+' uses the intended '+recipe+' area, even without a run',()=>{
  const s={...start(SHIFTS[0]),board:latin()},[a,b]=[24,25];
  s.board[a].special=left;s.board[b].special=right;
  const other=left==='syrup'?s.board[b].type:s.board[a].type;
  const r=play(s,a,b),frame=r.frames[0],centers=frame.before.flatMap((t,i)=>t.type===other?[i]:[]);
  assert.equal(r.valid,true);assert.equal(frame.mix.recipe,recipe);
  const expected=frame.before.flatMap((_,i)=>i===a||i===b||hit(i%7,Math.floor(i/7),centers)?[i]:[]);
  assert.deepEqual(frame.clear.toSorted((x,y)=>x-y),expected);
  assert.equal(frame.active.length,2);
  const totals=Array(6).fill(0);
  for(const f of r.frames){
    assert.equal(new Set(f.clear).size,f.clear.length);
    f.clear.forEach(i=>totals[f.before[i].type]++);
    assert.deepEqual(f.counts,totals);assert.equal(new Set(f.after.map(t=>t.id)).size,49);
  }
  assert.deepEqual(r.state.counts,totals);assert.equal(r.state.remaining,s.remaining-1);
  assert.equal(runs(r.state.board).length,0);
});
test('a corner mixed recipe clips to the tray and chains each additional tool once',()=>{
  const s={...start(SHIFTS[0]),board:latin()};
  for(const [p,special] of [[0,'shaker'],[1,'row'],[8,'column'],[3,'column'],[24,'row']])s.board[p].special=special;
  const f=play(s,0,1).frames[0];
  assert.equal(f.mix.cells.size,24);assert.equal(f.active.length,5);
  assert.equal(new Set(f.active.map(t=>t.p)).size,5);assert.equal(f.clear.length,33);
});
test('an adjacent same-ingredient tool pair is playable and can complete a last-turn order',()=>{
  const s={...start(SHIFTS[0]),board:latin(),remaining:1,goals:{1:1}};
  s.board[0].special='row';s.board[1]={...s.board[1],type:s.board[0].type,special:'shaker'};
  assert.equal(legal(s.board,0,1),true);
  assert.equal(legal(s.board,0,1,true),false);
  const result=play(s,0,1);assert.equal(result.state.remaining,0);assert.equal(result.state.status,'won');
  assert.equal(earnedStars(SHIFTS[0],result.state.remaining),1);
});
test('stars reflect completion and the two exact shift-specific remaining-move boundaries',()=>{
  for(const l of SHIFTS){
    const [one,two,three]=starThresholds(l);
    assert.equal(one,0);assert.equal(earnedStars(l,null),0);assert.equal(earnedStars(l,-1),0);
    for(const [n,r] of [[one,1],[two-1,1],[two,2],[three-1,2],[three,3],[l.limit,3]])assert.equal(earnedStars(l,n),r);
  }
});
test('campaign adapter preserves a 2.1 saved order and uses its original refill stream',()=>{
  const old={level:1,unlocked:1,best:[9],history:[[8,15]],muted:true,motion:true};
  const c=campaignFrom(old);assert.equal(c.started,true);assert.equal(c.lessons,true);
  assert.deepEqual(c.best,[9,null,null,null,null,null]);
  assert.deepEqual(c.slots[1],{classic:1,status:'playing',moves:[[8,15]]});
  const original=start({...SHIFTS[1],seed:181,previousSeed:undefined});
  assert.deepEqual(start(SHIFTS[1],true),original);
  assert.equal(start(SHIFTS[2],true).board.some(t=>t.special),false);
  const next={moves:[[8,15],[5,6]],classic:1,status:'playing'};
  c.slots[1]=next;assert.deepEqual(campaignFrom(c).slots[1],next);
});
test('campaign reader validates bad saves and preserves later unlocks and separate partial runs',()=>{
  for(const value of [null,0,[],false])assert.equal(campaignFrom(value).started,false);
  const c=campaignFrom({version:3,level:2,unlocked:1,best:[9,0,99],slots:[
    {moves:[[1,2],[50,52],[2,3]],status:'playing'},{moves:[[4,5]],status:'won'},
    {moves:[[4,11]],status:'playing'}],lessons:false});
  assert.equal(c.unlocked,2);assert.equal(c.best[2],null);assert.equal(c.lessons,false);
  assert.deepEqual(c.slots[0].moves,[[1,2]]);assert.deepEqual(c.slots[2].moves,[[4,11]]);
  assert.deepEqual(campaignFrom(JSON.parse(JSON.stringify(c))),c);
});
