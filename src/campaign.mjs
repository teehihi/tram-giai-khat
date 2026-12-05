import {SHIFTS} from './levels.mjs';
import {start,play} from './engine.mjs';
const storageKey='hem-arcade.tram-giai-khat.v1';
const integerIn=(value,max)=>Number.isInteger(value)&&value>=0&&value<=max;
function readSlot(value,level){
  if(!value||!Array.isArray(value.moves))return null;
  const moves=[];
  for(const pair of value.moves.slice(0,level.limit)){
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(i=>integerIn(i,48)))break;
    moves.push(pair);
  }
  const classic=integerIn(value.classic,moves.length)?value.classic:null;
  return {moves,classic,status:['won','lost'].includes(value.status)?value.status:'playing'};
}
export function campaignFrom(raw={}){
  const data=raw && typeof raw==='object'?raw:{};
  const best=SHIFTS.map((l,i)=>integerIn(data.best?.[i],l.limit)?data.best[i]:null);
  const lastWin=best.findLastIndex(n=>n!==null);
  const unlocked=Math.min(SHIFTS.length-1,Math.max(lastWin+1,integerIn(data.unlocked,5)?data.unlocked:0));
  const level=integerIn(data.level,unlocked)?data.level:0;
  const slots=SHIFTS.map((l,i)=>readSlot(data.slots?.[i],l));
  if(data.version!==3 && Array.isArray(data.history)){
    const shift=SHIFTS[level],slot=readSlot({moves:data.history},shift);
    let state=start(shift,true),length=0;
    for(const pair of slot.moves){
      const result=play(state,...pair,true);
      if(!result.valid)break;
      state=result.state;length++;
    }
    slots[level]={moves:slot.moves.slice(0,length),classic:length,status:state.status};
  }
  return {version:3,level,unlocked,best,slots,
    started:data.started===true||slots.some(Boolean)||best.some(b=>b!==null)||unlocked>0,
    lessons:data.lessons!==false,muted:data.muted===true,motion:typeof data.motion==='boolean'?data.motion:null};
}
export function readCampaign(){
  try{return campaignFrom(JSON.parse(localStorage.getItem(storageKey)))}catch{return campaignFrom()}
}
export function saveCampaign(campaign){
  try{localStorage.setItem(storageKey,JSON.stringify(campaign))}catch{/* Play continues in memory. */}
}
