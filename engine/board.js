/* Board: the calm explainer. Cream ground, ink line drawings, one highlighted word or box at a time, headline on top.
   Wrap each scene in Board.scene(() => kicker(...) + headline(...) + boxes, icons...) */
const Board=(()=>{ const {W,H,clamp,ap,eo,eio,eb,lerp,esc,svg,said,my}=Kit;
const S=my('board',{ground:'#ECE6DA',ink:'#17171B',accent:'#FFD23F',muted:'#6B665E'});
const G=S.ground,INK=S.ink,MUTE=S.muted,YEL='#FFD23F',MINT='#7ED6B2',CORAL='#FF8A65',SKY='#8FB8FF',LILAC='#C6B3FF'; let ACC=S.accent;
const SK=(w=6,c=INK)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const scene=(draw,{accent}={})=>{ACC=accent||S.accent; return svg(`<rect width="${W}" height="${H}" fill="${G}"/>`+draw())};
const txt=(x,y,s,{size=60,cls='bh',fill=INK,anchor='start',op=1}={})=>`<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" opacity="${op}">${esc(s)}</text>`;
// a row of words: [['The',0],['GPT',1]]  1 = highlighted, 0..1 = highlighter part-way across
const line=(x,y,parts,{size=100,anchor='start',op=1,dy=0,maxW=920}={})=>`<g data-line="${anchor}" data-x="${x}" data-maxw="${maxW}" opacity="${op}" transform="translate(0 ${dy})">${parts.map(([s,hl])=>`<text x="0" y="${y}" class="bh" font-size="${size}" fill="${INK}" ${hl>0?`data-hl="${ACC}" data-hlw="${hl}"`:''}>${esc(s)}</text>`).join('')}</g>`;
const kicker=(s,op=1)=>txt(80,200,s.toUpperCase(),{size:34,cls:'bm',fill:MUTE,op});
// highlighter that wipes in at a and leaves at b
const hl=(t,a,b=1e9)=>t>=a&&t<b?eo(ap(t,a,.2)):0;
// headline(t,[[time,'How *GPT*|got its name'],...]) : each entry replaces the one before. | = new line, *word* = highlighted, sweeping in just after
function headline(t,phases,{y=320,size=104}={}){ let o=''; phases.forEach(([a,text],k)=>{ const z=k<phases.length-1?phases[k+1][0]:1e9; if(t<a||t>=z)return; const out=ap(t,z-.13,.13);
    text.replace(/\*([^*]+)\*/g,(_,m)=>m.trim().split(/\s+/).map(w=>`*${w}*`).join(' ')).split('|').forEach((row,i)=>{const u=ap(t,a+i*.08,.28); if(u>0) o+=line(80,y+i*size*1.06,row.trim().split(/\s+/).map(w=>/^\*.+\*$/.test(w)?[w.slice(1,-1),hl(t,a+.3+i*.1)]:[w,0]),{size,op:clamp(u*2)*(1-out),dy:(1-eo(u))*28-out*24});}); }); return o; }
// drop anything in with a small bounce at time a
const drop=(t,a,cx,cy,inner,{rot=0}={})=>{const u=ap(t,a,.34); return u<=0?'':`<g opacity="${clamp(u*3)}" transform="translate(${cx} ${cy-(1-eb(u))*50}) rotate(${rot}) scale(${lerp(.75,1,eb(u))}) translate(${-cx} ${-cy})">${inner}</g>`;};
const box=(x,y,w,h,{fill=G,r=30,dash=false,sw=6}={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${SK(sw)} ${dash?'stroke-dasharray="18 14"':''}/>`;
// box with a label in the middle; on=1 fills it with the accent; dark=true is ink with cream text
const tile=(x,y,w,h,label,{on=0,dark=false,size=52,sub=''}={})=>box(x,y,w,h,{fill:dark?INK:on?ACC:G})+txt(x+w/2,y+h/2+size*.34-(sub?18:0),label,{size,anchor:'middle',fill:dark?G:INK})+(sub?txt(x+w/2,y+h/2+48,sub,{size:26,cls:'bm',anchor:'middle',fill:dark?G:MUTE}):'');
// line that draws itself from time a; arrow=true adds a head
const connect=(t,a,x1,y1,x2,y2,{arrow=false,d=.35}={})=>{const u=eo(ap(t,a,d)); if(u<=0)return ''; const X=lerp(x1,x2,u),Y=lerp(y1,y2,u),g=Math.atan2(y2-y1,x2-x1)*180/Math.PI; return `<path d="M${x1} ${y1}L${X} ${Y}" fill="none" ${SK()}/>`+(arrow?`<path d="M-24 -18L0 0L-24 18" fill="none" ${SK()} transform="translate(${X} ${Y}) rotate(${g})"/>`:'');};
const tag=(x,y,label,{on=0,size=44}={})=>{const w=label.length*size*.6+size*1.3; return `<rect x="${x-w/2}" y="${y-size*.95}" width="${w}" height="${size*1.9}" rx="${size*.95}" fill="${on?ACC:G}" ${SK()}/>`+txt(x,y+size*.35,label,{size,cls:'bm',anchor:'middle'});};
const person=(x,y,s=1,on=0)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 90Q-62 14 0 14Q62 14 62 90Z" fill="${on?ACC:G}" ${SK()}/><circle cy="-32" r="38" fill="${on?ACC:G}" ${SK()}/></g>`;
const device=(x,y,w,h,title='')=>box(x,y,w,h)+`<path d="M${x} ${y+84}H${x+w}" ${SK()}/>`+[0,1,2].map(i=>`<circle cx="${x+46+i*36}" cy="${y+43}" r="11" fill="none" ${SK(5)}/>`).join('')+txt(x+w/2,y+55,title,{size:32,cls:'bm',anchor:'middle'});
const lines=(x,y,w,n=3,gap=34)=>[...Array(n)].map((_,i)=>`<path d="M${x} ${y+i*gap}H${x+w*(i===n-1?.6:1)}" ${SK(7)} opacity=".55"/>`).join('');
const icons={ lock:`<path d="M-34 -10V-44a34 34 0 0 1 68 0V-10" fill="none" ${SK(8)}/><rect x="-52" y="-10" width="104" height="82" rx="12" fill="${INK}"/><circle cy="26" r="9" fill="${G}"/>`,
  image:`<rect x="-54" y="-42" width="108" height="84" rx="12" fill="none" ${SK()}/><circle cx="-24" cy="-14" r="10" fill="none" ${SK(5)}/><path d="M-48 32L-10 -4L14 18L30 4L50 26" fill="none" ${SK()}/>`,
  doc:`<rect x="-40" y="-54" width="80" height="108" rx="12" fill="none" ${SK()}/><path d="M-18 -22H18M-18 2H18M-18 26H6" ${SK()}/>`,
  video:`<rect x="-54" y="-42" width="108" height="84" rx="14" fill="none" ${SK()}/><path d="M-14 -20L20 0L-14 20Z" fill="${INK}" ${SK(5)}/>`,
  music:`<path d="M-20 34V-40L34 -52V22" fill="none" ${SK(8)}/><ellipse cx="-34" cy="36" rx="16" ry="12" fill="${INK}"/><ellipse cx="20" cy="24" rx="16" ry="12" fill="${INK}"/>`,
  bulb:`<path d="M-22 36Q-22 18 -36 2A46 46 0 1 1 36 2Q22 18 22 36Z" fill="none" ${SK()}/><path d="M-18 54H18" ${SK()}/>`,
  check:`<path d="M-36 2L-10 28L38 -26" fill="none" ${SK(12)}/>`, cross:`<path d="M-30 -30L30 30M30 -30L-30 30" ${SK(12)}/>`, question:txt(0,38,'?',{size:110,anchor:'middle'}) };
const icon=(k,x,y,s=1)=>{ if(!icons[k]) throw new Error(`no icon "${k}". Have: ${Object.keys(icons).join(', ')}`); return `<g transform="translate(${x} ${y}) scale(${s})">${icons[k]}</g>`; };
return {scene,txt,line,kicker,hl,headline,drop,box,tile,connect,tag,person,device,lines,icon,SK,INK,G,MUTE,YEL,MINT,CORAL,SKY,LILAC}; })();
