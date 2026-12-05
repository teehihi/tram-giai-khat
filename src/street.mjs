// Scenic flats use the same upper-left lighting and broad painted planes as the pieces.
function shutters(x,y,w,h,color){
 let slats='';
 for(let d=8;d<h-3;d+=8)slats+=`<path d="M${x+3} ${y+d}h${w-6}" stroke="#385d5b" opacity=".38" stroke-width="3"/>`;
 return `<rect x="${x-5}" y="${y-5}" width="${w+10}" height="${h+10}" fill="#f3d4a3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>${slats}<path d="M${x+w/2} ${y}v${h}" stroke="#c4b99d" stroke-width="3"/>`;
}
function balcony(x,y,w){
 const bars=Array.from({length:Math.floor(w/13)},(_,n)=>`<path d="M${x+n*13+4} ${y}v27"/>`).join('');
 return `<g stroke="#678786" stroke-width="3" fill="none">${bars}<path d="M${x} ${y}h${w}v28H${x}zM${x} ${y+8}h${w}"/></g><path d="M${x-4} ${y+28}h${w+8}v8H${x-4}z" fill="#e5ceac"/>`;
}
function pavement(){
 let paths='';
 for(let i=-8;i<12;i++)paths+=`<path d="M${760+i*50} 667 ${350+i*190} 980"/>`;
 return `<g fill="none" stroke="#c1a98c" opacity=".6" stroke-width="2">${paths}<path d="M0 715h1600M0 775h1600M0 872h1600"/></g>`;
}
const scooter=`<g stroke-linejoin="round" stroke-linecap="round">
<g fill="#516a6a" stroke="#486260" stroke-width="4"><circle cx="29" cy="65" r="18"/><circle cx="118" cy="65" r="18"/></g>
<g fill="#b9c5ad" stroke="#819a94" stroke-width="4"><circle cx="29" cy="65" r="8"/><circle cx="118" cy="65" r="8"/></g>
<path d="m8 52 6-14 31-3 11 8 23 1L91 13l12 1 11 37-8 5-10-23-6 30-34 1-10-12Z" fill="#dc8b68" stroke="#9a7968" stroke-width="2"/>
<path d="m14 44 28-4 10 6-4 6H15Z" fill="#eab18a"/><path d="m15 35 29-3q8 0 12 7H19Z" fill="#586a64"/>
<path d="m86 58 18-8 16-4q11 1 16 11-16-3-31 6Z" fill="#eda07c"/><path d="m91 14-5-6-10-2m23 4 7-7" fill="none" stroke="#78847b" stroke-width="3"/><ellipse cx="110" cy="1" rx="7" ry="4" fill="#abb8a4"/><path d="m95 11 12-1 2 7-13 1Z" fill="#e6d9ac"/></g>`;
const palmFronds=`<g fill="#67967c"><path d="M0 0q-40-47-92-34 32-1 63 25L-72-21l51 28Z"/><path d="M0 0q-15-52-63-71 29 21 41 57l-23-33 21 43Z"/><path d="M0 0q21-57 66-62-30 15-43 51l23-23L14 7Z"/><path d="M0 0q58-34 94-8-34-9-64 9l44-5-62 16Z"/><path d="M0 0q56 4 70 39-18-20-49-22l21 12-39-13Z"/><path d="M0 0q-58-4-77 29 29-20 48-17l-19 12 46-14Z"/></g>`;
export function streetScene(){
 return `<svg viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="street-art"><defs>
 <linearGradient id="sky" x2=".32" y2="1"><stop stop-color="var(--sky-top,#83c9c5)"/><stop offset=".74" stop-color="var(--sky-bottom,#fae2ab)"/></linearGradient>
 <linearGradient id="street-wall" x2=".2" y2="1"><stop stop-color="#f3c789"/><stop offset="1" stop-color="#c39573"/></linearGradient>
 <linearGradient id="road" x2=".4" y2="1"><stop stop-color="#a2aca5"/><stop offset="1" stop-color="#819691"/></linearGradient>
 <g id="scooter">${scooter}</g><g id="palm">${palmFronds}</g>
 <g id="shophouse"><path d="M0 16 148 0v310H0Z" fill="#c6c3a4"/><path d="M5 24 142 10v8L5 34Z" fill="#efe0b6"/>${shutters(16,48,41,67,'#8cad9b')}${shutters(85,42,42,67,'#85a99c')}${balcony(3,103,143)}<path d="M0 157h146v135H0Z" fill="#afae94"/><path d="M13 166h49v128H13Zm64-1h56v128H77Z" fill="#73928b"/><path d="M0 143h148v17H0Z" fill="#e6ceb0"/></g></defs>
 <path fill="url(#sky)" d="M0 0h1600v960H0z"/>
 <g fill="#f8edd1" opacity=".7"><path d="M461 119q19-25 49-14 14-25 39-19 18 4 23 22 18-5 36 11Z"/><path d="M1126 172q16-27 42-18 19-32 49-16 14-6 24 3 16-3 27 13Z"/></g>
 <g fill="#9bbcaf"><path d="M429 409V271h52v-69h44v41h36v-36h49v-24h24v59h27v-85h34v-33h12v-19h5v19h13v33h25v83h43v-61h41v42h43v-92h44v-13h13v13h16v86h47v-40h50v204Z"/></g>
 <g opacity=".55" fill="#d8d6b6"><path d="M677 188h5v54h-5zm12 0h5v54h-5zm186-14h7v55h-7zm14 0h7v55h-7zm15 0h7v55h-7z"/></g>
 <g><use href="#shophouse" transform="translate(369 266) scale(.91 1.10)"/><use href="#shophouse" transform="translate(501 297) scale(.75 .99)"/><use href="#shophouse" transform="translate(608 344) scale(.57 .83)"/><use href="#shophouse" transform="translate(1094 277) scale(-.82 1.08)"/><use href="#shophouse" transform="translate(979 316) scale(-.74 .96)"/></g>
 <g fill="#becbaa" opacity=".58"><ellipse cx="527" cy="399" rx="59" ry="14"/><ellipse cx="1031" cy="355" rx="48" ry="12"/></g>
 <!-- Deep shop bay on the sunlit side of the lane. -->
 <g><path d="M-65 74 291 112v492L-65 691Z" fill="url(#street-wall)"/><path d="m291 112 55-26v511l-55 7Z" fill="#b38e72"/>
 <path d="m-20 95 314 32v11L-20 107Z" fill="#f5dbac"/>
 <g transform="matrix(1,.10,0,1,0,0)">${shutters(10,148,76,107,'#67948d')}${shutters(119,149,73,107,'#67948d')}${shutters(221,149,48,107,'#739990')}${balcony(-9,247,285)}</g>
 <path d="m-7 312 300 19v57l-300-11Z" fill="#638980"/><path d="m-7 312 300 19v7l-300-19Z" fill="#e7cb91"/>
 <text x="21" y="357" transform="rotate(3 30 350)" font-size="40" font-family="Condensed,sans-serif" font-weight="800" fill="#f4d7a2" letter-spacing="4">CÀ PHÊ</text>
 <path d="m-6 379 294 11-12 202L-6 636Z" fill="#5f7c72"/>
 <path d="m-6 383 294 11 20 56-335-9Z" fill="#cf8c68"/><path d="m3 385 32 1-8 54-37-1Zm70 2 30 1 3 54-37-1Zm66 2 28 1 7 53-35 0Zm64 2 25 1 13 53-33-1Zm58 2 25 0 17 54-28-1Z" fill="#e8bd8f"/>
 <path d="m-4 440 312 8v10q-10 12-24 0-14 13-29-1-13 13-29 0-13 12-29-1-14 12-30-1-14 12-30 0-14 12-30-1-14 10-30-1-14 10-29-1-15 10-33-2-13 8-19-1Z" fill="#be896e"/>
 <path d="M10 462h117v142H10Z" fill="#576f66"/><path d="M153 463h101v122H153Z" fill="#829589"/><g fill="#697f74"><path d="M163 465h6v116h-6zm15 0h6v114h-6zm15 0h6v112h-6zm15 0h6v109h-6zm15 0h6v108h-6z"/></g>
 <path d="m-5 619 312-51v21L-5 649Z" fill="#d9b291"/></g>
 <g fill="#f6d398" opacity=".43"><path d="m0 113 184 17-11 10-62 2 8 10-63 7-14 11-42 2Z"/><path d="m145 289 114 10-23 10-40-6-11 3-58-9Z"/></g>
 <g transform="translate(209 314)"><rect x="-2" y="-2" width="48" height="25" rx="3" fill="#c5c4a6"/><circle cx="12" cy="10" r="9" fill="#8ba195"/><path d="m6 10 7-5 5 8-10 3Z" fill="#aeb6a0"/><path d="M26 5h15m-15 5h14m-14 5h14" stroke="#94a696" stroke-width="2"/></g>
 <g fill="#719676"><path d="m1190 300 5-26 6 15 9-28 2 23 10-11-5 25Z"/><path d="m1405 255 3-23 8 12 6-27 5 23 7-8-2 24Z"/></g>
 <g><path d="m311 193 108 12v367l-108 17Z" fill="#dab28e"/>${shutters(329,237,61,65,'#759993')}<path d="M309 328h112v21H309Z" fill="#c99578"/><rect x="331" y="399" width="69" height="162" fill="#72918a"/><path d="m306 366 122 4 9 30-139-5Z" fill="#91ab8c"/></g>
 <!-- Opposite block: tiled roof, inset shutters, balcony, striped roller awning. -->
 <g><path d="m1150 182 319-68 150 25v483l-470-65Z" fill="#e6bb98"/><path d="m1472 116 139 22v473l-139-19Z" fill="#c99e87"/>
 <path d="m1136 180 332-79 149 26v16l-150-25-331 72Z" fill="#ac8372"/><path d="m1138 183 333-76 144 26" fill="none" stroke="#efcda6" stroke-width="5"/>
 <g transform="matrix(1,-.18,0,1,1160,221)">${shutters(23,13,73,92,'#88a295')}${shutters(149,14,89,94,'#829f93')}${balcony(4,104,289)}</g>
 <path d="m1160 368 302-32v52l-302 20Z" fill="#c5866d"/><text x="1219" y="393" font-family="Condensed,sans-serif" font-weight="800" font-size="33" fill="#f3cf9f" transform="rotate(-6 1219 393)">TẠP HÓA</text>
 <path d="m1160 411 302-18v176l-302-21Z" fill="#788a7b"/><path d="m1202 416 89-4v135l-89-4Z" fill="#617c76"/><path d="m1312 406 122-7v150l-122-3Z" fill="#a5a48b"/>
 <path d="m1147 406 326-20 35 47-376 15Z" fill="#8bab91"/><path d="m1173 405 32-2-8 42-38 1Zm74-4 30-2 2 44-36 1Zm71-4 31-2 10 44-36 2Zm73-5 32-2 19 46-37 2Z" fill="#c8c5a3"/>
 <path d="m1134 448 373-15v9l-374 14Z" fill="#719380"/></g>
 <g stroke="#6f918b" fill="none" stroke-width="2.2" opacity=".85"><path d="M-80 80q465 205 871 93 385-98 908-62M-80 91q468 220 872 95 387-104 905-68M-67 54q354 153 716 120 456-39 1003-119"/><path d="M-30 39q238 78 453 207"/></g>
 <path d="M0 625 709 489 1600 612v348H0Z" fill="url(#road)"/>
 <path d="M0 628 650 503l-198 81L0 696Zm1600-24-613-90 233 72 380 50Z" fill="#c8bda3"/>
 <path d="m0 693 450-111-5 10L0 706Zm1600-60-372-49 1 9 371 54Z" fill="#829891"/>
 <path d="m33 730 93-27 10 3-91 28Zm241-65 79-22 8 2-78 23Zm1068-42 75 16-7 4-73-17Z" fill="#d3cba8"/>
 <path d="M0 804 883 582l717 136v242H0Z" fill="#d5bea2"/><path d="m0 805 884-224 716 135v10L885 593 0 817Z" fill="#b3ac94"/>${pavement()}
 <g transform="translate(61 550) scale(1.05)"><ellipse cx="75" cy="83" rx="79" ry="8" fill="#6e8075" opacity=".43"/><use href="#scooter"/></g>
 <g transform="translate(1403 523) scale(-.74 .74)"><use href="#scooter"/></g>
 <path d="M1248 591q-16-149 40-321l11 1q-53 193-34 322Z" fill="#9a9275"/><use href="#palm" transform="translate(1291 277) rotate(-14) scale(1.6)"/>
 <path d="M363 574q4-124-32-234l8-2q44 129 37 238Z" fill="#a39475"/><use href="#palm" transform="translate(334 343) scale(.98)"/>
 <g fill="#77967d"><path d="M0 22q49-33 96-16 39-30 72-6h45q5 21-30 30-1 24-37 24-15 29-48 13-14 31-52 20-22 21-49 14Z"/><path d="M1460 0h140v106q-27 7-43-13-35 8-46-20-36 4-37-25-29-8-14-26Z"/></g>
 <g fill="#99b08c"><path d="M0 22Q43 4 64 18 90 1 115 14 97 19 83 32 61 26 49 39 20 32 0 46Z"/><path d="M1532 9q29-15 68-4v47q-29-5-28-16-29 0-40-27Z"/></g>
 <path d="m20 7 33 25 42 8M1560 15l40 33" stroke="#657e6b" fill="none" stroke-width="6" opacity=".7"/>
 </svg>`;
}

export function blenderArt(){return `<svg viewBox="0 0 126 217" aria-hidden="true"><defs><linearGradient id="bglass" x2="1" y2=".1"><stop stop-color="#8ebeb9"/><stop offset=".22" stop-color="#e4efe2"/><stop offset=".46" stop-color="#a1c5bd"/><stop offset=".86" stop-color="#81aca7"/><stop offset="1" stop-color="#cde1cd"/></linearGradient><linearGradient id="bbase" x2=".9" y2="1"><stop stop-color="#76c7a3"/><stop offset=".6" stop-color="#3b9582"/><stop offset="1" stop-color="#257668"/></linearGradient></defs>
 <ellipse cx="60" cy="203" rx="51" ry="8" fill="#405d57" opacity=".33"/>
 <path d="M88 42h16q14 0 12 16l-5 43q-2 14-20 18l-13 2 1-10 14-4q7-3 8-11l4-39q0-5-5-5H85Z" fill="url(#bglass)" stroke="#618984" stroke-width="2.5"/>
 <path d="m17 38 12 85q1 7 27 9 28 0 30-9l9-85Z" fill="url(#bglass)" stroke="#548781" stroke-width="2.5"/>
 <path d="m25 60 9 59 13 4-6-65Zm32-4 1 68 8-2 2-66Z" fill="#f5f7de" opacity=".65"/>
 <path d="m32 104 48 0-3 17q-20 8-43-1Z" fill="#aed2ae"/><g stroke="#74958e" stroke-width="2.4"><path d="m74 60 11-1m-12 11 8-1m-9 11 10-1m-11 10 7-1"/></g>
 <path d="m12 33 3-9q38-15 82-2l4 12-8 8q-41 8-76-1Z" fill="#557b75"/><path d="M15 28q34-11 79-2l5 8q-42-9-86 2Z" fill="#a7c2ad"/>
 <path d="m40 21 3-10q14-6 27 0l2 9Z" fill="#73978a"/><path d="M29 126q26 9 56-1l1 11q-28 8-58 0Z" fill="#6c847a"/>
 <path d="M30 134q27 9 54 0l16 53q3 9-5 13-37 9-76 0-7-3-4-13Z" fill="url(#bbase)" stroke="#397466" stroke-width="2.5"/>
 <path d="m31 143-9 38 8 2 10-39Z" fill="#99d4af"/><path d="M16 192q36 10 83-1l-2 9q-39 10-81 0Z" fill="#346e60"/><ellipse cx="60" cy="170" rx="13" ry="14" fill="#b9c4a5"/><ellipse cx="60" cy="170" rx="10" ry="11" fill="#d96750"/><path d="m60 162 1 7" fill="none" stroke="#ffd4a2" stroke-width="3" stroke-linecap="round"/>
 </svg>`}

export function strawArt(){return `<svg viewBox="0 0 118 177" aria-hidden="true"><ellipse cx="58" cy="165" rx="42" ry="7" fill="#55726b" opacity=".36"/>
 <g stroke-linecap="round"><path d="M42 108 23 21m32 85L50 8" stroke="#ded4a0" stroke-width="8"/><path d="M42 108 23 21m32 85L50 8" stroke="#d67366" stroke-width="7" stroke-dasharray="8 10"/>
 <path d="m62 106 9-88m-1 91 22-69" stroke="#d6dcc0" stroke-width="8"/><path d="m62 106 9-88m-1 91 22-69" stroke="#7fb799" stroke-width="7" stroke-dasharray="8 10"/><path d="m46 107-11-78" stroke="#d0b478" stroke-width="5"/></g>
 <path d="m22 89 6 66q24 17 55 0l6-66Z" fill="url(#g-steel)" stroke="#6b8a81" stroke-width="2"/><ellipse cx="55" cy="89" rx="33" ry="8" fill="#789491"/><path d="m38 83 3 9m12-13 1 12m11-12-1 13m12-12-3 12" stroke="#bac8a8" stroke-width="6"/>
 <path d="M23 90q27 12 65-1" fill="none" stroke="#dde4ca" stroke-width="3"/><path d="m30 103 3 40" stroke="#e2e7cc" stroke-width="5" opacity=".75"/><g fill="#6d9189"><circle cx="66" cy="107" r="2"/><circle cx="73" cy="110" r="1.7"/><circle cx="64" cy="116" r="2"/><circle cx="72" cy="119" r="2"/></g></svg>`}
export function fruitBowl(){return `<svg viewBox="0 0 144 93" aria-hidden="true"><ellipse cx="73" cy="83" rx="56" ry="7" fill="#59756c" opacity=".4"/><ellipse cx="70" cy="50" rx="61" ry="22" fill="#668e86" stroke="#dce6cf" stroke-width="4"/><g fill="url(#g-rind)" stroke="#58813f" stroke-width="1.3"><circle cx="43" cy="41" r="18"/><circle cx="65" cy="31" r="20"/><circle cx="87" cy="40" r="21"/><ellipse cx="58" cy="49" rx="20" ry="16"/></g><path d="M59 14Q38-2 28 10q10 10 30 8" fill="url(#g-leaf)"/><use href="#fruit-0" x="79" y="14" width="47" height="47"/><path d="M8 48q62 35 124 0l-11 21q-44 31-101-1Z" fill="url(#g-steel)" stroke="#708a83" stroke-width="2"/><path d="M11 51q60 30 118 0" fill="none" stroke="#f1f2d8" stroke-width="4"/></svg>`}

export function streetFurniture(){
 return `<div class="foreground-prop stool-prop"><svg aria-hidden="true" viewBox="0 0 130 104"><ellipse cx="63" cy="93" rx="51" ry="8" fill="#58685b" opacity=".28"/><g stroke-linejoin="round">
 <path d="m31 43 57 3 13 38-7 4-12-27-39-3-5 26-9-2Z" fill="#a14f47"/>
 <path d="m12 40 69 10 20-13 13 50-11 7-14-35-9 5 4 32-12 3-9-39-29-6-8 35-11-2 6-41-10-1Z" fill="#c7594f" stroke="#9b534b" stroke-width="1.3"/>
 <path d="m12 34 28-13 65 10 3 12-32 17-66-12Z" fill="#d96959"/>
 <path d="m13 34 29-12 61 10-31 14Z" fill="#e48671"/>
 <path d="m40 33 10-4 22 4-10 5Z" fill="#b45e54"/><path d="m14 39 57 11m9 13 4 26m18-36 5 26m-76-25-6 26" fill="none" stroke="#ee9072" stroke-width="2.4"/>
 </g></svg></div>
 <div class="foreground-prop crate-prop"><svg aria-hidden="true" viewBox="0 0 150 94"><ellipse cx="74" cy="82" rx="60" ry="8" fill="#526a5d" opacity=".26"/>
 <g transform="rotate(3 74 57)"><path d="m8 45 33-18 100 12-29 20Z" fill="#a98456"/><g fill="#719050" stroke="#6e8253" stroke-width="1.3">
 <ellipse cx="51" cy="37" rx="16" ry="13"/><ellipse cx="78" cy="34" rx="14" ry="13"/><ellipse cx="101" cy="39" rx="16" ry="12"/><ellipse cx="75" cy="44" rx="15" ry="13"/><ellipse cx="33" cy="43" rx="14" ry="11"/></g>
 <path d="M75 28q-11-15-24-10 7 13 24 12Z" fill="#62945d"/><path d="m92 33 5-11 10-4-3 10Z" fill="#5c8a5a"/>
 <path d="m8 45 105 11-1 30L9 73Z" fill="#c89b64"/><path d="m112 56 29-18-1 32-28 16Z" fill="#af885c"/>
 <path d="m11 55 98 11m-98 0 98 11m7-12 21-13" fill="none" stroke="#977653" stroke-width="2"/>
 <path d="m14 46 8 1 1 26-9-1Zm84 10 8 1v26l-8-1Z" fill="#dcad76"/></g></svg></div>`;
}

// A regular waiting on the pavement, seen over the back edge of the counter.
export function waitingCustomer(){
 return `<svg aria-hidden="true" viewBox="0 0 128 106"><defs><linearGradient id="skin" x2=".8" y2="1"><stop stop-color="#ffd2a0"/><stop offset=".65" stop-color="#eaae82"/><stop offset="1" stop-color="#cc8b6e"/></linearGradient><linearGradient id="helmet" x2=".9" y2="1"><stop stop-color="#f9ddac"/><stop offset=".6" stop-color="#ecc894"/><stop offset="1" stop-color="#c59470"/></linearGradient></defs>
 <g stroke-linecap="round" stroke-linejoin="round">
 <path d="M10 108q2-19 16-27 8-5 26-9l21-4 17 6q16 1 25 16l9 18Z" fill="var(--shirt,#738f9c)"/><path d="m21 98 14-13 18-5 8 27H16Z" fill="#abc0b0" opacity=".43"/>
 <path d="m58 64-2 11 9 9 13-9-4-18Z" fill="url(#skin)"/><path d="m52 73 11 8-7 12-10-14Zm26-2-12 11 9 9 10-14Z" fill="#bfcdb6"/><path d="m64 84 2 22" stroke="#536d78" fill="none" stroke-width="2"/><circle cx="69" cy="92" r="1.2" fill="#dfdcb9"/>
 <path d="M41 39q-2 15 1 25 3 7 15 12l2-10 16 4 13 2q11-15 8-31Z" fill="#3b5054"/>
 <path d="M43 33q2-16 25-16 22 0 25 17l-4 21-8 6q-8 13-18 12-13-1-20-12l-6-10 4-3Z" fill="url(#skin)"/>
 <path d="M86 45q8-8 11 0 0 7-9 10Z" fill="#ecb58a"/><path d="m90 49 3-3" stroke="#be876b" stroke-width="1.4"/>
 <path d="M43 38q13 0 20-8 1 8 13 9l4-5 3 11 6-3 2-13-18-9-28 6Z" fill="#3e5354"/>
 <path d="M43 44q4-3 9-1m8-1q5-3 10 0" fill="none" stroke="#66584d" stroke-width="2"/>
 <path d="M44 48q3 2 6 0m12-1q3 2 6 0" fill="none" stroke="#4c4f48" stroke-width="1.8"/><path d="m54 49-3 7 4 1" fill="none" stroke="#bb8164" stroke-width="1.4"/>
 <path d="M54 62q7 3 13-3" fill="none" stroke="#995f54" stroke-width="1.7"/><ellipse cx="70" cy="54" rx="4" ry="2" fill="#dd9b7d"/>
 <path d="M37 34q-2-18 14-25 15-8 33 0 13 6 15 22l-5 11-10-1-3-8Z" fill="url(#helmet)" stroke="#937d65" stroke-width="1.5"/>
 <path d="M59 8q14 4 19 21l9 1q-3-16-17-24Z" fill="#72a596"/><path d="M42 28q3-12 14-15" fill="none" stroke="#fff0c9" stroke-width="3"/>
 <path d="M33 33q23-10 50-3l4 7-9-2q-25-3-42 4-8 0-3-6Z" fill="#67877c"/><path d="M34 34q18-8 44-5" fill="none" stroke="#c0d0ac" stroke-width="1.7"/>
 <path d="m86 36-2 17-12 17" fill="none" stroke="#6a7468" stroke-width="2.7"/><circle cx="86" cy="36" r="2" fill="#dcd5aa"/>
 <path d="m90 92 7-7 13 7-6 6Z" fill="#a8bbb0"/><path d="m28 95 8 12m67-13 8 11" fill="none" stroke="#667f86" stroke-width="2"/>
 </g></svg>`;
}
