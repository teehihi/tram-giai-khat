// Original CC0 recordings, trimmed for responsive play. See assets/sfx/CREDITS.md.
const soundSamples=/* AUDIO_SAMPLES */ {};
export function makeSound(){
 let ctx,bus,grain,muted=false;
 const samples={},active=new Set();
 function unlock(){
   if(muted)return;
   try{
     if(!ctx){
       const Audio=window.AudioContext||window.webkitAudioContext;
       ctx=new Audio();bus=ctx.createGain();bus.gain.value=.90;
       const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-9;limiter.knee.value=12;
       limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.12;
       bus.connect(limiter).connect(ctx.destination);
       grain=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.22),ctx.sampleRate);
       const wave=grain.getChannelData(0);let seed=41;
       for(let i=0;i<wave.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;wave[i]=seed/2147483648-1;}

       for(const [name,value] of Object.entries(soundSamples)){
         const bytes=Uint8Array.from(atob(value),ch=>ch.charCodeAt(0));
         ctx.decodeAudioData(bytes.buffer).then(decoded=>{samples[name]=decoded},()=>{});
       }
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   }catch{}
 }
 function stop(){
   for(const node of active){try{node.stop()}catch{}}
 }
 function setMute(value){muted=value;if(bus)bus.gain.value=muted?0:.90;if(muted)stop()}
 function track(node,gain,at,until,filter=null){
   active.add(node);node.onended=()=>{active.delete(node);node.disconnect();filter?.disconnect();gain.disconnect()};
   if(filter)node.connect(filter).connect(gain);else node.connect(gain);
   gain.connect(bus);node.start(at);if(until)node.stop(until);
 }
 function sample(which,at,volume,rate=1){
   if(!samples[which])return;
   const node=ctx.createBufferSource(),gain=ctx.createGain();
   node.buffer=samples[which];node.playbackRate.value=rate;gain.gain.value=volume;
   track(node,gain,at);
 }
 function note(hz,at,volume,seconds=.17,type='sine'){
   const node=ctx.createOscillator(),gain=ctx.createGain();
   node.type=type;node.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,at);
   gain.gain.exponentialRampToValueAtTime(volume,at+.012);
   gain.gain.exponentialRampToValueAtTime(.0001,at+seconds);
   track(node,gain,at,at+seconds+.01);
 }
 function fall(high,low,at,volume,len=.10,type='sine'){
   const node=ctx.createOscillator(),gain=ctx.createGain();
   node.type=type;node.frequency.setValueAtTime(high,at);
   node.frequency.exponentialRampToValueAtTime(low,at+len*.79);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.005);
   gain.gain.exponentialRampToValueAtTime(.0001,at+len);track(node,gain,at,at+len+.008);
 }
 function grit(at,frequency,volume,len,q=.80){
   if(!grain)return;
   const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
   src.buffer=grain;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.004);
   gain.gain.exponentialRampToValueAtTime(.0001,at+len);track(src,gain,at,at+len+.005,filter);
 }
 function playSound(mode,depth=0){
   if(muted)return;
   unlock();if(!ctx||!bus)return;
   const t=ctx.currentTime+.008,p=2**(Math.min(depth,4)/12*2);
   if(mode==='match'){
     sample('ice',t,.29,p);
     fall(244*p,115*p,t,.14,.105);
     note(587.33*p,t+.013,.074,.12,'triangle');
     note(880*p,t+.035,.027,.14);
     if(depth>0){
       const top=1174.66*p;
       note(top,t+.055,.060,.19,'triangle');note(top*1.25,t+.086,.031,.19);
       grit(t+.015,1850*p,.18,.13);
     }
   }else if(mode==='drop'){
     for(let i=0;i<Math.min(3,Math.ceil(depth/3));i++){
       const at=t+i*.022;fall(174+i*25,82+i*10,at,.056,.075);
       grit(at,1400+i*210,.085,.037,1.5);
     }
   }else if(mode==='sweep'){
     grit(t,2400,.30,.13,.9);fall(883*p,242,t,.088,.165,'triangle');
     fall(186,73,t+.05,.12,.17);sample('ice',t+.041,.24,1.19);
   }else if(mode==='special'){
     sample('shake',t,.29,1.37);
     fall(358,178,t,.086,.17,'triangle');
     [587.33,783.99,1174.66].forEach((hz,i)=>note(hz,t+i*.034,.056,.19));
   }else if(mode==='shake'){
     sample('shake',t+.012,.66);
     sample('ice',t+.11,.28,1.13);
     fall(168,51,t,.25,.24);grit(t+.014,1100,.31,.19,1.2);
     [392,587.33,880,1174.66].forEach((hz,i)=>note(hz,t+i*.036,.068,.25,'triangle'));
   }else if(mode==='win'){
     fall(123,50,t,.14,.15);
     [392,523.25,659.25].forEach((hz,i)=>note(hz,t+.044*i,.063,.16,'triangle'));
   }else if(mode==='star'){
     const hz=({1:587.33,2:739.99,3:1174.66})[depth]??587.33;
     fall(depth===3?145:244,depth===3?45:108,t,depth===3?.30:.13,depth===3?.31:.11);
     note(hz,t,.109,.28,'triangle');note(hz*1.5,t+.008,.029,.20);
     if(depth===3){
       sample('ice',t+.016,.26,1.24);grit(t,2800,.22,.15,1.1);grit(t+.019,790,.14,.16);
       [293.66,587.33,739.99,880,1479.98].forEach((tone,i)=>note(tone,t+i*.017,i<2?.062:.049,.52,i%2?'triangle':'sine'));
     }
   }else if(mode==='result'){
     // A short, resolved storefront jingle, distinct from the impact and individual star ticks.
     const melody=[659.25,783.99,880,1046.50,1318.51];
     const beats=[0,.091,.178,.27,.43];
     if(depth===3){fall(121,62,t,.16,.26);sample('shake',t,.19,1.29);}
     for(let i=0;i<melody.length;i++){
       const at=t+beats[i],tail=i===4?.39:.17;
       note(melody[i],at,i===4?.15:.114,tail,'triangle');
       note(melody[i]*2,at+.008,i===4?.040:.021,tail*.62);
     }
     [[261.63,.0],[329.63,.178],[392,.27],[523.25,.43],[659.25,.43],[783.99,.43]].forEach(([hz,delay])=>note(hz,t+delay,.051,delay===.43?.43:.26));
   }else if(mode==='reject'){
     fall(305,114,t,.11,.13,'triangle');grit(t+.011,490,.12,.075);
   }else if(mode==='swap'){
     grit(t,1900,.18,.073);fall(426,209,t,.095,.083);
   }else{note(525,t,.051,.069,'triangle')}
 }
 return {unlock,setMute,stop,play:playSound};
}
