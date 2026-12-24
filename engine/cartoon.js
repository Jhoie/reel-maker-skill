/* Cartoon: bold flat colour scenes with a talking cartoon presenter. All coordinates are in a 1080 x 1920 frame.
   Wrap each scene in Cartoon.scene({g:'#5B3FD6',ink:'#FFF4E6',acc:'#FF6F59'}, () => head(...)+person(...)) */
const Cartoon=(()=>{ const {W,H,clamp,ap,eo,eio,eb,lerp,esc,svg,my}=Kit;
const INK='#1B1530',CREAM='#FFF4E6',VIOLET='#5B3FD6',CORAL='#FF6F59',TEAL='#14A898',SKY='#8FD3FF',PINK='#FF9EC4',NAVY='#1D2366',MINT='#86E3BD',TANG='#FF8A3D',LILAC='#C9B8FF';
const CHIPS=[PINK,SKY,MINT,CORAL,LILAC,TANG];
// change these in my-style/style.js. hairStyle: curly, puff, bun, bob or short
const V=my('person',{skin:'#C98F68',skinShade:'#B07A55',hair:'#3A2419',hairStyle:'curly',top:'#FFC24B',trim:'#F08A24',stripe:'#FFF4E6',earrings:null,number:'',badge:false});
const SKIN=V.skin,SKIN2=V.skinShade,HAIR=V.hair,ERED=V.earrings,JW=V.top,JB=V.trim,JR=V.stripe;
let P={g:VIOLET,ink:CREAM,acc:CORAL,accInk:INK},UID=0;
const scene=(pal,draw)=>{P={g:VIOLET,ink:CREAM,acc:CORAL,accInk:INK,...pal}; return svg(ground()+draw())};
function txt(x,y,s,{size=100,cls='ch',fill=null,anchor='start',op=1,rot=0}={}){
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill||P.ink}" text-anchor="${anchor}" opacity="${op}" ${rot?`transform="rotate(${rot} ${x} ${y})"`:''}>${esc(s)}</text>`;
}
// a row of words laid out after render; [word, highlight?, colour?]
function line(x,y,parts,{size=100,anchor='start',op=1,dy=0,cls='ch',maxW=920,sc=1}={}){
  return `<g data-line="${anchor}" data-x="${x}" data-maxw="${maxW}" opacity="${op}" transform="translate(${x} ${y+dy}) scale(${sc}) translate(${-x} ${-y})">`+
    parts.map(([s,hl,col])=>`<text x="0" y="${y}" class="${cls}" font-size="${size}" fill="${hl?P.accInk:(col||P.ink)}" ${hl?`data-hl="${P.acc}" data-hlr="1.2"`:''}>${esc(s)}</text>`).join('')+`</g>`;
}
const ground=(c)=>`<rect width="${W}" height="${H}" fill="${c||P.g}"/>`;
const kicker=(s,op=1)=>txt(80,200,s,{size:36,cls:'cm',op:op*0.8});
// headline rows, appear at t0 (+stagger), leave at t1
function head(t,t0,t1,rows,{size=108,y=330,lh=1.0,stag=0.12,anchor='start',x=80}={}){
  let o='';
  rows.forEach((r,i)=>{const u=ap(t,t0+i*stag,0.28), out=t1?ap(t,t1,0.18):0; if(u<=0||out>=1) return;
    o+=line(x,y+i*size*lh,r,{size,anchor,op:clamp(u*1.6)*(1-out),dy:(1-eb(u))*40-out*20});});
  return o;
}
// pop-scale wrapper
function pop(cx,cy,u,inner,{rot=0}={}){ if(u<=0) return ''; const s=eb(u);
  return `<g opacity="${clamp(u*3)}" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;}
const SK=(w=7,c=INK)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- token chip (Space Mono, width from char count) ----------
function chipW(label,size){return Math.max(label.length,1)*size*0.6+size*0.9;}
function chip(x,y,label,col,{size=56,op=1,rot=0,anchor='start',stroke=INK}={}){
  const w=chipW(label,size), h=size*1.55, x0=anchor==='middle'?x-w/2:x;
  return `<g opacity="${op}" transform="rotate(${rot} ${x0+w/2} ${y})"><rect x="${x0}" y="${y-h/2}" width="${w}" height="${h}" rx="${h*0.28}" fill="${col}" ${SK(6,stroke)}/>`+
    `<text x="${x0+w/2}" y="${y+size*0.36}" class="cm" font-size="${size}" fill="${INK}" text-anchor="middle">${esc(label)}</text></g>`;
}
// chat bubble with squiggle "text" lines
function bub(x,y,w,h,{fill=CREAM,side='l',op=1,lines=2,dash=false,stroke=INK}={}){
  const tx= side==='l'? `M${x+34} ${y+h-6} l-14 30 l46 -26` : `M${x+w-34} ${y+h-6} l14 30 l-46 -26`;
  let o=`<g opacity="${op}"><path d="${tx}" fill="${fill}" ${SK(6,stroke)}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(34,h/2)}" fill="${fill}" ${SK(6,stroke)} ${dash?'stroke-dasharray="18 14"':''}/>`+
    `<rect x="${x+20}" y="${y+h-24}" width="70" height="20" fill="${fill}"/>`;
  for(let i=0;i<lines;i++){const ly=y+h*(i+1)/(lines+1); const lw=(w-80)*(i===lines-1?0.6:0.95);
    o+=`<line x1="${x+40}" y1="${ly}" x2="${x+40+lw}" y2="${ly}" ${SK(10,stroke)} opacity="${dash?0.35:0.55}"/>`;}
  return o+'</g>';
}

// ---------- the presenter: looks come from S.person (skin, hair, hairStyle, top...) ----------
const POSES={
  idle:{L:[12,-8],R:[12,-8]},
  wave:{L:[12,-8],R:[150,-40]},
  heart:{L:[12,-8],R:[-28,-112]},
  one:{L:[12,-8],R:[48,128]},
  thumb:{L:[12,-8],R:[48,128]},
  shrug:{L:[58,88],R:[58,88]},
  pat:{L:[12,-8],R:[78,14]},
  point:{L:[12,-8],R:[110,-20]},
  pointL:{L:[110,-20],R:[12,-8]},
  cheer:{L:[150,-30],R:[150,-30]},
};
function person(cx,cy,s,{t=0,pose='idle',talk=null,shades=false,tilt=0,look=0,blinkOff=0}={}){
  const id=++UID; const P2=POSES[pose]||POSES.idle;
  const m = talk===null? Kit.mouth(t) : talk;
  const bob=Math.sin(t*2.6)*5, sway=Math.sin(t*1.7)*1.6+tilt;
  const bl=((t+blinkOff)%3.3); const blink= bl<0.12 ? 1-Math.abs(bl-0.06)/0.06 : 0;
  // arms
  const arm=(side,[a1,a2],wob=0)=>{
    const S=[side*150,215], r=Math.PI/180, A1=a1*r, A2=(a1+a2+wob)*r;
    const E=[S[0]+side*150*Math.sin(A1), S[1]+150*Math.cos(A1)];
    const Hh=[E[0]+side*132*Math.sin(A2), E[1]+132*Math.cos(A2)];
    return {S,E,H:Hh,A2};
  };
  const wob = pose==='wave'? Math.sin(t*11)*22 : 0;
  const aL=arm(-1,P2.L), aR=arm(1,P2.R,wob);
  const armDraw=(a,side)=>{
    let o=`<path d="M${a.S[0]} ${a.S[1]} L${a.E[0]} ${a.E[1]}" stroke="${INK}" stroke-width="86" stroke-linecap="round" fill="none"/>`+
      `<path d="M${a.E[0]} ${a.E[1]} L${a.H[0]} ${a.H[1]}" stroke="${INK}" stroke-width="66" stroke-linecap="round" fill="none"/>`+
      `<path d="M${a.E[0]} ${a.E[1]} L${a.H[0]} ${a.H[1]}" stroke="${SKIN}" stroke-width="52" stroke-linecap="round" fill="none"/>`+
      `<path d="M${a.S[0]} ${a.S[1]} L${a.E[0]} ${a.E[1]}" stroke="${JW}" stroke-width="72" stroke-linecap="round" fill="none"/>`;
    // sleeve stripes + 23
    const mx=lerp(a.S[0],a.E[0],0.78), my=lerp(a.S[1],a.E[1],0.78); const ang=Math.atan2(a.E[1]-a.S[1],a.E[0]-a.S[0])*180/Math.PI;
    o+=`<g transform="translate(${mx} ${my}) rotate(${ang-90})"><rect x="-37" y="-6" width="74" height="12" fill="${JB}"/><rect x="-37" y="9" width="74" height="7" fill="${JR}"/></g>`;
    const nx=lerp(a.S[0],a.E[0],0.42), ny=lerp(a.S[1],a.E[1],0.42);
    if(V.number) o+=`<text x="${nx}" y="${ny+14}" class="ch" font-size="40" fill="${JR}" stroke="${JB}" stroke-width="2.5" text-anchor="middle">${esc(V.number)}</text>`;
    o+=`<circle cx="${a.H[0]}" cy="${a.H[1]}" r="36" fill="${SKIN}" ${SK(7)}/>`;
    if((pose==='one'||pose==='thumb') && side===1){
      o+= pose==='one'? `<rect x="${a.H[0]-13}" y="${a.H[1]-88}" width="26" height="70" rx="13" fill="${SKIN}" ${SK(7)}/>`
                      : `<rect x="${a.H[0]-30}" y="${a.H[1]-82}" width="26" height="60" rx="13" fill="${SKIN}" ${SK(7)}/>`;
      o+=`<circle cx="${a.H[0]}" cy="${a.H[1]}" r="30" fill="${SKIN}"/>`;
    }
    return o;
  };
  let o=`<g transform="translate(${cx} ${cy+bob}) scale(${s})">`;
  // torso
  const torso=`M-172 620 L-166 270 Q-160 168 -66 156 L66 156 Q160 168 166 270 L172 620 Z`;
  o+=`<clipPath id="jc${id}"><path d="${torso}"/></clipPath>`;
  o+=`<path d="${torso}" fill="${JW}"/>`;
  o+=`<g clip-path="url(#jc${id})"><rect x="-200" y="140" width="400" height="100" fill="${JB}"/><rect x="-200" y="240" width="400" height="14" fill="${JR}"/>`+
     (V.badge?`<ellipse cx="0" cy="370" rx="98" ry="62" fill="${JB}"/><path d="M-60 372 q30 -26 60 0 t60 0" fill="none" stroke="${JW}" stroke-width="9" stroke-linecap="round"/>`:'')+
     `<rect x="-200" y="560" width="400" height="20" fill="${JB}"/></g>`;
  o+=`<path d="${torso}" fill="none" ${SK(7)}/>`;
  // neck + collar
  o+=`<path d="M-36 96 L-36 168 Q0 196 36 168 L36 96 Z" fill="${SKIN2}" ${SK(7)}/>`;
  o+=`<path d="M-56 158 L0 222 L56 158" fill="none" stroke="${JR}" stroke-width="16" stroke-linejoin="round"/><path d="M-56 158 L0 222 L56 158" fill="none" ${SK(5)}/>`;
  o+= armDraw(aL,-1) + armDraw(aR,1);
  // head group (tilts)
  o+=`<g transform="rotate(${sway} 0 60)">`;
  if(V.hairStyle==='puff'){
  // puff
  const pr=96, py=-196; let bumps='';
  for(let k=0;k<14;k++){const a=k/14*Math.PI*2; bumps+=`<circle cx="${Math.cos(a)*pr*0.92}" cy="${py+Math.sin(a)*pr*0.92}" r="26"/>`;}
  o+=`<g fill="${HAIR}" ${SK(7)}>${bumps}</g><circle cx="0" cy="${py}" r="${pr}" fill="${HAIR}"/>`;
  o+=`<g fill="${HAIR}">${bumps}</g>`;
  o+=`<ellipse cx="0" cy="-112" rx="44" ry="18" fill="${HAIR}" ${SK(6)}/>`;
  }
  if(V.hairStyle==='bob') o+=`<path d="M-128 96 Q-150 -140 0 -146 Q150 -140 128 96 Q100 118 78 92 L-78 92 Q-100 118 -128 96 Z" fill="${HAIR}" ${SK(7)}/>`;
  if(V.hairStyle==='bun') o+=`<circle cx="0" cy="-162" r="52" fill="${HAIR}" ${SK(7)}/>`;
  if(V.hairStyle==='curly'){ for(let k=0;k<11;k++){const a=Math.PI*(1.02+k/10*.96); o+=`<circle cx="${Math.cos(a)*112}" cy="${-24+Math.sin(a)*104}" r="38" fill="${HAIR}" ${SK(7)}/>`;} }
  // ears + earrings (swing)
  const sw=Math.sin(t*3.1)*8;
  for(const sd of [-1,1]){
    o+=`<circle cx="${sd*104}" cy="14" r="22" fill="${SKIN}" ${SK(6)}/>`;
    if(V.earrings) o+=`<g transform="rotate(${sw*sd} ${sd*108} 34)"><line x1="${sd*108}" y1="34" x2="${sd*108}" y2="52" ${SK(5)}/>`+
       `<circle cx="${sd*108}" cy="78" r="28" fill="${ERED}" ${SK(6)}/><circle cx="${sd*108}" cy="78" r="10" fill="${INK}" opacity="0.25"/></g>`;
  }
  // face
  o+=`<ellipse cx="0" cy="0" rx="106" ry="118" fill="${SKIN}" ${SK(7)}/>`;
  o+=`<path d="M-106 -6 Q-112 -122 0 -124 Q112 -122 106 -6 Q96 -70 40 -84 Q0 -92 -40 -84 Q-96 -70 -106 -6 Z" fill="${HAIR}" ${SK(6)}/>`;
  o+=`<circle cx="-62" cy="40" r="20" fill="#E0656F" opacity="0.45"/><circle cx="62" cy="40" r="20" fill="#E0656F" opacity="0.45"/>`;
  const ex=look*8;
  if(shades){
    o+=`<rect x="-82" y="-30" width="70" height="46" rx="16" fill="${INK}"/><rect x="12" y="-30" width="70" height="46" rx="16" fill="${INK}"/>`+
       `<line x1="-14" y1="-14" x2="14" y2="-14" ${SK(7)}/><line x1="-82" y1="-20" x2="-104" y2="-12" ${SK(7)}/><line x1="82" y1="-20" x2="104" y2="-12" ${SK(7)}/>`+
       `<rect x="-70" y="-22" width="18" height="10" rx="4" fill="${CREAM}" opacity="0.7"/><rect x="24" y="-22" width="18" height="10" rx="4" fill="${CREAM}" opacity="0.7"/>`;
  } else {
    const ry=17*(1-blink*0.9);
    o+=`<path d="M-62 -40 Q-42 -54 -20 -42" fill="none" ${SK(7,HAIR)}/><path d="M62 -40 Q42 -54 20 -42" fill="none" ${SK(7,HAIR)}/>`;
    o+=`<ellipse cx="${-40+ex}" cy="-6" rx="13" ry="${ry}" fill="${INK}"/><ellipse cx="${40+ex}" cy="-6" rx="13" ry="${ry}" fill="${INK}"/>`;
    if(blink<0.5) o+=`<circle cx="${-35+ex}" cy="-12" r="4.5" fill="#fff"/><circle cx="${45+ex}" cy="-12" r="4.5" fill="#fff"/>`;
  }
  o+=`<path d="M-8 22 Q0 32 8 22" fill="none" ${SK(5,SKIN2)}/>`;
  // mouth: smile when quiet, open D-shape with the voice
  const op=Math.min(1,m)*34;
  if(op<3) o+=`<path d="M-36 52 Q0 84 36 52" fill="none" ${SK(7)}/>`;
  else o+=`<path d="M-38 50 Q0 60 38 50 Q32 ${52+op} 0 ${56+op} Q-32 ${52+op} -38 50 Z" fill="#3A0F14" ${SK(6)}/>`+
          `<path d="M-30 53 Q0 61 30 53 L28 ${53+Math.min(10,op*0.35)} Q0 ${60+Math.min(10,op*0.35)} -28 ${53+Math.min(10,op*0.35)} Z" fill="#fff"/>`+
          (op>16?`<ellipse cx="0" cy="${50+op*0.9}" rx="16" ry="${op*0.18}" fill="#E0656F"/>`:'');
  o+='</g>';
  // a hand over the chest for "heart" draws on top
  return o+'</g>';
}

// ---------- small props ----------
function robot(cx,cy,s,{t=0,sweat=0,eyes='o'}={}){
  let o=`<g transform="translate(${cx} ${cy}) scale(${s})">`;
  o+=`<line x1="0" y1="-120" x2="0" y2="-160" ${SK(7)}/><circle cx="0" cy="-168" r="16" fill="${CORAL}" ${SK(6)}/>`;
  o+=`<rect x="-120" y="-120" width="240" height="200" rx="56" fill="${LILAC}" ${SK(7)}/>`;
  o+=`<rect x="-86" y="-80" width="172" height="110" rx="34" fill="${INK}"/>`;
  const bl=((t+1.3)%2.9)<0.12?0.2:1;
  if(eyes==='o') o+=`<ellipse cx="-38" cy="-26" rx="14" ry="${18*bl}" fill="${MINT}"/><ellipse cx="38" cy="-26" rx="14" ry="${18*bl}" fill="${MINT}"/>`;
  else o+=`<path d="M-54 -26 l14 -10 l14 10" fill="none" ${SK(7,MINT)}/><path d="M26 -26 l14 -10 l14 10" fill="none" ${SK(7,MINT)}/>`;
  o+=`<path d="M-24 8 Q0 18 24 8" fill="none" ${SK(6,MINT)}/>`;
  o+=`<rect x="-150" y="-50" width="30" height="70" rx="14" fill="${LILAC}" ${SK(6)}/><rect x="120" y="-50" width="30" height="70" rx="14" fill="${LILAC}" ${SK(6)}/>`;
  if(sweat>0) o+=`<path d="M128 ${-110+sweat*20} q14 22 0 34 q-14 -12 0 -34 Z" fill="${SKY}" ${SK(5)} opacity="${clamp(sweat*3)}"/>`;
  return o+'</g>';
}
function heartShape(cx,cy,s,fill=CORAL){return `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0 30 C-60 -10 -40 -60 0 -30 C40 -60 60 -10 0 30 Z" fill="${fill}" ${SK(6/s)}/>`;}
function qmark(cx,cy,s,op=1,col=CORAL){return `<g opacity="${op}" transform="translate(${cx} ${cy}) scale(${s})"><circle r="44" fill="${col}" ${SK(6)}/><text y="22" class="ch" font-size="66" fill="${INK}" text-anchor="middle">?</text></g>`;}
function windowFrame(x,y,w,h,{fill=CREAM,frame=CREAM,glass=null,mull=true,sw=14}={}){
  let o=`<rect x="${x-sw}" y="${y-sw}" width="${w+2*sw}" height="${h+2*sw}" rx="26" fill="${frame}" ${SK(6)}/>`;
  o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${glass||P.g}" ${SK(6)}/>`;
  return o;
}
function mullions(x,y,w,h,col=CREAM){
  return `<line x1="${x+w/2}" y1="${y}" x2="${x+w/2}" y2="${y+h}" stroke="${col}" stroke-width="16"/><line x1="${x}" y1="${y+h/2}" x2="${x+w}" y2="${y+h/2}" stroke="${col}" stroke-width="16"/>`+
         `<rect x="${x-14}" y="${y+h+14}" width="${w+28}" height="26" rx="10" fill="${col}" ${SK(6)}/>`;
}
function icon(kind,cx,cy,s=1){
  let o=`<g transform="translate(${cx} ${cy}) scale(${s})">`;
  if(kind==='book') o+=`<rect x="-46" y="-56" width="92" height="112" rx="10" fill="${CORAL}" ${SK(6)}/><rect x="-46" y="-56" width="20" height="112" fill="${INK}" opacity="0.25"/><line x1="-10" y1="-24" x2="30" y2="-24" ${SK(6)}/>`;
  if(kind==='abc') o+=`<rect x="-56" y="-46" width="112" height="92" rx="18" fill="${SKY}" ${SK(6)}/><text y="18" class="ch" font-size="52" fill="${INK}" text-anchor="middle">ABC</text>`;
  if(kind==='cake') o+=`<rect x="-52" y="-10" width="104" height="60" rx="10" fill="${PINK}" ${SK(6)}/><path d="M-52 10 q13 12 26 0 t26 0 t26 0 t26 0" fill="none" ${SK(6)}/><line x1="0" y1="-12" x2="0" y2="-42" ${SK(6)}/><path d="M0 -62 q10 12 0 20 q-10 -8 0 -20 Z" fill="${TANG}" ${SK(4)}/>`;
  if(kind==='house') o+=`<path d="M-56 0 L0 -50 L56 0" fill="${MINT}" ${SK(6)}/><rect x="-44" y="0" width="88" height="56" fill="${MINT}" ${SK(6)}/><rect x="-12" y="18" width="24" height="38" fill="${INK}"/>`;
  if(kind==='note') o+=`<path d="M-20 34 L-20 -40 L34 -52 L34 22" fill="none" ${SK(9)}/><ellipse cx="-32" cy="36" rx="18" ry="14" fill="${LILAC}" ${SK(6)}/><ellipse cx="22" cy="24" rx="18" ry="14" fill="${LILAC}" ${SK(6)}/>`;
  if(kind==='star') o+=`<path d="M0 -54 L15 -18 L54 -16 L24 8 L34 46 L0 24 L-34 46 L-24 8 L-54 -16 L-15 -18 Z" fill="${TANG}" ${SK(6)}/>`;
  if(kind==='coin') o+=`<circle r="40" fill="${MINT}" ${SK(6)}/><circle r="26" fill="none" ${SK(5)} opacity="0.5"/><text y="16" class="ch" font-size="44" fill="${INK}" text-anchor="middle">$</text>`;
  if(kind==='bill') o+=`<rect x="-62" y="-34" width="124" height="68" rx="10" fill="${MINT}" ${SK(6)}/><circle r="20" fill="none" ${SK(5)}/><text y="12" class="ch" font-size="32" fill="${INK}" text-anchor="middle">$</text>`;
  return o+'</g>';
}
function stamp(cx,cy,word,u,{col=CORAL,size=96,rot=-8}={}){
  if(u<=0) return ''; const s=lerp(1.8,1,eo(u));
  const w=word.length*size*0.6+size*0.8, h=size*1.35;
  return `<g opacity="${clamp(u*3)}" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="18" fill="${col}" ${SK(7)}/>`+
    `<text y="${size*0.34}" class="ch" font-size="${size}" fill="${INK}" text-anchor="middle">${esc(word)}</text></g>`;
}

// ---------- new props ----------
const LEAF='#2E9E5B', TOM='#F0452F';
function tomato(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="56" ry="48" fill="${TOM}" ${SK(6)}/><path d="M0 -36 l-28 -10 l16 18 l-10 16 l22 -12 l22 12 l-10 -16 l16 -18 Z" fill="${LEAF}" ${SK(5)}/><path d="M0 -36 l4 -20" ${SK(8)}/><path d="M-36 4 q2 -18 14 -22" fill="none" ${SK(6,CREAM)} opacity="0.8"/></g>`;}
function pepper(x,y,s=1,col='#D9303A'){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 -26 Q-40 -44 -10 -42 Q34 -40 36 0 Q36 44 -22 60 Q8 28 -10 6 Q-28 -8 -34 -26 Z" fill="${col}" ${SK(6)}/><path d="M-14 -42 q-4 -20 -22 -26" fill="none" ${SK(11,INK)}/><path d="M-14 -42 q-4 -20 -22 -26" fill="none" ${SK(5,LEAF)}/><path d="M14 -20 q10 14 4 30" fill="none" ${SK(6,CREAM)} opacity="0.8"/></g>`;}
function rice(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 -46 Q-56 0 -48 52 L48 52 Q56 0 44 -46 Z" fill="${CREAM}" ${SK(6)}/><path d="M-44 -46 l-10 -20 l108 0 l-10 20 Z" fill="${SKY}" ${SK(6)}/><text y="18" class="ch" font-size="34" fill="${INK}" text-anchor="middle">rice</text></g>`;}
// a plain banknote (no currency on it)
function cash(x,y,s=1,col=MINT,rot=0){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-90" y="-46" width="180" height="92" rx="14" fill="${col}" ${SK(6/s>9?9:6)}/><circle r="26" fill="${CREAM}" ${SK(5)}/><circle cx="-62" r="7" fill="${INK}"/><circle cx="62" r="7" fill="${INK}"/></g>`;}
function coinStack(x,base,n,col){let o='';for(let k=0;k<n;k++)o+=`<rect x="${x-90+(k%3-1)*5}" y="${base-(k+1)*32}" width="180" height="32" rx="14" fill="${col}" ${SK(5)}/><line x1="${x-40}" y1="${base-(k+1)*32+16}" x2="${x+40}" y2="${base-(k+1)*32+16}" ${SK(4)} opacity="0.35"/>`;return o;}
function nylon(x,y,s=1,sw=0){return `<g transform="translate(${x} ${y}) rotate(${sw}) scale(${s})"><path d="M-62 -40 L-62 -112 Q-40 -126 -26 -112 L-26 -50 L26 -50 L26 -112 Q40 -126 62 -112 L62 -40 Q82 40 66 92 Q0 110 -66 92 Q-82 40 -62 -40 Z" fill="${CREAM}" ${SK(7)}/>${tomato(-16,44,0.55)}${pepper(34,46,0.5)}<path d="M-46 -20 L-48 60" ${SK(5)} opacity="0.3"/></g>`;}
function calc(x,y,s,t,screen,{press=true}={}){
  const K=['7','8','9','+','4','5','6','-','1','2','3','×','0','.','%','='];
  let o=`<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="0" width="460" height="690" rx="50" fill="${LILAC}" ${SK(8)}/><rect x="36" y="40" width="388" height="130" rx="22" fill="${INK}"/><text x="400" y="132" class="cm" font-size="76" fill="${MINT}" text-anchor="end">${esc(screen)}</text>`;
  const act=press?Math.floor(t*9)*7%16:-1;
  K.forEach((k,i)=>{const cx=36+(i%4)*100, cy=206+Math.floor(i/4)*114, on=i===act; const col=k==='='?CORAL:(i%4===3?PINK:CREAM);
    o+=`<g transform="translate(0 ${on?7:0})"><rect x="${cx}" y="${cy}" width="88" height="96" rx="22" fill="${on?SKY:col}" ${SK(6)}/><text x="${cx+44}" y="${cy+66}" class="ch" font-size="52" fill="${INK}" text-anchor="middle">${k}</text></g>`;});
  return o+'</g>';}
function calDay(x,y,top,big,{col=CORAL,s=1,size=110}={}){return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-120" y="-120" width="240" height="240" rx="28" fill="${CREAM}" ${SK(7)}/><path d="M-120 -56 L-120 -92 Q-120 -120 -92 -120 L92 -120 Q120 -120 120 -92 L120 -56 Z" fill="${col}" ${SK(7)}/><text y="-74" class="cm" font-size="32" fill="${INK}" text-anchor="middle">${top}</text><text y="74" class="ch" font-size="${size}" fill="${INK}" text-anchor="middle">${big}</text></g>`;}
function die(x,y,s,rot,n,col){const D={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]}[n];
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-110" y="-110" width="220" height="220" rx="50" fill="${col}" ${SK(8)}/>${D.map(([a,b])=>`<circle cx="${a*56}" cy="${b*56}" r="20" fill="${INK}"/>`).join('')}</g>`;}
const rise=(t,t0,inner,d=0.4,amt=500)=>{const u=ap(t,t0,d);return u<=0?'':`<g transform="translate(0 ${(1-eb(u))*amt})">${inner}</g>`;};
const poly=(pts,c=INK,w=8)=>`<path d="${pts}" fill="none" ${SK(w,c)}/>`;


return {scene,txt,line,ground,kicker,head,pop,chip,chipW,bub,person,robot,heartShape,qmark,windowFrame,mullions,icon,stamp,calc,calDay,die,cash,coinStack,rise,poly,SK,CHIPS,INK,CREAM,VIOLET,CORAL,TEAL,SKY,PINK,NAVY,MINT,TANG,LILAC}; })();
