/* Kit: shared helpers for every look. A frame is one HTML string: Reel.render(t) finds the scene for time t and draws it. */
const Kit=(()=>{
  const W=1080,H=1920,FPS=30;
  const clamp=u=>Math.max(0,Math.min(1,u));
  const ap=(t,t0,d=.3)=>clamp((t-t0)/d);                              // 0→1 starting at t0 over d seconds
  const eo=u=>1-Math.pow(1-clamp(u),3);                               // ease out
  const eio=u=>{u=clamp(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2};  // ease in and out
  const eb=u=>{u=clamp(u);const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)}; // small overshoot, for pops
  const lerp=(a,b,u)=>a+(b-a)*u;
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  // keyframes: keys(t,[[time,[values]],...])
  function keys(t,K){ if(t<=K[0][0])return K[0][1]; for(let i=1;i<K.length;i++) if(t<K[i][0]){const u=eio((t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i-1][1].map((v,j)=>lerp(v,K[i][1][j],u));} return K[K.length-1][1]; }
  const words=()=>window.WORDS||[];                                   // [[start,end,"word"],...] from words.js
  const said=(a,b)=>words().filter(w=>w[0]>=a-.02&&w[0]<b-.02);
  // time a word is said: when('token'), when('token',2) = 2nd time, when('token',1,30) = first after 30 s
  function when(word,nth=1,after=0){ const n=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''); let k=0; for(const w of words()) if(w[0]>=after&&n(w[2])===n(word)&&++k===nth) return w[0]; throw new Error(`word not found in words.js: ${word}`); }
  const mouth=t=>(window.MOUTH||[])[Math.round(t*FPS)]||0;            // loudness of the voice 0..1.2
  const svg=(inner,style='')=>`<svg class="f" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="${style}">${inner}</svg>`;
  const my=(k,d)=>({...d,...((window.MY_STYLE||{})[k]||{})});         // defaults + my-style/style.js
  // footage: clip('desk',t,{from:sceneStart,inPoint:2.5}) draws the right frame of clips/desk
  function clip(name,t,{from=0,inPoint=0,speed=1,zoom=[1,1.06],over=4}={}){ const n=(window.CLIPS||{})[name]; if(!n) throw new Error(`clip not prepared: ${name}`);
    const i=Math.max(1,Math.min(n,Math.floor((inPoint+(t-from)*speed)*FPS+1e-6)+1)), z=lerp(zoom[0],zoom[1],clamp((t-from)/over));
    return `<img class="f" style="width:${W}px;height:${H}px;transform-origin:50% 40%;transform:scale(${z})" src="clips/${name}/${String(i).padStart(4,'0')}.jpg">`; }
  // after drawing: lay words out in rows and put coloured blocks behind highlighted ones
  function layout(root){
    root.querySelectorAll('g[data-line]').forEach(g=>{ const ts=[...g.querySelectorAll(':scope > text')]; if(!ts.length)return;
      let fs=parseFloat(ts[0].getAttribute('font-size')); const mw=parseFloat(g.dataset.maxw||920);
      const meas=()=>{const gap=fs*.25,ws=ts.map(q=>q.getComputedTextLength());return [ws,ws.reduce((a,b)=>a+b,0)+gap*(ts.length-1),gap]};
      let [ws,tot,gap]=meas(); if(tot>mw){fs*=mw/tot; ts.forEach(q=>q.setAttribute('font-size',fs)); [ws,tot,gap]=meas();}
      let x=parseFloat(g.dataset.x)-(g.dataset.line==='middle'?tot/2:g.dataset.line==='end'?tot:0); ts.forEach((q,i)=>{q.setAttribute('x',x); x+=ws[i]+gap;}); });
    root.querySelectorAll('text[data-hl]').forEach(q=>{ const f=clamp(parseFloat(q.dataset.hlw||'1')); if(f<=0)return; const b=q.getBBox(),p=b.height*.1,r=document.createElementNS('http://www.w3.org/2000/svg','rect');
      const A={x:b.x-p*1.3,y:b.y+p,width:(b.width+p*2.6)*f,height:b.height-p*1.3,rx:p*parseFloat(q.dataset.hlr||0),fill:q.dataset.hl}; for(const k in A) r.setAttribute(k,A[k]); q.parentNode.insertBefore(r,q); });
  }
  return {W,H,FPS,clamp,ap,eo,eio,eb,lerp,esc,keys,words,said,when,mouth,svg,my,clip,layout};
})();

/* Reel.scenes = [{at:0, draw:t=>html, open:[x,y]}, ...]   open = the scene arrives as a growing circle from that point */
const Reel={scenes:[],
  html(t){ const S=this.scenes; let i=0; S.forEach((s,k)=>{if(t>=s.at-1e-6)i=k}); const s=S[i]; if(!s)throw new Error('no scenes'); const D=.42;
    if(s.open&&i>0&&t<s.at+D) return S[i-1].draw(t)+`<div class="f" style="clip-path:circle(${Kit.eio((t-s.at)/D)*2300}px at ${s.open[0]}px ${s.open[1]}px)">${s.draw(t)}</div>`;
    return s.draw(t); },
  async render(t){ const R=document.getElementById('root'); R.innerHTML=this.html(t); Kit.layout(R); await Promise.all([...R.querySelectorAll('img')].map(i=>i.decode().catch(()=>{throw new Error('picture not found: '+i.getAttribute('src'))}))); return true; }};
