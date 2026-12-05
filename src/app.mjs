import {makeSound} from './sound.mjs';
import {readCampaign,saveCampaign} from './campaign.mjs';
import {SIZE,start,play,moves,swapped,adjacent,legal} from './engine.mjs';
import {SHIFTS,INGREDIENTS,LESSONS,starThresholds,earnedStars} from './levels.mjs';
import {artDefs,drinkArt,iconUse,lineIcon,toolArt,ratingArt} from './art.mjs';
import {streetScene,blenderArt,strawArt,fruitBowl,streetFurniture,waitingCustomer} from './street.mjs';

const $=s=>document.querySelector(s);
const el=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const specialNames={row:'Ống hút ngang',column:'Ống hút dọc',shaker:'Bình lắc',syrup:'Si-rô'};
let freshAwardFrom=null;
const totalCampaignStars=()=>SHIFTS.reduce((sum,l,i)=>sum+earnedStars(l,campaign.best[i]),0);
const mixNames={cross:'Hai Ống hút · quét chữ thập',wideCross:'Pha đôi · gom 3 hàng và 3 cột',doubleShake:'Hai Bình lắc · gom vùng 5 × 5',syrupLine:'Si-rô dẫn Ống hút',syrupShake:'Si-rô pha cùng Bình lắc',all:'Hai Si-rô · gom cả khay'};
const campaign=readCampaign();
let levelIndex=campaign.level,history=[],state,selected=null,focused=0,busy=false;
let muted=campaign.muted,motionPreference=campaign.motion,lastDialogTrigger=null;
let screen='title',practice=false,classic=null;
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
function persist(){
  Object.assign(campaign,{muted,motion:motionPreference});
  if(screen==='game' && state && !practice){
    campaign.level=levelIndex;campaign.started=true;
    campaign.slots[levelIndex]={moves:history.slice(),classic,status:state.status};
  }
  saveCampaign(campaign);
}
function reduced(){return motionPreference??systemMotion.matches}
function syncMotion(){document.documentElement.classList.toggle('reduced',reduced())}
systemMotion.addEventListener('change',syncMotion);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?0:ms));
const setMessage=text=>{el('board-message').textContent=text};
function initialMessage(){return ['Ghép 3 ô cùng loại.','Ghép 4 ô để làm Ống hút.','Đổi hai dụng cụ để pha đôi.','Tìm một đường 5 ô.','Tìm thế ghép chữ T hoặc L.','Ưu tiên món còn thiếu.'][levelIndex]}
document.body.insertAdjacentHTML('afterbegin',artDefs());
el('street').innerHTML=streetScene()+streetFurniture();
const narrowScene=matchMedia('(max-width:750px)');
function frameStreet(){
  el('street').querySelector('.street-art').setAttribute('viewBox',narrowScene.matches?'219 228 420 722':'0 0 1600 960');
}
frameStreet();narrowScene.addEventListener('change',frameStreet);
el('customer').innerHTML=waitingCustomer();
el('blender').innerHTML=blenderArt();
el('straws').innerHTML=strawArt();
el('bowl').innerHTML=fruitBowl();
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=lineIcon(e.dataset.icon));
document.querySelectorAll('[data-art]').forEach(e=>e.innerHTML=iconUse(e.dataset.art));
syncMotion();

const audio=makeSound();
audio.setMute(muted);
const sound=audio.play;
document.addEventListener('pointerdown',audio.unlock,{passive:true});
document.addEventListener('keydown',audio.unlock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop()});
function soundButton(){const b=el('audio');b.innerHTML=lineIcon(muted?'mute':'sound');b.title=b.ariaLabel=muted?'Bật âm thanh':'Tắt âm thanh';b.setAttribute('aria-pressed',String(!muted))}
el('audio').onclick=()=>{muted=!muted;audio.setMute(muted);soundButton();persist();sound('tap')};
soundButton();

const tiles=new Map();
const translate=p=>`translate(${p%SIZE*100}%,${Math.floor(p/SIZE)*100}%)`;
function renderBoard(board,animate=false){
  const ids=new Set(board.map(t=>t.id));
  for(const [id,node] of tiles){if(!ids.has(id)){node.remove();tiles.delete(id)}}
  const newPerColumn=Array(SIZE).fill(0);
  if(animate)board.forEach((t,i)=>{if(!tiles.has(t.id))newPerColumn[i%SIZE]++});
  board.forEach((t,i)=>{
    let node=tiles.get(t.id),isNew=!node;
    if(isNew){
      node=document.createElement('button');node.className='tile';node.type='button';
      node.innerHTML=iconUse('fruit-'+t.type,'piece-art');
      el('pieces').append(node);tiles.set(t.id,node);
    }
    node.dataset.pos=i;node.dataset.type=t.type;node.dataset.special=t.special||'';
    node.className='tile'+(t.special?' special':'')+(i===selected?' selected':'');
    node.setAttribute('aria-pressed',String(i===selected));
    node.setAttribute('aria-label',`Hàng ${Math.floor(i/SIZE)+1}, cột ${i%SIZE+1}, ${INGREDIENTS[t.type]}${t.special?', '+specialNames[t.special]:''}`);
    node.tabIndex=i===focused?0:-1;
    let mark=node.querySelector('.special-mark');
    if(t.special){if(!mark){mark=document.createElement('span');mark.className='special-mark';mark.ariaHidden='true';node.append(mark)}if(mark.dataset.kind!==t.special){mark.innerHTML=toolArt(t.special);mark.dataset.kind=t.special}}
    else if(mark) mark.remove();
    if(animate && isNew && !reduced()){
      node.style.transition='none';node.style.transform=`translate(${i%SIZE*100}%,${(Math.floor(i/SIZE)-newPerColumn[i%SIZE])*100}%)`;
      void node.offsetWidth;node.style.transition='';
    }
    node.style.transform=translate(i);
  });
}
function refreshSelection(){
  for(const node of tiles.values()){
    const i=Number(node.dataset.pos);node.classList.toggle('selected',i===selected);
    node.classList.remove('hinted');node.setAttribute('aria-pressed',String(i===selected));node.tabIndex=i===focused?0:-1;
  }
}
function showGoals(counts){
  const goals=Object.entries(state.goals);
  const target=goals.reduce((sum,[,need])=>sum+need,0);
  const collected=goals.reduce((sum,[type,need])=>sum+Math.min(need,counts[type]),0);
  const ratio=collected/target;
  const glass=el('drink');
  glass.style.setProperty('--liquid-y',((1-ratio)*60)+'px');
  glass.setAttribute('aria-valuenow',String(Math.round(ratio*100)));
  glass.setAttribute('aria-valuetext',collected+' trên '+target+' nguyên liệu');
  el('goals').innerHTML=goals.map(([type,goal])=>{
    const have=Math.min(counts[type],goal);
    return `<div class="goal${have===goal?' done':''}" title="${INGREDIENTS[type]}" aria-label="${INGREDIENTS[type]}">${iconUse('fruit-'+type)}<strong class="goal-number" aria-label="${have} trên ${goal}">${have}<small>/${goal}</small></strong></div>`;
  }).join('');
}
// The order receives only ingredients still needed at the start of this wave.
function flyToDrink(frame,previous){
  if(reduced())return;
  const quota=Object.fromEntries(Object.entries(state.goals).map(([k,v])=>[k,Math.max(0,v-previous[k])]));
  const cup=el('drink').getBoundingClientRect();
  const endX=cup.left+cup.width*.52,endY=cup.top+cup.height*.40;
  let shown=0;
  for(const index of frame.clear){
    const type=frame.before[index].type;
    if(!quota[type])continue;
    quota[type]--;
    if(shown>=6)break;
    const box=posNode(index).getBoundingClientRect();
    const x=box.left+box.width/2,y=box.top+box.height/2;
    const dx=endX-x,dy=endY-y,size=box.width*.64;
    const flyer=document.createElement('div');flyer.className='flying-piece';flyer.style.setProperty('--juice',fxColors[type]);
    flyer.innerHTML=iconUse('fruit-'+type);
    Object.assign(flyer.style,{left:(x-size/2)+'px',top:(y-size/2)+'px',width:size+'px',height:size+'px'});
    el('flight-layer').append(flyer);
    const flight=flyer.animate([
      {transform:'translate(0,0) scale(.92)',opacity:1},
      {transform:`translate(${dx*.38+16}px,${dy*.57-18}px) scale(.66) rotate(-13deg)`,offset:.46,opacity:1},
      {transform:`translate(${dx}px,${dy}px) scale(.16) rotate(8deg)`,opacity:.65}
    ],{duration:285,delay:shown*10,easing:'cubic-bezier(.3,.05,.5,1)',fill:'both'});
    flight.onfinish=()=>flyer.remove();flight.oncancel=()=>flyer.remove();shown++;
  }
}
function loadShift(i,slot=null,asPractice=false,fromCounter=false){
  if(!Number.isInteger(i)||i<0||i>campaign.unlocked)return;
  closeResult();
  freshAwardFrom=null;
  audio.stop();
  if(el('dialog').open)closeDialog();
  practice=asPractice;levelIndex=i;classic=slot?.classic??null;
  const level=SHIFTS[i];state=start(level,classic!==null);history=[];
  for(const pair of slot?.moves??[]){
    const r=play(state,...pair,classic!==null && history.length<classic);
    if(!r.valid)break;state=r.state;history.push(pair);
  }
  screen='game';document.body.dataset.screen=screen;
  window.scrollTo(0,0);
  el('lobby').hidden=true;$('.stall').hidden=false;$('.scene-controls').hidden=false;
  selected=null;focused=0;busy=false;tiles.clear();el('pieces').replaceChildren();el('effects').replaceChildren();
  document.body.dataset.shift=i+1;el('served').textContent='';el('ticket-number').textContent='ĐƠN '+pad(i+1);
  el('recipe-name').textContent=level.name;el('drink').innerHTML=drinkArt(level.glass,'live');
  el('time-tag').textContent=`CA ${pad(i+1)} · ${level.time}`;
  el('turns').textContent=state.remaining;el('hint').disabled=state.status!=='playing';
  el('board').dataset.phase=state.status;el('board').dataset.level=i+1;
  renderBoard(state.board);showGoals(state.counts);setMessage(initialMessage());persist();refreshLesson();
  if(state.status==='playing')posNode(focused)?.focus({preventScroll:true});
  if(fromCounter && !reduced()){
    $('.order-slip').animate([{transform:'translateX(-11px)',opacity:.62},{transform:'none',opacity:1}],{duration:205,easing:'cubic-bezier(.16,.76,.24,1)'});
    el('pieces').animate([{opacity:.65},{opacity:1}],{duration:160,easing:'ease-out'});
  }
  if(state.status!=='playing')showResult();
}
const fxColors=['#c5fa45','#76f7ff','#ff6575','#ffc047','#dea0ff','#75ffe0'];
function effect(kind,vars={},parent=el('effects'),tag='span'){
  const node=document.createElement(tag);node.className=kind;node.setAttribute('aria-hidden','true');
  for(const [key,value] of Object.entries(vars))node.style.setProperty(key,value);
  parent.append(node);
  node.addEventListener('animationend',()=>node.remove(),{once:true});
  setTimeout(()=>node.remove(),1450);
  return node;
}
const xpos=i=>(i%SIZE+.5)*100/SIZE+'%';
const ypos=i=>(Math.floor(i/SIZE)+.5)*100/SIZE+'%';
function trayEffects(frame,depth){
  if(reduced())return;
  const parent=el('effects'), origin=frame.mix?.origin??frame.active[0]?.p??frame.clear[Math.floor(frame.clear.length/2)];
  if(origin==null)return;
  const mix=frame.mix?.recipe, active=frame.active[0]?.special;
  const dx=(origin%SIZE+.5)/SIZE*100,dy=(Math.floor(origin/SIZE)+.5)/SIZE*100;
  const lead=mix?36:0;
  const brush=mix||active?'#f8b332':fxColors[frame.before[origin].type];
  const rings=frame.mix||active?frame.clear.filter((_,i)=>i%2===0).slice(0,18):frame.clear.slice(0,8);
  rings.forEach((i,n)=>effect('fx-cell',{'--x':xpos(i),'--y':ypos(i),'--juice':fxColors[frame.before[i].type],
    '--delay':lead+Math.min(92,(Math.abs(i%SIZE-origin%SIZE)+Math.abs(Math.floor(i/SIZE)-Math.floor(origin/SIZE)))*12+n%2*8)+'ms'}));
  for(let k=0;k<(mix?20:frame.clear.length>3?13:8);k++){
    const i=frame.clear[k%frame.clear.length], angle=k*2.3999, d=10+(k%6)*4;
    effect('fx-slice',{'--x':xpos(i),'--y':ypos(i),'--juice':fxColors[frame.before[i].type],
      '--dx':Math.cos(angle)*d+'px','--dy':Math.sin(angle)*d+'px','--twist':(k*47)+'deg','--delay':lead+(k%6)*11+'ms'});
  }
  if(mix==='cross'||mix==='wideCross'||active==='row'||active==='column'){
    const lanes=mix==='wideCross'?[-1,0,1]:[0];
    for(const lane of lanes){
      const offset=lane*100/SIZE;
      if((mix||active==='row')&&dy+offset>=0&&dy+offset<=100)effect('fx-sweep fx-row',{'--x':dx+'%','--y':dy+offset+'%','--juice':brush,'--delay':lead+Math.abs(lane)*43+'ms'});
      if((mix||active==='column')&&dx+offset>=0&&dx+offset<=100)effect('fx-sweep fx-column',{'--x':dx+offset+'%','--y':dy+'%','--juice':brush,'--delay':lead+Math.abs(lane)*43+'ms'});
    }
  } else if(mix||active==='shaker'||active==='syrup') {
    effect('fx-shock',{'--x':dx+'%','--y':dy+'%','--juice':brush});
    if(active==='shaker'||mix?.toLowerCase().includes('shake'))stirFruit(origin);
  }
  if(mix){
    boardEl.animate([{filter:'brightness(1)'},{filter:'brightness(1)'},
      {filter:'brightness(1.065)',offset:.49},{filter:'brightness(1)'}],{duration:205,easing:'linear'});
    try{navigator.vibrate?.(12)}catch{}
  }
  if(mix||depth>=1){
    parent.querySelector('.fx-label')?.remove();
    const badge=effect('fx-label'+(mix?' fx-mix':''),{'--juice':mix?'#ffd056':brush},parent);
    badge.textContent=mix?'PHA ĐÔI':'COMBO ×'+(depth+1);
  }
}
function posNode(i){return el('pieces').querySelector('[data-pos="'+i+'"]')}
async function attempt(a,b){
  if(screen!=='game'||busy||state.status!=='playing'||!adjacent(a,b))return;
  const hadFocus=el('pieces').contains(document.activeElement);
  const r=play(state,a,b);clearLesson();busy=true;selected=null;focused=b;refreshSelection();
  el('board').dataset.phase='moving';el('hint').disabled=true;
  if(r.valid)sound('swap');
  renderBoard(swapped(state.board,a,b));await wait(145);
  if(!r.valid){
    renderBoard(state.board);[a,b].forEach(i=>posNode(i).classList.add('rejected'));sound('reject');
    setMessage('Chưa ghép được · giữ nguyên lượt.');await wait(155);
  }else{
    el('turns').textContent=r.state.remaining;
    let previous=state.counts;
    for(let n=0;n<r.frames.length;n++){
      const f=r.frames[n];renderBoard(f.before);
      sound(f.mix||f.active.some(t=>t.special==='shaker')?'shake':f.active.length?'sweep':'match',n);
      f.clear.forEach(i=>posNode(i).classList.add('clearing'));
      trayEffects(f,n);
      const made=[...f.created.values()][0];
      const feedback=f.mix?mixNames[f.mix.recipe]:made?'Đã làm '+specialNames[made.special]+'!':f.active.length?specialNames[f.active[0].special]+' gom nguyên liệu!':n?'COMBO ×'+(n+1):'Đã gom '+f.clear.length+' nguyên liệu.';
      setMessage(feedback);flyToDrink(f,previous);await wait(145);
      renderBoard(f.after,true);
      if(f.clear.length)sound('drop',f.clear.length);
      if(f.created.size&&!f.mix)sound('special');
      for(const t of f.created.values())tiles.get(t.id)?.classList.add('birth');
      await wait(135);showGoals(f.counts);previous=f.counts;await wait(75);
    }
    state=r.state;history.push([a,b]);
    if(r.frames[0].mix)setMessage(mixNames[r.frames[0].mix.recipe]);
    if(r.shuffled){setMessage('Hết nước đi · đã trộn lại bàn.');renderBoard(state.board);await wait(250)}
    if(state.status==='won' && !practice){
      freshAwardFrom=totalCampaignStars();
      campaign.best[levelIndex]=Math.max(campaign.best[levelIndex]??0,state.remaining);campaign.unlocked=Math.max(campaign.unlocked,Math.min(5,levelIndex+1));
    }
    persist();
    if(state.status==='won'){
      sound('win');el('served').textContent='Đã lên món!';
      el('drink').classList.add('serving');
      await wait(305);
      el('drink').classList.remove('serving');el('served').textContent='';
    }
  }
  busy=false;el('board').dataset.phase=state.status;el('hint').disabled=state.status!=='playing';
  if(practice && history.length && !activeLesson()){
    const followed=LESSONS[levelIndex].every((step,n)=>samePair(step.pair,history[n]));
    openDialog(`<span class="micro">LUYỆN TAY PHA</span><h2 id="dialog-title">${followed?'Xong bài tập!':'Đã thử nước đi'}</h2><p>Đơn đang pha vẫn được lưu.</p><div class="dialog-actions"><button class="primary" data-action="return-run">Về đơn đang pha</button><button class="secondary" data-action="practice">Tập lại</button></div>`,'practice',false);
  }else if(state.status!=='playing')showResult(true);
  else{refreshLesson();if(hadFocus)posNode(focused)?.focus({preventScroll:true})}
}
function choose(i){
  if(busy||state.status!=='playing')return;
  focused=i;
  if(selected!==null && adjacent(selected,i)){attempt(selected,i);return}
  selected=selected===i?null:i;refreshSelection();
  setMessage(selected===null?initialMessage():'Chọn một ô ngay bên cạnh.');
}
const boardEl=el('board');
let gesture=null,ignoreClick=false;
// Own the board gesture so a quick swipe never starts a browser fling.
boardEl.addEventListener('touchstart',e=>{if(e.target.closest('.tile'))e.preventDefault()},{passive:false});
boardEl.addEventListener('pointerdown',e=>{
  const node=e.target.closest('.tile');if(!node||busy||!e.isPrimary||e.button!==0)return;
  ignoreClick=false;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,i:Number(node.dataset.pos)};
  node.setPointerCapture(e.pointerId);
});
boardEl.addEventListener('pointercancel',()=>{gesture=null});
boardEl.addEventListener('pointerup',e=>{
  if(!gesture||e.pointerId!==gesture.id)return;
  const {x,y,i}=gesture;gesture=null;
  const dx=e.clientX-x,dy=e.clientY-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<boardEl.clientWidth/SIZE*.28){
    if(e.pointerType==='touch'){ignoreClick=true;choose(i)}
    return;
  }
  ignoreClick=true;
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):SIZE*Math.sign(dy));
  if(adjacent(i,j))attempt(i,j);
});
boardEl.addEventListener('click',e=>{
  if(ignoreClick && e.detail){ignoreClick=false;return}
  const node=e.target.closest('.tile');if(node)choose(Number(node.dataset.pos));
});
boardEl.addEventListener('keydown',e=>{
  if(busy||!e.target.closest('.tile'))return;
  if(e.key==='Escape'){selected=null;refreshSelection();setMessage(initialMessage());return}
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-SIZE,ArrowDown:SIZE}[e.key];
  if(!step)return;e.preventDefault();
  const i=Number(e.target.closest('.tile')?.dataset.pos),j=i+step;
  if(adjacent(i,j)){focused=j;refreshSelection();posNode(j).focus({preventScroll:true})}
});
el('hint').onclick=()=>{
  if(busy||screen!=='game'||state.status!=='playing')return;
  const lesson=activeLesson();
  if(lesson){refreshLesson();setMessage('Đổi chỗ hai ô có viền vàng.');return}
  const progress=([a,b])=>{
    const r=play(state,a,b);
    return Object.entries(state.goals).reduce((n,[t,goal])=>n+Math.min(goal,r.state.counts[t])-Math.min(goal,state.counts[t]),0)+r.frames[0].created.size*.2;
  };
  const pair=moves(state.board).map(pair=>({pair,score:progress(pair)})).sort((a,b)=>b.score-a.score)[0].pair;
  selected=null;refreshSelection();pair.forEach(i=>posNode(i).classList.add('hinted'));setMessage('Đổi chỗ hai ô viền nét đứt.');
};
const dialog=el('dialog');
function openDialog(content,kind,close=true){
  if(!dialog.open)lastDialogTrigger=document.activeElement;
  dialog.dataset.kind=kind;dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.querySelector('.dialog-content').innerHTML=(close?`<button class="close-dialog" data-action="close" aria-label="Đóng">${lineIcon('close')}</button>`:'')+content;
  if(!dialog.open)dialog.showModal();
  (dialog.querySelector('.primary')||dialog.querySelector('[autofocus]')||dialog.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
}
function closeDialog(){dialog.close();lastDialogTrigger?.focus?.({preventScroll:true})}
function samePair(a,b){return b && ((a[0]===b[0]&&a[1]===b[1])||(a[0]===b[1]&&a[1]===b[0]))}
function activeLesson(){
  if(screen!=='game'||state?.status!=='playing'||classic!==null||(!campaign.lessons&&!practice))return null;
  const steps=LESSONS[levelIndex],n=history.length;
  if(n>=steps.length||!history.every((pair,i)=>samePair(steps[i].pair,pair)))return null;
  const step=steps[n];
  return legal(state.board,...step.pair)?step:null;
}
function clearLesson(){
  el('lesson-note').hidden=true;el('lesson-note').replaceChildren();el('guide-path').replaceChildren();
  document.querySelectorAll('.lesson-cell').forEach(n=>n.classList.remove('lesson-cell'));
  el('board').setAttribute('aria-describedby','keyboard');
}
function refreshLesson(){
  clearLesson();const step=activeLesson();if(!step||busy)return;
  const [a,b]=step.pair;posNode(a).classList.add('lesson-cell');posNode(b).classList.add('lesson-cell');
  const ax=a%SIZE,ay=Math.floor(a/SIZE),dx=b%SIZE-ax,dy=Math.floor(b/SIZE)-ay;
  const x=(ax+.5)*100,y=(ay+.5)*100;
  el('guide-path').innerHTML=`<svg class="guide-arrow" viewBox="0 0 700 700"><g transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"><path d="M8 0h67m-15-13L76 0 60 13" fill="none" stroke="#344d43" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 0h67m-15-13L76 0 60 13" fill="none" stroke="#ffe477" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg><span class="guide-hand" style="left:${ax*100/SIZE}%;top:${ay*100/SIZE}%;--mx:${dx*100}%;--my:${dy*100}%"><svg viewBox="0 0 40 40"><path d="m16 23-5-12q-2-5 2-6 3-1 5 3l4 9 1-4q2-2 5 1 3-1 5 2l3 2q2 2 1 6l-3 10-10 3-11-7-6-5q-2-3 1-5 2-1 8 3Z" fill="#fff5d8" stroke="#365d56" stroke-width="2.2" stroke-linejoin="round"/></svg></span>`;
  const note=el('lesson-note');note.hidden=false;
  note.innerHTML=`<div><strong>${step.title}</strong><p id="lesson-text">${step.text}</p></div><button id="skip-lesson" class="lesson-skip">${practice?'Ra quầy':'Bỏ qua'}</button>`;
  el('board').setAttribute('aria-describedby','keyboard lesson-text');
  el('skip-lesson').onclick=()=>{if(practice){returnRun();return}campaign.lessons=false;persist();clearLesson();posNode(focused)?.focus({preventScroll:true})};
}
function stirFruit(index){
  if(reduced())return;
  for(let n=0;n<5;n++){
    const swirl=document.createElement('span');swirl.className='stir-fruit';
    swirl.style.left=(index%SIZE+.5)*100/SIZE+'%';swirl.style.top=(Math.floor(index/SIZE)+.5)*100/SIZE+'%';
    swirl.innerHTML=iconUse('fruit-'+[0,1,2,3,1][n]);
    el('effects').append(swirl);
    const angle=72*n;
    swirl.animate([{transform:`rotate(${angle}deg) translateX(37px) scale(.7)`,opacity:1},{transform:`rotate(${angle+190}deg) translateX(3px) scale(.2)`,opacity:0}],{duration:320,easing:'ease-in'}).onfinish=()=>swirl.remove();
  }
}
function returnRun(){loadShift(levelIndex,campaign.slots[levelIndex])}
function help(){
  const rows=[['row','Ống hút','Ghép 4 thẳng hàng. Ghép lại để gom một hàng hoặc cột.'],['shaker','Bình lắc','Ghép chữ T hoặc L. Ghép lại để gom vùng 3 × 3.'],['syrup','Si-rô','Ghép 5 thẳng hàng. Đổi với ô bên cạnh để gom cả loại đó.']];
  const [,two,three]=starThresholds(SHIFTS[levelIndex]);
  openDialog(`<span class="micro">SỔ TAY PHA CHẾ</span><h2 id="dialog-title">Cách chơi</h2><p>Vuốt hoặc chọn hai ô cạnh nhau. Ghép ít nhất 3 nguyên liệu cùng loại để pha đủ đơn.</p><div class="guide-rows">${rows.map(([kind,name,desc])=>`<div>${toolArt(kind)}<span><strong>${name}.</strong> ${desc}</span></div>`).join('')}</div><p class="active-tip">Đổi Ống hút với Bình lắc để gom 3 hàng và 3 cột qua ô đầu.</p><p class="keys">Ca này: xong đơn được 1 sao. Còn ${two} lượt được 2 sao, còn ${three} lượt được 3 sao.</p><label class="settings"><input id="motion" type="checkbox" ${reduced()?'checked':''}> Giảm chuyển động</label><label class="settings"><input id="lessons" type="checkbox" ${campaign.lessons?'checked':''}> Hiện bài hướng dẫn đầu ca</label><p class="keys">Mũi tên di chuyển · Enter hoặc phím cách chọn ô · Esc bỏ chọn.</p><div class="dialog-actions"><button class="primary" data-action="close">Vào quầy ${lineIcon('arrow')}</button><button class="secondary" data-action="practice">Luyện lại bài này</button></div>`,'help');
}
el('help').onclick=()=>{if(!busy)help()};
dialog.addEventListener('change',e=>{
  if(e.target.id==='motion'){motionPreference=e.target.checked;syncMotion()}
  if(e.target.id==='lessons'){campaign.lessons=e.target.checked;refreshLesson()}
  persist();
});
function lobbyPage(kind){
  closeResult();
  audio.stop();
  if(dialog.open)closeDialog();
  if(screen==='game')persist();
  clearLesson();practice=false;screen=kind;document.body.dataset.screen=kind;
  $('.stall').hidden=true;$('.scene-controls').hidden=true;el('lobby').hidden=false;
  let body;
  if(kind==='title'){
    body=`<div class="title-panel"><h1>Trạm <span>Giải Khát</span></h1><div class="title-shelf" aria-hidden="true">${drinkArt('berry','title-berry')}${drinkArt('lime','title-lime')}${drinkArt('mango','title-mango')}<i></i></div><div class="title-actions"><button class="primary" data-action="start">${campaign.started?'Chơi tiếp':'Vào ca'} ${lineIcon('arrow')}</button><button class="secondary" data-action="levels">${lineIcon('receipt')} Chọn màn</button></div></div>`;
  }else{
    const total=SHIFTS.reduce((sum,l,i)=>sum+earnedStars(l,campaign.best[i]),0);
    body=`<section class="order-book"><header><button class="nav-back" data-action="home" aria-label="Về màn hình chính">${lineIcon('arrow')}</button><div><h1>Chọn màn</h1></div><span class="day-total" aria-label="${total} trên 18 sao">★ ${total}/18</span></header><div class="orders-grid">${SHIFTS.map((l,i)=>{
      const locked=i>campaign.unlocked,slot=campaign.slots[i],partial=slot?.status==='playing'&&slot.moves.length;
      const status=locked?'Chưa mở':partial?'Đang pha':campaign.best[i]!==null?'Pha lại':'Vào ca';
      return `<button class="order-card" data-level="${i}" ${locked?'disabled':''} aria-label="Ca ${i+1}, ${l.name}, ${status}, ${earnedStars(l,campaign.best[i])} sao"><span class="card-line">${pad(i+1)}</span>${drinkArt(l.glass,'menu-'+i)}<strong>${l.name}</strong>${ratingArt(earnedStars(l,campaign.best[i]))}<span class="card-status" aria-hidden="true">${locked?lineIcon('lock'):lineIcon('arrow')}</span></button>`;
    }).join('')}</div></section>`;
  }
  el('lobby').innerHTML=`<div class="menu-cart"><div class="sunshade" aria-hidden="true"><div></div><i></i></div>${body}</div>`;
  el('lobby').querySelector(kind==='title'?'.primary':'.nav-back').focus({preventScroll:true});
}
function enterLevel(i){
  if(!Number.isInteger(i)||i<0||i>campaign.unlocked)return;
  const slot=campaign.slots[i];
  if(slot?.status==='playing'&&slot.moves.length){
    openDialog(`<span class="micro">CA ${pad(i+1)} · ĐƠN ĐANG PHA</span><h2 id="dialog-title">${SHIFTS[i].name}</h2><p>Còn ${SHIFTS[i].limit-slot.moves.length} lượt.</p><div class="dialog-actions"><button class="primary" data-resume="${i}">Tiếp tục ${lineIcon('arrow')}</button><button class="secondary" data-load="${i}">Pha lại từ đầu</button></div>`,'resume');return;
  }
  loadShift(i);
}
el('lobby').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.level!==undefined)enterLevel(Number(b.dataset.level));
  if(b.dataset.action==='start'){
    const i=campaign.level,slot=campaign.slots[i];
    if(slot?.status==='won'&&i===5){lobbyPage('levels');return}
    const next=slot?.status==='won'?Math.min(i+1,campaign.unlocked):i;
    loadShift(next,campaign.slots[next]?.status==='playing'?campaign.slots[next]:null);
  }
  if(b.dataset.action==='levels')lobbyPage('levels');
  if(b.dataset.action==='home')lobbyPage('title');
  sound('tap');
};
el('shift-menu').onclick=()=>{if(!busy)lobbyPage('levels')};
let awardRun=null;
function finishAward(){
  if(!awardRun)return;
  const run=awardRun;awardRun=null;
  for(const t of run.timers)clearTimeout(t);
  cancelAnimationFrame(run.raf);
  if(run.num){
    run.num.textContent=String(run.total);
    run.num.closest('.ticket-total').style.setProperty('--fill',run.total/18*100+'%');
  }
  run.panel.dataset.award='done';
  run.panel.classList.remove('result-impact');
  run.panel.querySelector('.counter-ticket')?.classList.remove('ticket-fresh');
  run.panel.querySelector('.award-skip')?.setAttribute('hidden','');
  for(const p of run.panel.querySelectorAll('.star-glint,.medal-wave'))p.remove();
}
function startAward(panel,stars,from,total){
  const num=panel.querySelector('.total-count'),bar=num.closest('.ticket-total');
  const run={panel,num,total,timers:[],raf:0};awardRun=run;
  const setCount=n=>{num.textContent=String(n);bar.style.setProperty('--fill',n/18*100+'%')};
  const later=(ms,fn)=>run.timers.push(setTimeout(()=>{if(awardRun===run)fn()},ms));
  const starsOnPanel=[...panel.querySelectorAll('.rating svg.earned')];
  panel.dataset.award='running';
  panel.removeAttribute('data-fanfare');panel.querySelector('.award-skip').hidden=false;
  setCount(from);
  starsOnPanel.forEach((star,i)=>later(155+i*155,()=>{
    star.classList.add('award-visible');
    sound('star',i+1);
    try{navigator.vibrate?.(i===2?[18,24,28]:10)}catch{}
    if(stars!==3||i!==2)return;
    panel.classList.add('result-impact');
    later(285,()=>panel.classList.remove('result-impact'));
    const row=panel.querySelector('.result-summary .rating');
    effect('medal-wave',{},row).setAttribute('aria-hidden','true');
    const glitter=effect('star-glint',{},row);
    glitter.setAttribute('aria-hidden','true');
    for(let j=0;j<12;j++){
      const angle=j*Math.PI/6+.12, dist=26+j%4*12;
      const dx=Math.cos(angle)*dist,dy=Math.sin(angle)*dist*.76;
      const s=document.createElement('i');
      s.style.cssText=`--dx:${dx}px;--dy:${dy}px;--color:${['#ffd553','#fff8ba','#78dcff'][j%3]};--pop-size:${j%3===0?8:4}px`;
      glitter.append(s);
    }
  }));
  later(120+stars*155,()=>{panel.dataset.fanfare='played';sound('result',stars)});
  later(235+stars*155,()=>{
    const time=performance.now(),duration=stars===3?510:320;
    function tick(now){
      if(awardRun!==run)return;
      const t=Math.min(1,(now-time)/duration);
      setCount(from+Math.floor((total-from)*(1-(1-t)**2)+.001));
      if(t<1)run.raf=requestAnimationFrame(tick);
    }
    run.raf=requestAnimationFrame(tick);
  });
  later(stars===3?1150:940,finishAward);
}
systemMotion.addEventListener('change',()=>{if(reduced())finishAward()});
function closeResult(){
  finishAward();
  const panel=el('counter-result');
  panel.hidden=true;panel.replaceChildren();
  el('pieces').inert=false;
}
function showResult(fresh=false){
  const win=state.status==='won',last=levelIndex===SHIFTS.length-1,l=SHIFTS[levelIndex],next=SHIFTS[levelIndex+1];
  const stars=win?earnedStars(l,state.remaining):0,[,two,three]=starThresholds(l);
  const remaining=Object.entries(l.goals).filter(([t,n])=>state.counts[t]<n).map(([t,n])=>(n-state.counts[t])+' '+INGREDIENTS[t].toLocaleLowerCase('vi')).join(' · ');
  const panel=el('counter-result');
  const animated=win&&fresh&&!reduced(), total=totalCampaignStars(), prior=freshAwardFrom??total;
  freshAwardFrom=null;
  panel.dataset.award='done';
  panel.removeAttribute('data-fanfare');
  panel.dataset.result=win?'served':'missed';
  panel.dataset.stars=String(stars);
  const action=win&&!last?`
    <button class="counter-next" data-next="${levelIndex+1}" aria-label="Sang ca mới: ${next.name}"><span>Chơi tiếp</span>${lineIcon('arrow')}</button>`:`
    <button class="counter-next" ${win?'data-action="levels"':`data-load="${levelIndex}"`}><span>${win?'Chọn màn':'Thử lại'}</span>${lineIcon('arrow')}</button>`;
  const retry='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 1 1 1.2 5m-1.2-10v5h5"/></svg>';
  const star='M32 4Q34 4 35.5 7L42 21l15 2q5 1 1.7 5L47 39l3 16q.6 4-3.5 2.8L32 50l-14.5 7.8Q13 59 14 55l3-16L5.3 28Q2 24 7 23l15-2 6.5-14Q30 4 32 4Z';
  const medal=`<span class="rating" role="img" aria-label="${stars} trên 3 sao">
    ${[1,2,3].map(n=>`<svg class="${n<=stars?'earned':''}" viewBox="0 0 64 68" aria-hidden="true"><defs>
      <linearGradient id="star-finish-${n}" x2="0" y2="1"><stop stop-color="#fff0a0"/><stop offset=".47" stop-color="#ffd842"/><stop offset="1" stop-color="#ff941e"/></linearGradient>
      </defs><path class="medal-depth" d="${star}" transform="translate(0 5)"/><path class="medal-face" d="${star}"/>
      <path class="medal-gloss" d="m33 11 6 14 13 2-12 3-8-13-8 13-12-3 13-2z"/>
    </svg>`).join('')}</span>`;
  panel.dataset.drink=l.glass;
  panel.toggleAttribute('data-counter-art',win&&l.glass==='lime');
  panel.innerHTML=`<article class="counter-ticket ${fresh&&!reduced()?'ticket-fresh':''}">
    <div class="result-stage">
      <div class="result-summary">
        <h1 id="counter-title" tabindex="-1">${win?(last?'Hết ca rồi!':stars===3?'Pha đỉnh!':'Pha xong!'):'Hết lượt!'}</h1>
        ${win?medal:`<p class="ticket-short">Còn thiếu ${remaining}.</p>`}
      </div>
      <figure class="ticket-order" aria-label="${l.name}">
        ${win&&l.glass==='lime'?'<div class="result-counter-art" aria-hidden="true"></div>':`<svg class="result-burst" viewBox="0 0 400 400" aria-hidden="true"><defs>
          <linearGradient id="finish-fruit" x1="0" x2=".65" y2="1"><stop stop-color="var(--burst-light)"/><stop offset="1" stop-color="var(--burst-dark)"/></linearGradient>
          <pattern id="bubbles-finish" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#155e4750"/></pattern>
          </defs>
          <circle cx="200" cy="200" r="153" fill="url(#finish-fruit)" stroke="var(--burst-light)" stroke-width="5"/>
          <circle cx="200" cy="200" r="139" fill="none" stroke="#fffad35c" stroke-width="2"/>
          <path d="M67 228a136 136 0 0 0 257 40q-112 58-257-40z" fill="url(#bubbles-finish)"/>
          <path fill="#fff7bd" d="M80 94q4 16 19 20-15 3-19 19-4-16-19-19 15-4 19-20Zm244 142q3 17 20 20-17 4-20 21-4-17-21-21 17-3 21-20Z"/>
          <path fill="none" stroke="#fff6bd" stroke-linecap="round" stroke-width="4" d="m305 98 8-12m2 21 11-4M80 278l-8 9m4 8-12 1"/>
          <circle cx="57" cy="158" r="6" fill="none" stroke="var(--burst-light)" stroke-width="3"/><circle cx="347" cy="163" r="5" fill="#fff6bd"/>
        </svg>
        <div class="result-cup">${drinkArt(l.glass,'counter-result-cup')}</div>`}
      </figure>
    </div>
    <div class="result-actions">
      ${win?`<button class="result-icon" data-load="${levelIndex}" aria-label="Pha lại" title="Pha lại">${retry}</button>`:''}
      ${action}
      ${win&&!last||!win?`<button class="result-icon" data-action="levels" aria-label="Chọn màn" title="Chọn màn">${lineIcon('tiles')}</button>`:`<button class="result-icon" data-action="home" aria-label="Màn hình chính" title="Màn hình chính">${lineIcon('tiles')}</button>`}
    </div>
    ${win?`<div class="sr-only">
      <span class="star-key">2 sao: dư ${two} lượt · 3 sao: dư ${three} lượt</span>
      ${stars<3?`<span class="next-star">Dư ${stars===1?two:three} lượt để đạt ${stars+1} sao.</span>`:''}
      <span class="ticket-total"><span class="total-count">${total}</span> / 18 sao</span>
    </div>`:''}
    <button class="award-skip sr-only" data-action="skip-award" hidden>Bỏ qua hiệu ứng</button>
  </article>`;
  panel.querySelector('.ticket-order').style.setProperty('--liquid-y',(1-Number(el('drink').getAttribute('aria-valuenow'))/100)*60+'px');
  panel.hidden=false;el('pieces').inert=true;
  $('.stall').hidden=true;$('.scene-controls').hidden=true;document.body.dataset.screen='result';
  window.scrollTo(0,0);
  panel.querySelector('#counter-title').focus({preventScroll:true});
  if(animated)startAward(panel,stars,prior,total);
  else if(win&&fresh){panel.dataset.fanfare='played';sound('result',stars)}
}
el('counter-result').addEventListener('click',e=>{
  const button=e.target.closest('button');
  e.stopPropagation();
  if(!button||button.dataset.action==='skip-award'){
    const wasSkip=button?.dataset.action==='skip-award';
    finishAward();
    if(wasSkip)el('counter-result').querySelector('.counter-next').focus({preventScroll:true});
    return;
  }
  if(button.dataset.next!==undefined){
    const i=Number(button.dataset.next);
    loadShift(i,campaign.slots[i]?.status==='playing'?campaign.slots[i]:null,false,true);
  }else if(button.dataset.load!==undefined)loadShift(Number(button.dataset.load));
  else lobbyPage(button.dataset.action==='home'?'title':'levels');
  sound('tap');
});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(!['result','practice'].includes(dialog.dataset.kind))closeDialog()});
dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.load!==undefined)loadShift(Number(b.dataset.load));
  else if(b.dataset.next!==undefined){const i=Number(b.dataset.next);loadShift(i,campaign.slots[i]?.status==='playing'?campaign.slots[i]:null)}
  else if(b.dataset.resume!==undefined){const i=Number(b.dataset.resume);loadShift(i,campaign.slots[i])}
  else if(b.dataset.action==='close')closeDialog();
  else if(b.dataset.action==='practice')loadShift(levelIndex,null,true);
  else if(b.dataset.action==='return-run')returnRun();
  else if(b.dataset.action==='levels')lobbyPage('levels');
  else if(b.dataset.action==='home')lobbyPage('title');
  sound('tap');
});
lobbyPage('title');
