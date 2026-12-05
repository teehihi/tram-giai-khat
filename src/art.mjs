// Six hand-drawn ingredients. The light in the cart falls from the upper left.
const gradients = [
 ['rind','#b9e444','#6cb92e','#307835'], ['flesh','#fbfc95','#c6e749','#8ab52a'],
 ['berry','#ff9d79','#fc4d58','#bd2547'], ['leaf','#a5cb56','#5d9a3e','#2a6d42'],
 ['mango','#ffea87','#ffc13a','#f48724'], ['peel','#e1a469','#a5759b','#674668'],
 ['taro','#f6dcf4','#d2a4e6','#ab7ac3'], ['tin','#f0f7f4','#b4cdd0','#638491'],
 ['label','#80e5cd','#37bca7','#188979'], ['steel','#f5f8f2','#bad0d4','#77959e'],
 ['ice','#f6ffff','#91e7ff','#53c4fa'], ['iceSide','#85e6ff','#49c2f9','#2386cb']
];
const paintDefs=gradients.map(([id,a,b,c])=>`<linearGradient id="g-${id}" x1=".14" y1="0" x2=".81" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('');
const shadow='<ellipse cx="34" cy="55" rx="19" ry="4.4" fill="#142f3b" opacity=".32"/>';
const lime=`<g transform="rotate(-20 32 33)">
<path fill="url(#g-rind)" stroke="#315d32" stroke-width="1.7" d="M6 26C6 15 16 9 32 9c16 0 26 8 26 19v8c0 13-10 21-25 22C15 58 7 48 6 35Z"/>
<path fill="#7cc43a" d="M9 39q4 14 21 15 15 1 24-10-8 14-25 12Q13 54 9 43Z"/>
<ellipse cx="32" cy="28" rx="25" ry="18.7" fill="#a7d641" stroke="#f3ee8b" stroke-width="1.5"/>
<ellipse cx="32" cy="28" rx="21.7" ry="15.5" fill="#f7ed9c"/>
<g fill="url(#g-flesh)" stroke="#94b23a" stroke-width=".65">
<path d="m29 26-16-1q3-7 10-9Z"/><path d="m31 24-5-9q8-3 15 0Z"/>
<path d="m35 25 9-9q6 2 8 7Z"/><path d="m37 28 15-2q2 6-5 11Z"/>
<path d="m35 31 10 7q-5 4-13 4Z"/><path d="m30 32-1 10q-9 0-14-6Z"/>
<path d="m27 29-14 5q-3-2-2-6Z"/></g>
<g fill="none" stroke="#fffab9" stroke-width="1.4"><path d="m19 22 4 1m6-5 1 2m15 0-4 2m6 8-4 1m-5 6-2-2m-17-3 4-1"/></g>
<g fill="#d4df56"><circle cx="15" cy="46" r="1.1"/><circle cx="19" cy="49" r=".9"/><circle cx="47" cy="47" r=".9"/></g></g>`;
const ice=`<g transform="rotate(-8 32 33)" stroke-linejoin="round">
<path d="m8 19 22-11q3-1 7 0l18 9q3 2 3 6l-2 22q0 3-4 5L33 58q-3 1-6 0L9 48q-3-1-3-5Z" fill="url(#g-iceSide)" stroke="#275e84" stroke-width="1.8"/>
<path d="m10 21 21 9-1 24-19-9q-2-1-2-4Z" fill="url(#g-ice)"/>
<path d="m10 19 21-9q2-1 5 0l17 9-20 9Z" fill="#c8f9f6"/>
<path d="m14 19 17-6 10 4-12 6Z" fill="#f6ffff"/><path d="m34 30 20-8-2 21q0 3-3 4l-16 7Z" fill="url(#g-iceSide)"/>
<path d="m12 26 4 4 1 10 8 8-13-5Zm22 20 9-7 9-15-4 20-14 8Z" fill="#64c5e7" opacity=".7"/>
<path d="m11 23 17 7m6 1 13-5m-35 2v8" stroke="#f3ffff" stroke-width="2.5" fill="none"/>
<g fill="#e0ffff" opacity=".8"><ellipse cx="22" cy="38" rx="2" ry="3"/><circle cx="26" cy="43" r="1"/><path d="m44 33 3-1-2 6-2 1Z"/></g></g>`;
const berry=`<g transform="rotate(13 32 34)">
<path d="M8 28c0-9 7-15 16-14q6 1 9 3c9-7 19-3 23 4 6 12-3 24-17 35-4 3-7 4-10 2C17 51 8 40 8 28Z" fill="url(#g-berry)" stroke="#9c3042" stroke-width="1.8"/>
<path d="M13 29c0-6 2-10 8-11l5 3c-6 1-8 5-10 11Z" fill="#ffa487"/>
<path d="M51 28q6 11-18 27Q50 48 54 35Z" fill="#c83549"/>
<g stroke-linecap="round" stroke-width="2">${[[15,29],[24,32],[34,30],[44,27],[50,32],[18,37],[29,39],[39,36],[45,41],[24,44],[35,45],[30,50]].map(([x,y])=>`<path d="m${x} ${y} 1.2 2.1" stroke="#ac3743"/><path d="m${x-.5} ${y-.8} .8 1.5" stroke="#ffe49b"/>`).join('')}</g>
<path d="m30 17 4-11 5-2-3 12 9-5-2 8 10 2q-7 5-15 3l-5-4-6 8-2-9-13 2q4-7 13-8Z" fill="url(#g-leaf)" stroke="#416e37" stroke-width="1.5"/>
<path d="m19 18 10-2m4 1 3-8m-2 11 10 2" fill="none" stroke="#b7d866" stroke-width="1.4"/></g>`;
const mango=`<g transform="rotate(8 32 32)">
<path d="M38 12c10 0 18 9 18 22 0 14-9 24-23 25-11 1-20-3-25-10 8-2 12-8 11-16-1-13 7-21 19-21Z" fill="url(#g-mango)" stroke="#86521d" stroke-width="1.6"/>
<path d="M23 34c-1-11 4-16 13-18-7 5-9 10-9 17 0 8-5 15-12 16q9-7 8-15Z" fill="#ffe990"/>
<path d="M51 28c6 17-6 29-21 28 11-4 17-9 19-16Z" fill="#f08c32"/>
<path d="M35 15q-4-9-13-10-7-1-12 3 6 11 23 10Z" fill="url(#g-leaf)" stroke="#477337" stroke-width="1.5"/>
<path d="m15 8 15 7" stroke="#bbe47c" fill="none" stroke-width="1.4"/><path d="m35 15 4-9 3-1" stroke="#77583a" fill="none" stroke-width="3"/>
<g fill="#d28435"><circle cx="43" cy="46" r="1.15"/><circle cx="39" cy="49" r=".8"/><circle cx="46" cy="42" r=".7"/></g></g>`;
const taro=`<g transform="rotate(-28 32 32)">
<path d="M13 34c-1-11 2-18 8-23l4-4 3 3 5-4 4 5c10 2 17 13 17 25l-1 9c-3 11-18 17-29 12-9-4-12-12-11-23Z" fill="url(#g-peel)" stroke="#71495e" stroke-width="1.6"/>
<g stroke="#77586e" stroke-width="2.1" fill="none"><path d="m17 22 8 4m-11 3 8 3m17-17 6 3m-26-2 7 4"/></g>
<path d="m21 10 3-4m5 6 3-6" stroke="#c79273" stroke-width="2"/>
<ellipse cx="34" cy="38" rx="21" ry="18" fill="#825473"/><ellipse cx="34" cy="37" rx="19.2" ry="16.4" fill="url(#g-taro)" stroke="#eac5d7" stroke-width="1.5"/>
<path d="M19 35q4-12 15-12 5 0 8 2-15-2-23 10Z" fill="#f7dbea"/>
<g fill="#9b6e9e"><path d="m26 30 3 1 1 3-3-1Zm12-2 2 2-1 3-2-2Zm7 9 3-1-2 4-2-1Zm-12 2 2-3 2 3-3 2Zm-9 1 3 1 1 2-3-1Zm11 6 2-2 2 1-3 3Z"/><circle cx="30" cy="36" r="1"/><circle cx="41" cy="43" r=".9"/></g></g>`;
const milk=`<g>
<path d="M12 17q0-8 21-9t20 9v33q0 8-21 9t-20-9Z" fill="url(#g-tin)" stroke="#31595e" stroke-width="1.8"/>
<path d="M13 22q20 8 39-1v25q-18 10-39 1Z" fill="url(#g-label)"/>
<path d="M14 25q10 5 18 4v15q-10 1-18-3Z" fill="#84ddc7" opacity=".42"/>
<path d="M13 42q19 8 39-1v5q-19 9-39 1Z" fill="#f27757"/>
<path d="M32 25q-9 10-8 14c1 7 14 8 16 1 1-4-5-11-8-15Z" fill="#fff2bc" stroke="#248a80" stroke-width="1.2"/><path d="M28 36q-2 4 3 5" fill="none" stroke="#e4c98e" stroke-width="1.4"/>
<ellipse cx="32.5" cy="16.5" rx="20.8" ry="7.2" fill="#c5d6c5" stroke="#4c686f" stroke-width="1.5"/>
<ellipse cx="32.5" cy="16.1" rx="16.7" ry="4.7" fill="#a4bcb6" stroke="#eff3df" stroke-width="1.3"/><path d="M23 14q7-2 14-1l3 2q-9 3-17 0Z" stroke="#789993" fill="#e0e8d4"/>
<path d="M14 51q16 7 36 0" fill="none" stroke="#f4efd7" stroke-width="2"/><path d="M14 48q6 3 13 3" fill="none" stroke="#bacbc0" stroke-width="1.2"/>
</g>`;

const strawShape='<path d="m18 53 16-35 17-6 3 7-14 5-15 32Z" fill="#ffebbd" stroke="#365b58" stroke-width="2.4"/><path d="m21 44 7 3m-4-10 7 3m-4-10 7 3m-4-10 7 3m3-11 4 6" stroke="#e06448" stroke-width="4"/>';
const toolsArt={
 row:'<g transform="rotate(47 32 32)">'+strawShape+'</g>',
 column:'<g transform="rotate(-19 32 32)">'+strawShape+'</g>',
 shaker:'<g transform="rotate(11 32 33)"><path d="m16 28 5 27q11 8 24-1l4-27Z" fill="url(#g-label)" stroke="#285c61" stroke-width="2.4"/><path d="m20 33 4 18 4 2-3-20Z" fill="#a4eddb"/><path d="M14 25q5-9 10-11h16q6 3 11 11l-4 6q-17 6-32-1Z" fill="url(#g-tin)" stroke="#476d73" stroke-width="2"/><path d="M24 14V9q6-5 15-1l1 6q-7 3-16 0Z" fill="#e3edef" stroke="#476d73" stroke-width="2"/><path d="M16 26q17 5 33-1" fill="none" stroke="#eff8ec" stroke-width="2"/></g>',
 syrup:'<g transform="rotate(-9 32 33)"><path d="m25 15 1 8q-10 5-11 12v17q0 8 17 8t17-8V34q-1-7-12-11v-8Z" fill="#efc5ce" stroke="#78506d" stroke-width="2.2"/><path d="M18 38q14-4 28-1v15q-12 9-28 0Z" fill="#be4d75"/><path d="M22 7q10-4 19 1v10q-10 4-19 0Z" fill="#f3be5e" stroke="#825d3e" stroke-width="2"/><path d="M21 38v10" stroke="#ffdfd3" stroke-width="3" stroke-linecap="round"/><path d="M31 38q-7 8-6 11 5 5 12 0 1-4-6-11Z" fill="#fff2bd"/></g>'
};
export const toolArt=kind=>iconUse('tool-'+kind,'tool-art');
export function ratingArt(count){
 const star='<path d="m12 2.3 2.9 6 6.6.9-4.8 4.7 1.2 6.6L12 17.4l-5.9 3.1 1.2-6.6-4.8-4.7 6.6-.9Z" stroke-linejoin="round"/>';
 return `<span class="rating" role="img" aria-label="${count} trên 3 sao">${[1,2,3].map(n=>`<svg aria-hidden="true" class="${n<=count?'earned':''}" viewBox="0 0 24 24">${star}</svg>`).join('')}</span>`;
}
export function artDefs(){
 return `<svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden"><defs>${paintDefs}${Object.entries(toolsArt).map(([id,body])=>`<symbol id="tool-${id}" viewBox="0 0 64 64">${body}</symbol>`).join('')}${[lime,ice,berry,mango,taro,milk].map((body,i)=>`<symbol id="fruit-${i}" viewBox="0 0 64 64"><g stroke-linecap="round" stroke-linejoin="round">${shadow}${body}</g></symbol>`).join('')}</defs></svg>`;
}
export const iconUse=(id,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="0 0 64 64"><use href="#${id}"/></svg>`;
const drinkColors={lime:['#d6ed53','#7ca838',0],berry:['#ffc2af','#e36870',2],mango:['#ffe083','#ee9b36',3],taro:['#ead4ec','#ae86be',4],sunset:['#ffd384','#eb8159',2],mixed:['#ffdf9b','#dc806f',3]};
export function drinkArt(key,prefix='result'){
 const [light,dark,fruit]=drinkColors[key];
 return `<svg class="drink-art" aria-hidden="true" viewBox="0 0 86 96"><defs><clipPath id="${prefix}-cup"><path d="m19 29 5 54q18 10 36 0l7-54Z"/></clipPath><linearGradient id="${prefix}-juice" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
 <ellipse cx="43" cy="89" rx="25" ry="4.5" fill="#163e3d" opacity=".36"/>
 <path d="m17 27 6 57q20 12 39 0l7-57Z" fill="#c3eeed" fill-opacity=".46" stroke="#3c7477" stroke-width="2.3"/>
 <path d="m38 77 13-70 10-5 3 4-9 5-13 67Z" fill="#e5665c" stroke="#943f49" stroke-width="1.1"/>
 <path d="m50 12 4 3m-6 3 4 3m-5 3 4 3m-5 3 3 3" fill="none" stroke="#ffebcd" stroke-width="2.4"/>
 <g clip-path="url(#${prefix}-cup)"><g class="liquid"><path d="M13 29q33-9 61 0v64H13Z" fill="url(#${prefix}-juice)"/><ellipse cx="43" cy="29" rx="31" ry="6" fill="${light}"/>
 <g fill="#c6f5f0" fill-opacity=".8" stroke="#91c9c2" stroke-width="1"><path d="m27 29 8-3 4 7-8 3Zm16-1 8-2 4 6-8 3Z"/></g><circle cx="48" cy="55" r="2.3" fill="${light}"/><circle cx="42" cy="60" r="1.2" fill="${light}"/></g></g>
 <path d="m22 35 3 29m1 6 1 7" fill="none" stroke="#fff9de" opacity=".9" stroke-width="2.3" stroke-linecap="round"/><ellipse cx="43" cy="27" rx="26" ry="6.4" stroke="#dcfbeb" fill="none" stroke-width="2"/><use href="#fruit-${fruit}" x="1" y="13" width="35" height="35"/>
 </svg>`;
}
export function lineIcon(name) {
  const shapes={sound:'<path d="m3 9 4 0 5-4v14l-5-4H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="m3 9 4 0 5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6"/>',book:'<path d="M3 4q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2zM12 6v14"/>',bulb:'<path d="M8 15a7 7 0 1 1 8 0l-1 3H9zM10 21h4"/>',receipt:'<path d="M5 3l2 1 3-1 2 1 3-1 2 1 2-1v18l-3-1-2 1-3-1-3 1-3-1zM8 9h8m-8 4h6"/>',pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0z"/><circle cx="12" cy="9" r="2"/>',tiles:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',swap:'<path d="M3 8h16l-4-4m6 12H5l4 4"/>'};
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes[name]||''}</svg>`;
}
