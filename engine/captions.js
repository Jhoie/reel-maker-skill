/* Captions: words over camera footage. Markup: *yellow word*  _serif word_  {word in a coloured block} */
const Captions=(()=>{ const {ap,eb,lerp,clamp,said,my}=Kit; const S=my('captions',{accent:'#FFD54A',ink:'#17171B',y:1430,size:88});
  const mark=s=>Kit.esc(s).replace(/\*(.+?)\*/g,`<span style="color:${S.accent}">$1</span>`).replace(/_(.+?)_/g,'<i>$1</i>')
    .replace(/\{(.+?)\}/g,`<span class="w" style="background:${S.accent};color:${S.ink};text-shadow:none;-webkit-text-stroke:0;border-radius:14px;padding:0 20px;transform:rotate(-1.5deg)">$1</span>`).replace(/\|/g,'<br>');
  // cards: [[start,'text',size?],...]; '' ends the last one. Each card pops in and stays until the next.
  function cards(t,list,{y=S.y}={}){ let i=-1; list.forEach((c,k)=>{if(t>=c[0]-.03)i=k}); if(i<0||!list[i][1])return ''; const c=list[i],u=ap(t,c[0]-.03,.16),h=c[2]||S.size;
    return `<div class="a" style="left:0;top:${y-190}px;width:1080px;height:480px;background:linear-gradient(transparent,rgba(0,0,0,.42) 48%,transparent)"></div><div class="a cap" style="left:60px;width:960px;top:${y-h*.6}px;font-size:${h}px;transform:scale(${lerp(.86,1,eb(u))})">${mark(c[1])}</div>`; }
  // auto(from,to): makes the cards from the spoken words, 2-4 words each, breaking at punctuation and pauses. accents = words to colour
  function auto(from,to,{accents=[],max=4}={}){ const n=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),A=accents.map(n),W=said(from,to),out=[]; let cur=[],t0=0;
    W.forEach((w,i)=>{ if(!cur.length)t0=w[0]; cur.push(A.includes(n(w[2]))?`*${w[2]}*`:w[2]); const nx=W[i+1],len=cur.join(' ').length; if(!nx||cur.length>=max||len>=18||/[.,!?;:]$/.test(w[2])||nx[0]-w[1]>.35){out.push([t0,cur.join(' ')]);cur=[];} });
    out.push([to,'']); return out; }
  // title above the head: title(t,'How to write|{better} _prompts_',0,6)
  function title(t,text,from,to,{y=110,size=102}={}){ if(t<from||t>=to)return ''; const o=1-ap(t,to-.2,.2),u=ap(t,from-.12,.3);
    return `<div class="f" style="height:560px;bottom:auto;background:linear-gradient(rgba(0,0,0,.42),transparent);opacity:${o}"></div><div class="a cap" style="left:30px;width:1020px;top:${y}px;font-size:${size}px;line-height:1.18;opacity:${o*clamp(u*3)};transform:scale(${lerp(.8,1,eb(u))})">${mark(text)}</div>`; }
  // card flip at a cut: flip(t,cut,'#FF9EC4',html)
  function flip(t,cut,colour,html){ const d=Math.abs(t-cut); if(d>=.15)return html; const s=Math.max(.02,Math.sin(d/.15*Math.PI/2)); return `<div class="f" style="background:${colour}"><div class="f" style="overflow:hidden;transform:scale(${s},${1-.06*(1-s)})">${html}</div></div>`; }
  return {cards,auto,title,flip,mark}; })();
