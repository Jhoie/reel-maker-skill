/* Phone: a realistic phone on a table. A finger types the prompt in time with the voice, it is sent, the picture appears and fills the screen.
   Quick use: Phone.prompt(t,{...}) below does the whole effect. The parts (phone, keyboard, finger, input, typed) are there for custom screens. */
const Phone=(()=>{ const {ap,eo,eio,eb,lerp,clamp,keys,esc,my}=Kit;
const S=my('phone',{accent:'#FFD23F',ground:'#ECE6DA',ink:'#17171B',app:'New chat',placeholder:'Ask anything',skin:'medium'});
const Y=S.accent,G=S.ground,INK=S.ink;
const SKINS={deep:['#3F2216','#5E3724','#6E432D','#4F2C1B','#2C160D'],brown:['#6E3F26','#96603D','#A9704A','#83502F','#4C2816'],medium:['#9A6643','#C48D66','#D29D76','#B37C56','#7E4F33'],light:['#C99377','#EBBFA4','#F3CDB5','#DDA88B','#A8745A']};
const F=Array.isArray(S.skin)?S.skin:SKINS[S.skin]||SKINS.medium;
const PW=800,PH=1660,KW=756;
const ROWS=['qwertyuiop','asdfghjkl','zxcvbnm'],KY=1096; // keyboard top inside the screen
function keyPos(c){ c=c.toLowerCase(); for(let r=0;r<3;r++){const i=ROWS[r].indexOf(c); if(i>=0){const n=ROWS[r].length,st=74,x0=(KW-n*st)/2; return [x0+i*st+st/2,KY+24+r*106+46]}} if(c===' ')return[378,KY+24+3*106+46]; return [676,KY+24+3*106+46]; }
function keyboard(ch,press,up){ let s=`<div class="a" style="left:0;top:${KY+(1-up)*560}px;width:${KW}px;height:560px;background:#D5D3CE;border-top:1px solid #c4c1ba">`;
  const K=(x,y,w,l,o='')=>`<div class="a ui" style="left:${x-w/2}px;top:${y-KY-46}px;width:${w}px;height:90px;border-radius:13px;background:#fff;box-shadow:0 2px 0 #9b988f;text-align:center;line-height:88px;font-size:40px;color:#17171B;${o}">${l}</div>`;
  for(const r of ROWS)for(const c of r){const [x,y]=keyPos(c); s+=K(x,y,64,c,ch===c&&press>.05?`background:${Y};`:'');}
  s+=K(46,KY+24+212+46,80,'⇧','background:#BDBAB3;font-size:34px;')+K(710,KY+24+212+46,80,'⌫','background:#BDBAB3;font-size:30px;');
  s+=K(96,KY+24+318+46,176,'123','background:#BDBAB3;font-size:30px;')+K(378,KY+24+318+46,370,'space',`font-size:28px;${ch===' '&&press>.05?`background:${Y};`:''}`)+K(662,KY+24+318+46,176,'return','background:#BDBAB3;font-size:28px;');
  if(ch&&/[a-z]/.test(ch)&&press>.05){const [x,y]=keyPos(ch); s+=`<div class="a ui" style="left:${x-46}px;top:${y-KY-172}px;width:92px;height:124px;border-radius:20px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.28);text-align:center;font-size:62px;line-height:116px">${ch}</div>`;}
  return s+'</div>'; }
function finger(x,y,press,op=1){ // tip at x,y in frame px; soft light from the upper left, skin tone from S.skin
  return `<svg class="a" style="left:${x-150}px;top:${y-40-press*-8}px;opacity:${op};overflow:visible;transform-origin:150px 40px;transform:rotate(-27deg) scale(${1.12-press*.03});filter:drop-shadow(${18+14*(1-press)}px ${22+20*(1-press)}px ${14+12*(1-press)}px rgba(40,22,10,.38))" width="320" height="1100" viewBox="0 0 320 1100">
  <defs><linearGradient id="fs" x1="0" x2="1"><stop offset="0" stop-color="${F[0]}"/><stop offset=".16" stop-color="${F[1]}"/><stop offset=".42" stop-color="${F[2]}"/><stop offset=".72" stop-color="${F[3]}"/><stop offset="1" stop-color="${F[4]}"/></linearGradient>
  <linearGradient id="ft" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C08a62" stop-opacity=".55"/><stop offset=".12" stop-color="#C08a62" stop-opacity="0"/></linearGradient>
  <linearGradient id="nl" x1="0" x2="1"><stop offset="0" stop-color="#C98F7B"/><stop offset=".4" stop-color="#F0C4B4"/><stop offset="1" stop-color="#C08573"/></linearGradient><filter id="sb"><feGaussianBlur stdDeviation="3"/></filter><filter id="sc"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <path d="M150 0C196 0 218 34 221 84C224 150 219 190 224 260C230 330 242 380 248 470C256 640 275 860 300 1100L20 1100C36 860 46 640 54 470C58 380 70 330 76 260C81 190 76 150 79 84C82 34 104 0 150 0Z" fill="url(#fs)"/>
  <path d="M150 0C196 0 218 34 221 84C224 150 219 190 224 260L76 260C81 190 76 150 79 84C82 34 104 0 150 0Z" fill="url(#ft)"/>
  <ellipse cx="128" cy="380" rx="26" ry="150" fill="#D29A70" opacity=".28" filter="url(#sc)"/>
  <g fill="none" stroke="#5A2F1B" stroke-width="4" stroke-linecap="round" opacity=".5" filter="url(#sb)"><path d="M100 214Q150 204 200 214"/><path d="M96 230Q150 222 204 230"/><path d="M80 480Q150 462 222 480"/><path d="M76 502Q150 488 228 502"/><path d="M80 524Q150 512 226 524"/></g>
  <path d="M150 -14C182 -14 194 12 194 50L192 108C190 134 172 144 150 144C128 144 110 134 108 108L106 50C106 12 118 -14 150 -14Z" fill="url(#nl)" stroke="#7d4a35" stroke-width="2.5"/>
  <path d="M124 10C120 40 121 76 126 104" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".6" fill="none" filter="url(#sb)"/></svg>`; }

function set(s,blur=0,dark=0){ const k=1+(s-.72)*.45;
  return `<div class="f" style="background:linear-gradient(115deg,#EFE6D6,#DCCDB5 60%,#CDBB9F);overflow:hidden"><div class="f" style="transform-origin:50% 70%;transform:scale(${k});filter:blur(${blur}px)">
  <div class="f" style="filter:blur(20px)">${[0,1,2,3].map(i=>`<div class="a" style="left:${-60+(i%2)*250}px;top:${330+Math.floor(i/2)*350}px;width:215px;height:315px;background:#FFF6E0;opacity:.85;transform:skewY(-13deg)"></div>`).join('')}</div>
  <div class="a" style="left:-200px;top:1660px;width:1480px;height:600px;background:linear-gradient(#C99F6E,#A97848 22%,#7E5330 60%,#5f3c22)"></div>
  <div class="a" style="left:-200px;top:1660px;width:1480px;height:4px;background:#E9C99C"></div>
  ${[40,95,160,240].map((y,i)=>`<div class="a" style="left:-200px;top:${1660+y}px;width:1480px;height:${3+i}px;background:#6b4426;opacity:.18;filter:blur(2px)"></div>`).join('')}
  <div class="a" style="left:860px;top:1330px;width:250px;height:390px;filter:blur(8px)"><div class="a" style="left:20px;top:0;width:200px;height:210px;border-radius:50%;background:#8FA37A"></div><div class="a" style="left:45px;top:190px;width:160px;height:180px;border-radius:14px 14px 50px 50px;background:#F6EEE0"></div></div>
  </div></div>`; }

function phone(cam,body,t){ const [cx,cy,s,ry=0,rx=0,rz=0]=cam; const d3=Math.abs(ry)+Math.abs(rx)>.05;
  const edge=ry*1.5;
  return `<div class="a" style="left:${cx-PW*s/2-30}px;top:${cy+PH*s/2-26}px;width:${PW*s+80}px;height:60px;border-radius:50%;background:rgba(50,28,12,.55);filter:blur(22px)"></div>
  <div class="a" style="left:0;top:0;width:${PW}px;height:${PH}px;transform-origin:50% 50%;transform:translate(${cx-PW/2}px,${cy-PH/2}px) ${d3?'perspective(2600px)':''} scale(${s}) ${d3?`rotateY(${ry}deg) rotateX(${rx}deg)`:''} rotate(${rz}deg)">
  ${d3?`<div class="f" style="border-radius:126px;background:#6b3d20;transform:translateX(${-edge}px)"></div>`:''}
  <div class="a" style="left:-7px;top:330px;width:10px;height:110px;border-radius:5px;background:#8a5430"></div><div class="a" style="left:-7px;top:470px;width:10px;height:110px;border-radius:5px;background:#8a5430"></div><div class="a" style="right:-7px;top:420px;width:10px;height:170px;border-radius:5px;background:#8a5430"></div>
  <div class="f" style="border-radius:126px;background:linear-gradient(105deg,#E9B78B,#B5713F 14%,#8C5330 50%,#C98A58 86%,#F0C6A0);box-shadow:inset 0 0 6px rgba(0,0,0,.5)"></div>
  <div class="a" style="left:8px;top:8px;right:8px;bottom:8px;border-radius:118px;background:#0b0b0d"></div>
  <div class="a" style="left:22px;top:22px;width:${KW}px;height:1616px;border-radius:104px;overflow:hidden;background:#FBF9F5">${body}
   <div class="a ui" style="left:62px;top:34px;font-size:33px;font-weight:650">9:41</div>
   <div class="a" style="left:268px;top:24px;width:220px;height:62px;border-radius:31px;background:#000"></div>
   <svg class="a" style="left:588px;top:38px" width="120" height="30"><g fill="#17171B"><rect x="0" y="16" width="6" height="10" rx="2"/><rect x="10" y="11" width="6" height="15" rx="2"/><rect x="20" y="5" width="6" height="21" rx="2"/><rect x="62" y="4" width="46" height="22" rx="7"/><rect x="110" y="11" width="4" height="8" rx="2"/></g><path d="M36 13q9-9 18 0M40 18q5-5 10 0" stroke="#17171B" stroke-width="4" fill="none" stroke-linecap="round"/></svg>
   <div class="f" style="background:linear-gradient(118deg,rgba(255,255,255,.16),transparent 32%);pointer-events:none"></div></div></div>`; }

const chatHead=(name=S.app)=>`<div class="a ui" style="left:0;top:112px;width:${KW}px;text-align:center;font-size:33px;font-weight:650">${esc(name)}</div><div class="a" style="left:44px;top:120px;width:36px"><div style="height:4px;background:#17171B;border-radius:2px"></div><div style="height:4px;width:24px;margin-top:9px;background:#17171B;border-radius:2px"></div></div><div class="a" style="left:0;top:176px;width:${KW}px;height:2px;background:#ECE7DC"></div>`;

function input(html,caret,t,up,send=0,ready=0){ const c=caret?`<span style="display:inline-block;width:3px;height:36px;vertical-align:-7px;background:${INK};opacity:${Math.sin(t*9)>-.4?1:0}"></span>`:'';
  return `<div class="a" style="left:18px;bottom:${lerp(60,1616-KY+14,up)}px;width:720px;background:#fff;border-radius:38px;box-shadow:0 0 0 2px #E2DCCF,0 8px 26px rgba(70,45,20,.10);padding:24px 28px 18px"><div class="ui" style="font-size:31.5px;line-height:44px;min-height:44px">${html||`<span style="color:#A39D92">${esc(S.placeholder)}</span>`}${c}</div><div style="height:62px;position:relative;margin-top:8px"><div class="a ui" style="left:0;top:4px;font-size:46px;line-height:50px;font-weight:300;color:#555">+</div><div class="a" style="right:0;top:0;width:60px;height:60px;border-radius:50%;background:${ready?INK:'#CFC9BD'};transform:scale(${1-.16*send})"><svg width="60" height="60"><path d="M30 43V18M19 28L30 17L41 28" stroke="${ready?Y:'#fff'}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></div>`; }

function typed(tok,t,end){ let html='',ch='',press=0,seq=[]; tok.forEach((k,i)=>{const a=k[1],b=Math.min(tok[i+1]?tok[i+1][1]:end,a+Math.max(.16,k[0].length*.085)); const full=k[0]+' '; const st=(b-a)/full.length; [...full].forEach((c,j)=>seq.push([a+j*st,c,k[2]||0,st]));});
  let n=0; while(n<seq.length&&seq[n][0]<=t)n++;
  let open=0; for(let i=0;i<n;i++){const m=seq[i][2]; if(m!==open){ if(open)html+='</span>'; if(m){html+=`<span style="background:linear-gradient(transparent 8%,${Y} 8%,${Y} 92%,transparent 92%);border-radius:6px">`;} open=m;} html+=seq[i][1];} if(open)html+='</span>';
  if(n){const q=seq[n-1]; if(t-q[0]<.12){ch=q[1].toLowerCase();press=1-(t-q[0])/.14;}}
  return {html,ch,press,seq,n}; }

function fpos(seq,t){ const S=.21,k=Math.floor(t/S),cc=q=>{let c=null;for(const s of seq){if(s[0]<=q*S+.02)c=s[1];else break;} return c&&/[a-z ]/i.test(c)?c.toLowerCase():(c?'l':'g')},at=q=>keyPos(cc(q)); at.c=q=>seq[0][0]<=q*S+.02?cc(q):''; const a=at(k),b=at(k+1),u=eio((t/S-k)/.62); return [lerp(a[0],b[0],u),lerp(a[1],b[1],u),u>=1?1:.15+.85*Math.abs(2*u-1),(u>=1?at.c(k+1):(t/S-k<.12?at.c(k):''))]; }

const scr=(cam,x,y)=>[cam[0]+(x+22-PW/2)*cam[2],cam[1]+(y+22-PH/2)*cam[2]];

const band=(u,h=760)=>u<=0?'':`<div class="a" style="left:0;top:0;width:1080px;height:${h}px;background:linear-gradient(${G} ${88}%,rgba(236,230,218,0));opacity:${u}"></div>`;

const TYPE=[540,928,1.28],WIDE=[540,1130,.72];
/* The whole effect. o = {start, text:[[word,time,mark],...], send, image, heading:[[time,'line'],...], end}
   word times come from the voice (Phone.timed) or are spread evenly (Phone.even). mark=1 puts the highlighter behind the word. */
function timed(prompt,from,to,marks=[]){ const P=prompt.split(' '),W=Kit.said(from,to); if(W.length!==P.length) throw new Error(`prompt has ${P.length} words but ${W.length} were said between ${from}s and ${to}s: ${W.map(w=>w[2]).join(' ')}`); return P.map((w,i)=>[w,W[i][0],marks.some(m=>i>=m[0]&&i<=m[1])?1:0]); }
function even(prompt,from,to,marks=[]){ const P=prompt.split(' '),n=P.join(' ').length; let c=0; return P.map((w,i)=>{const a=from+(to-from)*c/n; c+=w.length+1; return [w,a,marks.some(m=>i>=m[0]&&i<=m[1])?1:0]}); }
function prompt(t,o){ const T0=o.start,A=o.text[0][1],SEND=o.send,last=o.text[o.text.length-1][1],tEnd=Math.min(SEND-.35,last+.5);
  const cam=keys(t,[[T0,[540,1150,.72,14,3]],[Math.max(T0+.3,A-.75),[540,1130,.78,0,0]],[A-.05,[...TYPE,0,0]],[SEND+.1,[...TYPE,0,0]],[SEND+.65,[540,1010,1,0,0]],[SEND+3,[540,1000,1.03,0,0]]]);
  const up=eio(ap(t,A-.85,.5))*(1-eio(ap(t,SEND+.04,.4))), b=eio(ap(t,A-.75,.35))*(1-eio(ap(t,SEND,.4)));
  const T=typed(o.text,t,tEnd), P=fpos(T.seq,t), sent=t>=SEND+.04, typing=t<tEnd+.05, bu=eo(ap(t,SEND+.04,.38)); let body='';
  const slot=676,sx0=40,sy0=lerp(1250,664,bu);
  if(sent) body+=`<div class="a ui" style="left:86px;top:${lerp(900,204,bu)}px;width:630px;background:#EFE8DB;border-radius:34px;padding:22px 28px;font-size:29px;line-height:40px;opacity:${clamp(bu*2)}">${esc(o.text.map(w=>w[0]).join(' '))}</div>`;
  body+=chatHead(o.app)+(sent?input('',0,t,up):input(T.html,1,t,up,t>SEND-.1?1:0,T.n>0))+(up>0?keyboard(typing?P[3]:'',typing&&P[3]?1:0,up):'');
  let s=set(cam[2],b*6)+phone(cam,body,t)+band(b,700);
  (o.heading||[]).forEach(([a,txt],i,L)=>{const z=L[i+1]?L[i+1][0]:SEND,u=ap(t,a,.28); if(u>0&&t<z) s+=`<div class="a bh" style="left:80px;width:920px;top:200px;font-size:92px;text-align:center;color:${INK};opacity:${clamp(u*2)*(1-ap(t,z-.15,.15))};transform:translateY(${(1-eb(u))*30}px)">${esc(txt).replace(/\|/g,'<br>').replace(/\{(.+?)\}/g,`<span class="w" style="background:${Y};border-radius:12px;padding:0 16px;transform:rotate(-1.5deg)">$1</span>`)}</div>`;});
  if(o.image&&t>SEND+.35){ const q=scr(cam,sx0,sy0),sz=slot*cam[2],ex=eio(ap(t,SEND+1.55,.45)),big=1080*(1+ap(t,SEND+2,1.5)*.03),R=[lerp(q[0],540-big/2,ex),lerp(q[1],960-big/2,ex),lerp(sz,big,ex)],wipe=eio(ap(t,SEND+.65,.7)),r=26*(1-ex);
    if(ex>0) s+=`<div class="f" style="background:#2B1B12;opacity:${.72*ex}"></div>`;
    s+=`<div class="a" style="left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[2]}px;opacity:${ap(t,SEND+.35,.2)};border-radius:${r}px;background:#EADFCD;box-shadow:0 ${16+20*ex}px ${26+30*ex}px rgba(60,35,12,.25);overflow:hidden"><img src="${o.image}" style="position:absolute;width:100%;height:100%;object-fit:cover;filter:blur(${(1-ap(t,SEND+1.05,.4))*14}px);clip-path:inset(0 ${100*(1-wipe)}% 0 0)">${wipe>0&&wipe<1?`<div class="a" style="left:${100*wipe}%;top:0;bottom:0;width:10px;margin-left:-5px;background:${Y}"></div>`:''}</div>`; }
  if(t>A-.4&&t<SEND+.6){ const go=eio(ap(t,tEnd,.3)),q=scr(cam,lerp(P[0],686,go),lerp(P[1],KY-62,go)),pr=go>0?(Math.abs(t-SEND)<.08?1:.2):P[2],f=eio(ap(t,A-.4,.4)),ou=eio(ap(t,SEND+.1,.3)); s+=finger(q[0]+10,q[1]+8+(1-f)*900+ou*1100,pr); }
  return s; }
return {prompt,timed,even,phone,keyboard,finger,input,typed,fpos,scr,set,band,chatHead,TYPE,WIDE,PW,PH,KW,KY}; })();
