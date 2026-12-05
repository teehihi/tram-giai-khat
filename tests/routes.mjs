// Produce real input routes for the browser suite. No board state is injected.
import {start,play,moves} from '../src/engine.mjs';
import {SHIFTS,LESSONS} from '../src/levels.mjs';
export function route(level,winning){
  let state=start(level);const steps=[];
  while(state.status==='playing'){
    const options=moves(state.board).map(pair=>{
      const result=play(state,...pair);
      const progress=Object.entries(state.goals).reduce((v,[type,goal])=>v+Math.min(goal,result.state.counts[type])-Math.min(goal,state.counts[type]),0);
      const powers=result.frames.reduce((n,f)=>n+f.created.size,0);
      return {pair,result,score:progress*100+powers*3+result.frames.length+(winning?0:result.state.counts[0]*10000)};
    });
    if(!winning) options.reverse();
    options.sort((a,b)=>winning?b.score-a.score:a.score-b.score);
    let choice=options[0];
    const instruction=LESSONS[SHIFTS.indexOf(level)]?.[steps.length];
    if(winning && instruction)choice=options.find(o=>o.pair.join()===instruction.pair.join());
    state=choice.result.state;
    steps.push({pair:choice.pair,remaining:state.remaining,counts:state.counts,status:state.status});
  }
  return steps;
}
if(process.argv[1] && import.meta.url===new URL('file://'+process.argv[1]).href){
  console.log(JSON.stringify({wins:SHIFTS.map(l=>route(l,true)),loss:route(SHIFTS[0],false)}));
}
