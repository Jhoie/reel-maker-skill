// Cartoon explainer: one bold colour per scene, a presenter, props that react. open:[x,y] = the scene grows in as a circle.
const {ap,eb,lerp,clamp}=Kit, C=Cartoon;
const talk=(t,a,b)=>t>a&&t<b?Math.abs(Math.sin(t*13))*.9*(.6+.4*Math.sin(t*5)):0;   // pretend talking; with a voiceover leave talk out and mouth.js drives it
function hello(t){ return C.kicker('A tiny lesson',ap(t,.1))+C.head(t,.1,null,[[['Ever wondered']],[['what a',0],['token',1],['is?',0]]],{size:124})
  +C.rise(t,.2,C.person(540,1330,1.2,{t,pose:'wave',talk:talk(t,.4,3.2)}),.45,800); }
function tokens(t){ const L=[['I',C.PINK],['love',C.SKY],['my',C.MINT],['jol',C.TANG],['lof',C.LILAC]]; let x=0,o=C.head(t,3.7,null,[[['AI cuts your']],[['words into',0],['pieces',1]]],{size:112});
  const ws=L.map(l=>C.chipW(l[0],72)), tot=ws.reduce((a,b)=>a+b,0)+24*4; x=540-tot/2;
  L.forEach(([w,c],i)=>{const u=ap(t,4.3+i*.2,.3); o+=C.pop(x+ws[i]/2,800,u,C.chip(x,800+Math.sin(t*3+i)*8,w,c,{size:72})); x+=ws[i]+24;});
  o+=C.rise(t,3.9,C.robot(790,1390,1.45,{t,eyes:t>5.8?'^':'o'}))+C.rise(t,3.9,C.person(300,1370,1.05,{t,pose:t>5.4?'point':'idle',talk:talk(t,4,7),look:1}));
  return o; }
function windowFull(t){ const x=190,y=640,w=700,h=640,n=Math.floor(clamp((t-8.1)/2.3)*42); let o=C.head(t,7.8,null,[[["There's a",0],['limit',1]],[['to how many fit']]],{size:112})+C.windowFrame(x,y,w,h,{glass:'#2B3390'});
  for(let i=0;i<n;i++){const r=Math.floor(i/6),c=i%6,u=clamp(((t-8.1)/2.3*42-i)/3); o+=`<rect x="${x+22+c*111}" y="${lerp(y-60,y+h-92-r*88,eb(u))}" width="98" height="72" rx="16" fill="${C.CHIPS[(i*5+r)%6]}" ${C.SK(6)}/>`;}
  o+=C.mullions(x,y,w,h); if(t>10.4) o+=C.stamp(540,900,'FULL!',ap(t,10.4,.18),{size:150});
  return o+C.rise(t,7.9,C.person(540,1560,.95,{t,pose:t>10.4?'shrug':'idle',talk:talk(t,8,11.4)})); }
Reel.scenes=[
  {at:0,   draw:t=>C.scene({g:C.VIOLET},()=>hello(t))},
  {at:3.6, open:[540,1400], draw:t=>C.scene({g:C.TEAL,acc:C.PINK},()=>tokens(t))},
  {at:7.6, open:[790,1390], draw:t=>C.scene({g:C.NAVY},()=>windowFull(t))},
];
