// Board explainer: headline on top, one picture underneath that builds up piece by piece.
const {ap,eb}=Kit, B=Board;
function letters(t){ const on=t<4.0?-1:t<5.2?0:t<6.4?1:2, rows=[['G','Generative','it makes things',.9],['P','Pre-trained','it learned first',1.3],['T','Transformer','how it is built',1.7]];
  let o=B.kicker('Fun fact',ap(t,.05))+B.headline(t,[[.1,'What does|*GPT* stand for?'],[3.6,'Three words,|*one* idea']]);
  rows.forEach(([l,w,s,a],i)=>{ const y=620+i*330, lit=on===i;
    o+=B.drop(t,a,210,y+125,`<rect x="85" y="${y}" width="250" height="250" rx="34" fill="${lit?B.YEL:B.INK}" ${lit?B.SK():''}/>`+B.txt(210,y+182,l,{size:170,anchor:'middle',fill:lit?B.INK:B.G}));
    const u=ap(t,4+i*1.2,.3); if(u>0) o+=B.txt(390,y+115,w,{size:84,op:u})+B.txt(392,y+182,s,{size:38,cls:'bm',fill:B.MUTE,op:u}); });
  return o; }
function learn(t){ let o=B.kicker('How it learns',ap(t,7.9))+B.headline(t,[[7.9,'It reads a lot,|then *guesses*|the next word']]);
  o+=B.drop(t,8.4,240,1010,B.icon('doc',240,1010,2.2))+B.connect(t,8.8,370,1010,480,1010,{arrow:true})+B.drop(t,9,720,1010,B.tile(520,890,400,240,'MODEL',{dark:true,size:80}));
  o+=B.drop(t,9.5,540,1340,B.box(80,1250,920,170)+B.line(130,1358,[['The',0],['sun',0],['is',0]],{size:80})+`<rect x="600" y="1284" width="350" height="104" rx="18" fill="none" ${B.SK(5)} stroke-dasharray="16 13"/>`);
  if(t>10.5) o+=B.drop(t,10.5,775,1336,`<rect x="600" y="1284" width="350" height="104" rx="18" fill="${B.YEL}" ${B.SK(5)}/>`+B.txt(775,1360,'bright',{size:76,anchor:'middle'}));
  [['bright',250],['cold',540],['pizza',820]].forEach(([w,x],i)=>{o+=B.drop(t,9.8+i*.15,x,1560,B.tag(x,1560,w,{on:t>10.4&&i===0}))});
  return o; }
Reel.scenes=[ {at:0, draw:t=>B.scene(()=>letters(t))}, {at:7.8, draw:t=>B.scene(()=>learn(t))} ];
