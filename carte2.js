/* Ritrovo · Carte: giochi aggiunti.
   Carte italiane: Scopone scientifico, Briscola in 4, Asso piglia tutto, Scopa a 15.
   Carte francesi: Pinnacolo, Burraco, Scala 40.
   Usa le funzioni di carte.html (deck, cardEl, overlay, shell, reward, captures, primiera, ...). */
(function(){
const st=document.createElement('style');st.textContent=`
.fc{width:calc(44px*var(--f));height:calc(64px*var(--f));border-radius:7px;background:#fffdf8;border:1.5px solid #ddd2bb;box-shadow:0 2px 4px rgba(0,0,0,.35);position:relative;flex:none;transition:transform .15s;cursor:pointer}
.fc .r{position:absolute;left:4px;top:2px;font:900 calc(16px*var(--f)) Georgia,serif;line-height:1}
.fc .s{position:absolute;left:4px;top:calc(18px*var(--f));font-size:calc(13px*var(--f));line-height:1}
.fc .b{position:absolute;right:3px;bottom:2px;font-size:calc(22px*var(--f));line-height:1}
.fc.red{color:#c4202e}.fc.blk{color:#1c1c28}
.fc.jk{background:linear-gradient(160deg,#fff7d6,#ffd2f0);color:#a0148a}
.fc.back{background:repeating-linear-gradient(45deg,#203a8a 0 5px,#2b4fb0 5px 10px);border-color:#fff}
.fc.mini{width:calc(28px*var(--f));height:calc(40px*var(--f));border-radius:5px}
.fc.mini .r{font-size:calc(11px*var(--f));left:2px;top:1px}.fc.mini .s{font-size:calc(10px*var(--f));left:2px;top:calc(12px*var(--f))}.fc.mini .b{display:none}
.fc.sel{transform:translateY(-12px);box-shadow:0 0 0 3px var(--gold)}
.fc.new{box-shadow:0 0 0 3px #7dffb0}
.fc.can{box-shadow:0 0 0 3px #7dffb0}
.rh{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding-top:14px;min-height:calc(80px*var(--f));align-content:flex-end}
.rh.ovl{gap:0;padding-left:calc(14px*var(--f))}.rh.ovl .fc{margin-left:calc(-14px*var(--f))}
.mz{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;overflow-y:auto;padding:5px;border-radius:12px;background:rgba(0,0,0,.16);min-height:calc(50px*var(--f))}
.mz .none{opacity:.55;font-size:calc(13px*var(--f));padding:8px}
.ml{display:flex;padding:3px;border-radius:7px;background:rgba(255,255,255,.08);height:max-content}
.ml .fc{margin-left:calc(-13px*var(--f))}.ml .fc:first-child{margin-left:0}
.ml.tap{outline:2px dashed #7dffb0;cursor:pointer}
.ml.bur{background:rgba(255,210,63,.45)}
.rmid{display:flex;align-items:flex-end;justify-content:center;gap:16px;padding:4px}
.pile{display:flex;flex-direction:column;align-items:center;gap:2px;font:700 calc(12px*var(--f)) inherit}
.pile .fc.can{animation:rvPul 1s infinite alternate}
@keyframes rvPul{to{box-shadow:0 0 0 5px #7dffb0}}
.acts{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:3px 0}
.acts button{border:0;border-radius:12px;padding:9px 12px;font:800 calc(14px*var(--f)) inherit;background:#ffd98a;color:#3a2410;box-shadow:0 3px 0 #b08030}
.acts button.g{background:#7dffb0;box-shadow:0 3px 0 #2a9a5a}
.acts button.x{background:rgba(255,255,255,.18);color:#fff;box-shadow:none}
.acts button:disabled{opacity:.38}
.lab{font:700 calc(13px*var(--f)) inherit;opacity:.92;padding:3px 4px}
.sec{margin:12px 0 0;text-align:center;font:800 calc(16px*var(--f)) inherit}
.t4{flex:1;display:grid;grid-template-columns:calc(70px*var(--f)) 1fr calc(70px*var(--f));grid-template-rows:auto 1fr;gap:4px;min-height:0}
.seat{align-self:center;justify-self:center;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 calc(12px*var(--f)) inherit;text-align:center;gap:2px;padding:5px;border-radius:12px}
.seat .e{font-size:calc(26px*var(--f))}
.seat.on{background:rgba(255,210,63,.28);box-shadow:0 0 0 2px var(--gold)}
.seat .tm{font-size:calc(11px*var(--f));opacity:.8}
.mid4{position:relative;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:5px;min-height:calc(170px*var(--f))}
.mid4 .tk{position:absolute}
.card.just{box-shadow:0 0 0 4px var(--gold),0 3px 6px rgba(0,0,0,.35)}
`;document.head.appendChild(st);

const shuf=d=>{for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d};
const backBtn=(isQ)=>{$('#back').onclick=async()=>{if(await overlay('<h2>Vuoi lasciare la partita?</h2>',[['Sì, esci','ok'],['No, continuo','ghost']])===0){isQ.v=true;menu()}}};

/* =================================================================
   CARTE ITALIANE
   ================================================================= */
const PRIMO=c=>c.v===7&&c.s==='denari';
function capsV(card,table,V){
 if(V==='asso'&&card.v===1&&table.length)return[table.map((_,i)=>i)];
 if(V==='q15'){const out=[],n=table.length;for(let m=1;m<(1<<n);m++){let s=card.v;const ids=[];for(let i=0;i<n;i++)if(m>>i&1){s+=table[i].v;ids.push(i)}if(s===15)out.push(ids)}return out}
 return captures(card,table)}
function cpuScopa(h,table,V){
 if(LEVEL==='facile'&&Math.random()<.35){const i=Math.floor(Math.random()*h.length);const c=capsV(h[i],table,V);return{i,cap:c.length?c[0]:null}}
 let best=null,bs=-1e9;
 h.forEach((c,i)=>{const caps=capsV(c,table,V);
  if(caps.length){caps.forEach(ids=>{const tk=ids.map(k=>table[k]).concat([c]);let s=5+tk.length+tk.filter(x=>x.s==='denari').length*1.3+tk.filter(x=>x.v===7).length*1.6+(tk.some(PRIMO)?7:0);
    const rest=table.filter((_,k)=>!ids.includes(k));if(!rest.length&&!(V==='asso'&&c.v===1))s+=14;
    else if(LEVEL!=='facile'){const sum=rest.reduce((a,x)=>a+x.v,0);if(V==='q15'?(sum>=5&&sum<=14):sum<=10)s-=3}
    if(s>bs){bs=s;best={i,cap:ids}}})}
  else{let s=-c.v*.15-(c.v===7?3:0)-(c.s==='denari'?1.2:0)-(PRIMO(c)?9:0)-(V==='asso'&&c.v===1?6:0);
   if(LEVEL!=='facile'){const nt=[...table,c],sum=nt.reduce((a,x)=>a+x.v,0);if(V==='q15'?(sum>=5&&sum<=14):sum<=10)s-=5}
   if(s>bs){bs=s;best={i,cap:null}}}});
 return best}
async function chooseCap(card,caps,table){const k=await overlay(`<h2>Cosa prendi con ${name(card)}?</h2>`,caps.map(ids=>[ids.map(i=>name(table[i])).join(' + '),'ok']));return caps[k]||caps[0]}

function t4Shell(title,key){app.innerHTML=`<div class="top"><button class="tb" id="back">← Menu</button><div class="ttl">${title}</div><span style="display:flex;gap:6px">${muBtn()}<button class="tb" id="rules">❓ Regole</button></span></div>
<div class="score" id="sc"></div>
<div class="t4"><div></div><div class="seat" id="s2"></div><div></div><div class="seat" id="s3"></div><div class="mid4" id="ctr"></div><div class="seat" id="s1"></div></div>
<div class="msg" id="msg"></div><div class="hand" id="me"></div>`;
 const Q={v:false};backBtn(Q);$('#rules').onclick=()=>overlay(REGOLE[key]);muBind();return Q}
const SEATS=[{n:'Tu',e:'🙂'},{n:'Avversario',e:'🤖'},{n:'Compagno',e:'🤝'},{n:'Avversario',e:'🤖'}];
function seats(hands,turn){for(let p=1;p<4;p++){const el=$('#s'+p);if(!el)continue;el.className='seat'+(turn===p?' on':'');el.innerHTML=`<span class="e">${SEATS[p].e}</span><span>${SEATS[p].n}</span><span>🂠 ${hands[p].length}</span><span class="tm">${p%2?'Loro':'Noi'}</span>`}}
const WHO4=['Tu','L\'avversario a destra','Il compagno','L\'avversario a sinistra'];

/* ---------- Scopone, Asso piglia tutto, Scopa a 15 ---------- */
const STIT={scopone:'🤝 Scopone scientifico',asso:'🅰️ Asso piglia tutto',q15:'1️⃣5️⃣ Scopa a 15'};
async function scopaGame(V){const np=V==='scopone'?4:2;let isQuit,msg;
 if(np===4){const Q=t4Shell(STIT[V],V);isQuit=()=>Q.v;msg=t=>{$('#msg').innerHTML=t}}
 else{const S=shell(STIT[V],V);isQuit=()=>S.quit();msg=t=>S.msg(t)}
 const lab=np===4?['Noi','Loro']:['Tu','PC'];const tot=[0,0];let dealer=Math.floor(Math.random()*np);
 while(true){const r=await round();if(!r)return;tot[0]+=r.pts[0];tot[1]+=r.pts[1];dealer=(dealer+1)%np;
  const txt=r.txt+`<p><b>Totale:</b> ${lab[0]} ${tot[0]} · ${lab[1]} ${tot[1]} <span class="hint">(si gioca a 11)</span></p>`;
  if((tot[0]>=11||tot[1]>=11)&&tot[0]!==tot[1]){const won=tot[0]>tot[1];const coins=reward(V,won);
   const k=await overlay(`<h2>${won?(np===4?'🏆 Avete vinto!':'🏆 Hai vinto!'):(np===4?'😅 Hanno vinto loro':'😅 Ha vinto il computer')}</h2>${txt}<p>+${coins} 🪙 per Ritrovo</p>`,[['🔁 Rivincita','ok'],['Menu','ghost']]);if(k===0)scopaGame(V);else menu();return}
  if(isQuit())return;await overlay('<h2>Fine del giro</h2>'+txt,[['Avanti','ok']]);if(isQuit())return}

 async function round(){const D=shuf(deck());const hands=[...Array(np)].map(()=>[]);let table=[];const piles=[[],[]],sc=[0,0];const tm=p=>np===4?p%2:p;
  if(np===4){for(let i=0;i<10;i++)for(let p=0;p<4;p++)hands[p].push(D.pop())}
  else{table=D.splice(0,4);let g=0;while((table.filter(c=>c.v===10).length>=3||(V==='asso'&&table.some(c=>c.v===1)))&&g++<50){D.push(...table);shuf(D);table=D.splice(0,4)}}
  const deal=()=>{for(let i=0;i<3;i++)for(let p=0;p<np;p++)hands[p].push(D.pop())};if(np===2)deal();
  let turn=(dealer+1)%np,last=-1,pickR=null,just=null;
  const draw=()=>{
   $('#sc').innerHTML=`<span>${lab[0]}: ${piles[0].length} carte · ${sc[0]} scope</span><span>${tot[0]}–${tot[1]}</span><span>${lab[1]}: ${piles[1].length} · ${sc[1]} scope</span>`;
   const tbEl=np===4?$('#ctr'):$('#tb');tbEl.innerHTML='';
   table.forEach(c=>tbEl.appendChild(cardEl(c,{sm:np===4?table.length>6:table.length>5})));
   if(just){const e=cardEl(just.c,{sm:np===4&&table.length>6});e.classList.add('just');e.style.transform='rotate(-6deg)';tbEl.appendChild(e)}
   if(np===4)seats(hands,turn);
   else{const c=$('#cpu');c.innerHTML='';hands[1].forEach(()=>c.appendChild(cardEl(null,{back:1,sm:1})));
    const dk=$('#dk');dk.innerHTML='';if(D.length){dk.appendChild(cardEl(null,{back:1,sm:1}));const t=document.createElement('div');t.textContent=D.length;dk.appendChild(t)}}
   const m=$('#me');m.innerHTML='';m.classList.toggle('wrap',hands[0].length>5);
   hands[0].forEach((c,i)=>{const e=cardEl(c,{sm:hands[0].length>5});if(turn===0&&pickR){e.classList.add('play');if(capsV(c,table,V).length)e.classList.add('can');e.onclick=()=>{const r=pickR;pickR=null;r&&r(i)}}m.appendChild(e)})};
  while(hands.some(h=>h.length)||D.length){if(isQuit())return null;
   if(np===2&&!hands[0].length&&!hands[1].length){deal();draw();await wait(500)}
   const p=turn,h=hands[p];let i,cap;
   if(p===0){msg('Tocca a te: gioca una carta');const pr=new Promise(r=>pickR=r);draw();i=await pr;if(isQuit())return null;
    const caps=capsV(h[i],table,V);cap=caps.length?(caps.length===1?caps[0]:await chooseCap(h[i],caps,table)):null}
   else{msg((np===4?WHO4[p]:'Il computer')+' pensa…');draw();await wait(LEVEL==='facile'?550:800);if(isQuit())return null;const ch=cpuScopa(h,table,V);i=ch.i;cap=ch.cap}
   const card=h.splice(i,1)[0];just={c:card};draw();await wait(p===0?350:850);if(isQuit())return null;just=null;
   const fin=!D.length&&hands.every(x=>!x.length);const W=np===4?WHO4[p]:(p===0?'Tu':'Il computer');
   if(cap){const tk=cap.map(k=>table[k]);table=table.filter((_,k)=>!cap.includes(k));piles[tm(p)].push(card,...tk);last=p;
    const scopa=!table.length&&!fin&&!(V==='asso'&&card.v===1);if(scopa)sc[tm(p)]++;sfx('take');
    msg(`${W} ${p===0?'prendi':'prende'} ${tk.length} cart${tk.length>1?'e':'a'} con ${name(card)}${scopa?' — <b>SCOPA! 🧹</b>':''}`)}
   else{table.push(card);sfx('card');msg(`${W} ${p===0?'cali':'cala'} ${name(card)}`)}
   turn=(turn+1)%np;draw();await wait(p===0?500:900)}
  if(table.length&&last>=0){piles[tm(last)].push(...table);table=[]}
  const pts=[sc[0],sc[1]],L=[];
  const cmp=(a,b,t)=>{if(a>b){pts[0]++;L.push(`✅ ${t}: ${lab[0]}`)}else if(b>a){pts[1]++;L.push(`❌ ${t}: ${lab[1]}`)}else L.push(`🤝 ${t}: pari`)};
  cmp(piles[0].length,piles[1].length,`Carte (${piles[0].length} a ${piles[1].length})`);
  const den=x=>x.filter(c=>c.s==='denari').length;cmp(den(piles[0]),den(piles[1]),`Denari (${den(piles[0])} a ${den(piles[1])})`);
  const sb=piles[0].some(PRIMO);pts[sb?0:1]++;L.push(sb?`✅ Settebello: ${lab[0]}`:`❌ Settebello: ${lab[1]}`);
  cmp(primiera(piles[0]),primiera(piles[1]),'Primiera');
  if(sc[0]||sc[1])L.push(`🧹 Scope: ${lab[0]} ${sc[0]} · ${lab[1]} ${sc[1]}`);
  return{pts,txt:`<p>${L.join('<br>')}</p><p><b>Questo giro:</b> ${lab[0]} +${pts[0]} · ${lab[1]} +${pts[1]}</p>`}}}

/* ---------- Briscola in 4 (a coppie) ---------- */
async function briscola4(){const Q=t4Shell('🃏 Briscola in 4','briscola4');const isQ=()=>Q.v;
 const F=BR_FORZA,P=c=>BR_PUNTI[c.v]||0;const D=shuf(deck());const hands=[[],[],[],[]];for(let i=0;i<3;i++)for(let p=0;p<4;p++)hands[p].push(D.pop());
 const br=D.pop();D.unshift(br);const bs=br.s;const ICO={denari:'🟡',coppe:'🍷',spade:'⚔️',bastoni:'🪵'};
 const pts=[0,0];let lead=Math.floor(Math.random()*4),trick=[],turn=-1,pickR=null;
 const winIdx=tr=>{let w=0;for(let k=1;k<tr.length;k++){const a=tr[w].c,b=tr[k].c;if((b.s===a.s&&F[b.v]>F[a.v])||(b.s===bs&&a.s!==bs))w=k}return w};
 const POS=['left:50%;bottom:0;transform:translateX(-50%)','right:2px;top:50%;transform:translateY(-50%) rotate(8deg)','left:50%;top:0;transform:translateX(-50%) rotate(3deg)','left:2px;top:50%;transform:translateY(-50%) rotate(-8deg)'];
 const draw=()=>{$('#sc').innerHTML=`<span>Noi: ${pts[0]}</span><span>Briscola ${ICO[bs]} ${bs} · mazzo ${D.length}</span><span>Loro: ${pts[1]}</span>`;seats(hands,turn);
  const c=$('#ctr');c.innerHTML='';if(D.length){const b=cardEl(D[0],{sm:1});b.className+=' tk';b.style.cssText='right:0;bottom:0;opacity:.85;transform:scale(.8) rotate(90deg)';c.appendChild(b)}
  trick.forEach(t=>{const e=cardEl(t.c);e.classList.add('tk');e.style.cssText=POS[t.p];c.appendChild(e)});
  const m=$('#me');m.innerHTML='';hands[0].forEach((cc,i)=>{const e=cardEl(cc);if(turn===0&&pickR){e.classList.add('play');e.onclick=()=>{const r=pickR;pickR=null;r&&r(i)}}m.appendChild(e)})};
 const cpu=(p,h)=>{if(LEVEL==='facile'&&Math.random()<.4)return Math.floor(Math.random()*h.length);
  const val=c=>P(c)+(c.s===bs?7+F[c.v]*.3:0)+F[c.v]*.05;const idx=h.map((_,i)=>i);const low=()=>idx.slice().sort((a,b)=>val(h[a])-val(h[b]))[0];
  if(!trick.length)return low();
  const wi=winIdx(trick),wp=trick[wi].p,wc=trick[wi].c,onP=trick.reduce((a,t)=>a+P(t.c),0),lastP=trick.length===3;
  const beats=c=>(c.s===wc.s&&F[c.v]>F[wc.v])||(c.s===bs&&wc.s!==bs);
  if(wp%2===p%2){const strong=lastP||(wc.s===bs&&F[wc.v]>=8)||(wc.s!==bs&&F[wc.v]>=9&&!trick.some(t=>t.c.s===bs));
   if(strong){const ld=idx.filter(i=>h[i].s!==bs).sort((a,b)=>P(h[b])-P(h[a]));if(ld.length&&P(h[ld[0]])>0)return ld[0]}return low()}
  const win=idx.filter(i=>beats(h[i]));if(win.length&&(onP>=4||(LEVEL==='difficile'&&onP>=2)||(lastP&&onP>0)))return win.sort((a,b)=>val(h[a])-val(h[b]))[0];return low()};
 for(let n=0;n<10;n++){trick=[];
  for(let k=0;k<4;k++){if(isQ())return;const p=(lead+k)%4;turn=p;const h=hands[p];let i;
   if(p===0){$('#msg').innerHTML=trick.length?'Tocca a te: rispondi':'Tocca a te: gioca una carta';const pr=new Promise(r=>pickR=r);draw();i=await pr}
   else{$('#msg').innerHTML=WHO4[p]+' pensa…';draw();await wait(LEVEL==='facile'?500:750);i=cpu(p,h)}
   if(isQ())return;trick.push({p,c:h.splice(i,1)[0]});sfx('card');turn=-1;draw();await wait(p===0?250:350)}
  const w=trick[winIdx(trick)].p,got=trick.reduce((a,t)=>a+P(t.c),0);pts[w%2]+=got;if(w%2===0)sfx('take');
  $('#msg').innerHTML=(w%2===0?'✅ ':'❌ ')+(w===0?'Prendi tu':WHO4[w]+' prende')+(got?' (+'+got+')':'');draw();await wait(1400);if(isQ())return;
  trick=[];for(let k=0;k<4;k++){const q=(w+k)%4;if(D.length)hands[q].push(D.pop())}lead=w;draw()}
 const won=pts[0]>60,tie=pts[0]===60;const coins=reward('briscola4',won);
 const k=await overlay(`<h2>${won?'🏆 Avete vinto!':tie?'🤝 Pareggio, 60 a 60':'😅 Hanno vinto loro'}</h2><p>Noi (tu + compagno) <b>${pts[0]}</b> · Loro <b>${pts[1]}</b></p><p>+${coins} 🪙 per Ritrovo</p>`,[['🔁 Rivincita','ok'],['Menu','ghost']]);
 if(k===0)briscola4();else menu()}

/* =================================================================
   CARTE FRANCESI: Pinnacolo, Burraco, Scala 40
   ================================================================= */
const RU={
 pinnacolo:{key:'pinnacolo',title:'♠️ Pinnacolo',jokers:4,twos:true,hand:13,takeAll:true,mustTop:true,attachAny:false,setSuits:false,target:500,pozz:false,o40:false,jv:25},
 burraco:{key:'burraco',title:'♦️ Burraco',jokers:4,twos:true,hand:11,takeAll:true,mustTop:false,attachAny:false,setSuits:false,target:1000,pozz:true,o40:false,jv:30},
 scala40:{key:'scala40',title:'♣️ Scala 40',jokers:4,twos:false,hand:13,takeAll:false,mustTop:true,attachAny:true,setSuits:true,target:101,pozz:false,o40:true,jv:25}};
const RL={1:'A',11:'J',12:'Q',13:'K'},SU={h:'♥',d:'♦',c:'♣',s:'♠'};
function fdeck(R){const d=[];let id=0;for(let k=0;k<2;k++)for(const s of 'hdcs')for(let r=1;r<=13;r++)d.push({id:id++,r,s});for(let j=0;j<R.jokers;j++)d.push({id:id++,r:0,s:'j'});return shuf(d)}
function fc(c,o={}){const d=document.createElement('div');if(!c||o.back){d.className='fc back'+(o.mini?' mini':'');return d}
 if(c.r===0){d.className='fc jk'+(o.mini?' mini':'');d.innerHTML='<span class="r">★</span><span class="s">J</span><span class="b">🃏</span>';return d}
 const red=c.s==='h'||c.s==='d';d.className='fc '+(red?'red':'blk')+(o.mini?' mini':'');d.innerHTML=`<span class="r">${RL[c.r]||c.r}</span><span class="s">${SU[c.s]}</span><span class="b">${SU[c.s]}</span>`;return d}
const fname=c=>c.r===0?'Jolly':(RL[c.r]||c.r)+SU[c.s];
const isW=(c,R)=>c.r===0||(R.twos&&c.r===2);
function anSet(cs,R){const W=cs.filter(c=>isW(c,R)),N=cs.filter(c=>!isW(c,R));if(N.length<2||W.length>1)return null;const r=N[0].r;if(N.some(c=>c.r!==r))return null;
 if(R.setSuits&&(new Set(N.map(c=>c.s)).size!==N.length||cs.length>4))return null;
 return{t:'set',rank:r,order:[...N.map(c=>({c,rk:r})),...W.map(c=>({c,rk:r,w:1}))],wild:W.length}}
function anSeq(cs,R){const tw=R.twos?cs.filter(c=>c.r===2):[],ot=cs.filter(c=>!(R.twos&&c.r===2));let best=null;
 for(let m=0;m<(1<<tw.length);m++){const N=ot.filter(c=>c.r!==0),W=ot.filter(c=>c.r===0);tw.forEach((c,i)=>(m>>i&1?N:W).push(c));
  if(W.length>1||N.length<2)continue;const s=N[0].s;if(N.some(c=>c.s!==s))continue;
  for(const hi of[false,true]){if(hi&&!N.some(c=>c.r===1))continue;const rk=N.map(c=>c.r===1&&hi?14:c.r);if(new Set(rk).size!==rk.length)continue;
   let lo=Math.min(...rk),up=Math.max(...rk);const gaps=(up-lo+1)-N.length;if(gaps>W.length)continue;let ex=W.length-gaps;const maxR=hi?14:13,minR=hi?2:1;
   while(ex>0&&up<maxR){up++;ex--}while(ex>0&&lo>minR){lo--;ex--}if(ex>0)continue;
   const order=[],wl=[...W];for(let p=lo;p<=up;p++){const i=rk.indexOf(p);order.push(i>=0?{c:N[i],rk:p}:{c:wl.pop(),rk:p,w:1})}
   const res={t:'seq',suit:s,order,wild:W.length};if(!best||res.wild<best.wild)best=res}}
 return best}
const analyze=(cs,R)=>cs.length<3?null:(anSet(cs,R)||anSeq(cs,R));
function cpts(c,R){if(R.o40){if(c.r===0)return 25;if(c.r===1)return 11;return c.r>=10?10:c.r}if(c.r===0)return R.jv;if(c.r===2)return 20;if(c.r===1)return 15;return c.r>=8?10:5}
const v40=info=>info.order.reduce((a,o)=>{const r=o.rk;return a+(r===14?11:r===1?(info.t==='set'?11:1):r>=10?10:r)},0);

function findMelds(hand,R){const res=[],used=new Set();const W=hand.filter(c=>isW(c,R)),N=hand.filter(c=>!isW(c,R));
 for(const s of 'hdcs'){const byR={};N.filter(c=>c.s===s).forEach(c=>{if(!byR[c.r])byR[c.r]=c});const get=r=>byR[r===14?1:r];let run=[];
  for(let r=1;r<=15;r++){const c=r<=14?get(r):null;if(c&&!used.has(c.id)&&!run.includes(c))run.push(c);else{if(run.length>=3){res.push(run);run.forEach(x=>used.add(x.id))}run=c&&!used.has(c.id)?[c]:[]}}}
 const g={};N.filter(c=>!used.has(c.id)).forEach(c=>(g[c.r]=g[c.r]||[]).push(c));
 for(const r in g){let cs=g[r];if(R.setSuits){const sn={};cs=cs.filter(c=>sn[c.s]?0:(sn[c.s]=1)).slice(0,4)}if(cs.length>=3){res.push(cs);cs.forEach(c=>used.add(c.id))}}
 if(LEVEL!=='facile'){const wl=W.slice();const rem=N.filter(c=>!used.has(c.id));
  for(let i=0;i<rem.length&&wl.length;i++)for(let j=i+1;j<rem.length&&wl.length;j++){const a=rem[i],b=rem[j];if(used.has(a.id)||used.has(b.id))continue;const cs=[a,b,wl[wl.length-1]];if(analyze(cs,R)){res.push(cs);used.add(a.id);used.add(b.id);used.add(wl.pop().id)}}}
 return res}

const RRULES={
 pinnacolo:`<h2>♠️ Pinnacolo</h2><p>Due mazzi di carte francesi + 4 jolly. Hai <b>13 carte</b>.</p><p><b>Al tuo turno:</b><br>1) <b>pesca</b> dal mazzo <b>oppure prendi tutti gli scarti</b> — ma la carta in cima la devi usare subito in un gioco;<br>2) <b>cala</b> i tuoi giochi e attacca carte;<br>3) <b>scarta</b> una carta.</p><p><b>Giochi:</b> <b>scala</b> di almeno 3 carte dello stesso seme (5♥ 6♥ 7♥) oppure <b>tris</b> di carte dello stesso valore (9♣ 9♥ 9♠).</p><p><b>Jolly e 2 (pinelle)</b> sostituiscono qualsiasi carta, al massimo uno per gioco.</p><p><b>Chiudi</b> scartando l'ultima carta: +100.</p><p><b>Punti:</b> jolly 25 · 2 vale 20 · Asso 15 · da 8 a K 10 · da 3 a 7 vale 5. Le carte calate si sommano, quelle rimaste in mano si tolgono. Vince chi arriva a <b>500</b>.</p><p class="hint">Tocca le carte per sceglierle, poi ✅ Cala gioco. Per attaccare a un gioco già calato: scegli le carte e tocca il gioco. ↩ annulla le mosse del turno.</p>`,
 burraco:`<h2>♦️ Burraco</h2><p>Due mazzi di carte francesi + 4 jolly. Hai <b>11 carte</b>; per ognuno c'è anche un <b>pozzetto</b> di 11 carte.</p><p><b>Al tuo turno:</b> pesca dal mazzo <b>oppure prendi tutti gli scarti</b>, cala i giochi, poi scarta una carta.</p><p><b>Giochi:</b> scala dello stesso seme (almeno 3 carte in fila) o tris dello stesso valore. <b>Jolly e 2 (pinelle)</b> sostituiscono una carta, uno per gioco.</p><p><b>Pozzetto:</b> quando finisci le carte prendi il tuo pozzetto e continui.</p><p><b>Burraco</b> = gioco di 7 o più carte: pulito (senza jolly/pinella) <b>+200</b>, sporco <b>+100</b>.</p><p><b>Chiudi</b> (+100) scartando l'ultima carta, ma solo se hai già preso il pozzetto e hai almeno un burraco.</p><p><b>Punti carte:</b> jolly 30 · 2 vale 20 · Asso 15 · da 8 a K 10 · da 3 a 7 vale 5. Pozzetto non preso −100. Vince chi arriva a <b>1000</b>.</p><p class="hint">Tocca le carte per sceglierle, poi ✅ Cala gioco. Per attaccare: scegli le carte e tocca il gioco. ↩ annulla le mosse del turno.</p>`,
 scala40:`<h2>♣️ Scala 40</h2><p>Due mazzi di carte francesi + 4 jolly. Hai <b>13 carte</b>.</p><p><b>Al tuo turno:</b> pesca dal mazzo o prendi <b>l'ultimo scarto</b> (solo se lo usi subito), cala i giochi, scarta una carta.</p><p><b>Giochi:</b> scala dello stesso seme (almeno 3 in fila) o tris/poker dello stesso valore con <b>semi diversi</b>. Il jolly sostituisce una carta (uno per gioco). Il 2 è una carta normale.</p><p><b>Per aprire</b> devi calare nello stesso turno giochi che valgono almeno <b>40 punti</b> (Asso 11, o 1 in A-2-3 · figure 10 · le altre il loro numero). Dopo aver aperto puoi attaccare anche ai giochi dell'avversario.</p><p><b>Chiudi</b> scartando l'ultima carta. Chi resta con carte in mano prende penalità (se non ha aperto: 100). <b>Chi arriva a 101 perde.</b></p><p class="hint">Tocca le carte per sceglierle, poi ✅ Cala gioco. ↩ annulla le mosse del turno.</p>`};
Object.assign(REGOLE,RRULES,{
 scopone:`<h2>🤝 Scopone scientifico</h2><p>Si gioca <b>in 4, a coppie</b>: tu e il <b>compagno</b> (di fronte) contro i due avversari.</p><p>Ognuno ha <b>10 carte</b> e il tavolo parte vuoto. Le prese sono come nella Scopa: prendi la carta dello stesso valore, oppure più carte che sommate fanno il valore della tua.</p><p>Se svuoti il tavolo fai <b>SCOPA</b> (+1), tranne all'ultima giocata.</p><p><b>A fine giro</b> la coppia guadagna: carte, denari, settebello, primiera e le scope. Si gioca a <b>11</b>.</p>`,
 briscola4:`<h2>🃏 Briscola in 4</h2><p>Si gioca <b>a coppie</b>: tu e il compagno di fronte contro i due avversari. Le carte prese dalla coppia si sommano.</p><p>Ognuno ha 3 carte e dopo ogni mano si pesca. La <b>briscola</b> è il seme della carta sotto il mazzo.</p><p>Vince la mano la briscola più alta, altrimenti la carta più alta del seme giocato per primo.</p><p><b>Ordine:</b> Asso, Tre, Re, Cavallo, Fante, 7…2. <b>Punti:</b> Asso 11 · Tre 10 · Re 4 · Cavallo 3 · Fante 2.</p><p>Se il compagno sta prendendo, <b>caricagli</b> punti! La coppia con più di <b>60</b> vince.</p>`,
 asso:`<h2>🅰️ Asso piglia tutto</h2><p>Si gioca come la <b>Scopa</b>, con una regola in più: <b>l'Asso prende tutte le carte del tavolo</b>!</p><p>La presa con l'Asso non vale come scopa. Se il tavolo è vuoto, l'Asso resta giù.</p><p>A fine giro: carte, denari, settebello, primiera e scope. Si gioca a <b>11</b>.</p>`,
 q15:`<h2>1️⃣5️⃣ Scopa a 15</h2><p>Come la Scopa, ma prendi le carte del tavolo che <b>sommate alla tua fanno 15</b>.</p><p>Esempio: giochi un 7 e sul tavolo c'è un Fante (8): 7 + 8 = 15, lo prendi.</p><p><b>Valori:</b> Asso 1 … 7, Fante 8, Cavallo 9, Re 10. Svuoti il tavolo = <b>SCOPA</b>.</p><p>A fine giro: carte, denari, settebello, primiera e scope. Si gioca a <b>11</b>.</p>`});

async function rummy(key){const R=RU[key];const S={sc:[0,0]};let starter=Math.random()<.5?0:1;
 while(true){const r=await rHand(R,S,starter);if(!r)return;starter^=1;S.sc[0]+=r.res[0];S.sc[1]+=r.res[1];
  const how=r.closer===0?'✅ Hai chiuso tu!':r.closer===1?'🤖 Ha chiuso il computer':'Il mazzo è finito';let txt,end=false,won=false;
  if(R.o40){txt=`<p>${how}</p><p>Penalità: Tu <b>${r.res[0]}</b> · PC <b>${r.res[1]}</b></p><p><b>Totale:</b> Tu ${S.sc[0]} · PC ${S.sc[1]} <span class="hint">(a 101 si perde)</span></p>`;
   if(S.sc[0]>=101||S.sc[1]>=101){end=true;won=S.sc[0]<S.sc[1]}}
  else{txt=`<p>${how}</p><p>Questa mano: Tu <b>${r.res[0]>0?'+':''}${r.res[0]}</b> · PC <b>${r.res[1]>0?'+':''}${r.res[1]}</b></p><p><b>Totale:</b> Tu ${S.sc[0]} · PC ${S.sc[1]} <span class="hint">(si vince a ${R.target})</span></p>`;
   if(Math.max(...S.sc)>=R.target&&S.sc[0]!==S.sc[1]){end=true;won=S.sc[0]>S.sc[1]}}
  if(end){const coins=reward(key,won);const k=await overlay(`<h2>${won?'🏆 Hai vinto la partita!':'😅 Ha vinto il computer'}</h2>${txt}<p>+${coins} 🪙 per Ritrovo</p>`,[['🔁 Rivincita','ok'],['Menu','ghost']]);if(k===0)rummy(key);else menu();return}
  if(await overlay('<h2>Fine della mano</h2>'+txt,[['Prossima mano','ok'],['Esci','ghost']])===1){menu();return}}}

function rHand(R,S,starter){return new Promise(fin=>{
 const D=fdeck(R);const H={h:[[],[]],m:[[],[]],op:[false,false],pz:null,tp:[false,false],disc:[],turn:starter,ph:'wait',must:null,snap:null,sel:new Set(),nw:new Set(),over:false,closer:-1,sort:LS.g('rv_rsort','s')};
 if(R.pozz)H.pz=[D.splice(0,11),D.splice(0,11)];for(let i=0;i<R.hand;i++){H.h[0].push(D.pop());H.h[1].push(D.pop())}H.disc.push(D.pop());
 const Q={v:false};
 app.innerHTML=`<div class="top"><button class="tb" id="back">← Menu</button><div class="ttl">${R.title}</div><span style="display:flex;gap:6px">${muBtn()}<button class="tb" id="rules">❓ Regole</button></span></div>
 <div class="score" id="sc"></div><div class="lab" id="oL"></div><div class="mz" id="oM" style="flex:1"></div><div class="rmid" id="mid"></div>
 <div class="lab" id="mL"></div><div class="mz" id="mM" style="flex:1.3"></div><div class="msg" id="msg"></div><div class="acts" id="acts"></div><div class="rh" id="hand"></div>`;
 backBtn(Q);$('#rules').onclick=()=>overlay(REGOLE[R.key]);muBind();
 const msg=t=>{$('#msg').innerHTML=t};
 const hasBur=p=>H.m[p].some(m=>m.cards.length>=7);
 const targets=p=>R.o40?(H.op[p]?[...H.m[p],...H.m[1-p]]:[]):H.m[p];
 const takePozz=p=>{H.h[p]=H.pz[p];H.pz[p]=[];H.tp[p]=true;if(p===0)H.nw=new Set(H.h[0].map(c=>c.id))};
 const rm=(p,cs)=>{const h=H.h[p];cs.forEach(c=>{const i=h.indexOf(c);if(i>=0)h.splice(i,1)})};
 const newMeld=(p,cs)=>{const info=analyze(cs,R);if(!info)return false;rm(p,cs);H.m[p].push({cards:info.order.map(o=>o.c),info});return true};
 const attach=(p,m,cs)=>{const info=analyze([...m.cards,...cs],R);if(!info)return false;rm(p,cs);m.cards=info.order.map(o=>o.c);m.info=info;return true};
 const snap=()=>({h0:[...H.h[0]],disc:[...H.disc],m0:H.m[0].map(m=>({cards:[...m.cards],info:m.info,o:m})),m1:H.m[1].map(m=>({cards:[...m.cards],info:m.info,o:m})),op0:H.op[0],tp0:H.tp[0],pz0:H.pz?[...H.pz[0]]:null,must:H.must,ph:H.ph,nw:new Set(H.nw)});
 const restore=s=>{H.h[0]=[...s.h0];H.disc=[...s.disc];H.m[0]=s.m0.map(x=>{x.o.cards=[...x.cards];x.o.info=x.info;return x.o});H.m[1]=s.m1.map(x=>{x.o.cards=[...x.cards];x.o.info=x.info;return x.o});H.op[0]=s.op0;H.tp[0]=s.tp0;if(H.pz)H.pz[0]=s.pz0?[...s.pz0]:[];H.must=s.must;H.ph=s.ph;H.nw=s.nw;H.sel.clear()};
 const deckOut=()=>{if(D.length)return true;if(R.o40&&H.disc.length>1){const t=H.disc.pop();D.push(...shuf(H.disc));H.disc=[t];return true}H.over=true;H.closer=-1;return false};
 const score=()=>{if(R.o40)return[0,1].map(p=>p===H.closer?0:(H.op[p]?H.h[p].reduce((a,c)=>a+cpts(c,R),0):100));
  return[0,1].map(p=>{let s=0;for(const m of H.m[p]){s+=m.cards.reduce((a,c)=>a+cpts(c,R),0);if(R.pozz&&m.cards.length>=7)s+=m.info.wild?100:200}
   s-=H.h[p].reduce((a,c)=>a+cpts(c,R),0);if(p===H.closer)s+=100;if(R.pozz&&!H.tp[p])s-=100;return s})};
 const sorted=h=>{const so='hsdc';return h.slice().sort((a,b)=>{const wa=isW(a,R)?1:0,wb=isW(b,R)?1:0;if(wa!==wb)return wa-wb;if(H.sort==='s'){if(a.s!==b.s)return so.indexOf(a.s)-so.indexOf(b.s);return a.r-b.r}return a.r-b.r||so.indexOf(a.s)-so.indexOf(b.s)})};
 const myPlay=()=>H.turn===0&&H.ph==='play'&&!H.over;

 function drawMelds(el,list,owner){el.innerHTML='';if(!list.length){el.innerHTML=`<span class="none">${owner?'Nessun gioco calato':'Qui vanno i tuoi giochi'}</span>`;return}
  const canTap=myPlay()&&H.sel.size>0&&(owner===0||(R.attachAny&&H.op[0]));
  list.forEach(m=>{const d=document.createElement('div');d.className='ml'+(R.pozz&&m.cards.length>=7?' bur':'')+(canTap?' tap':'');m.cards.forEach(c=>d.appendChild(fc(c,{mini:1})));
   if(canTap)d.onclick=()=>doAttach(m,owner);el.appendChild(d)})}
 function render(){if(Q.v)return;const my=H.turn===0&&!H.over;
  $('#sc').innerHTML=R.o40?`<span>Tu: ${S.sc[0]}</span><span>a 101 si perde</span><span>PC: ${S.sc[1]}</span>`:`<span>Tu: ${S.sc[0]}</span><span>si vince a ${R.target}</span><span>PC: ${S.sc[1]}</span>`;
  $('#oL').innerHTML=`🤖 Computer · <b>${H.h[1].length}</b> carte${R.pozz?(H.tp[1]?' · pozzetto preso':' · pozzetto da prendere'):''}${R.o40?(H.op[1]?' · ✅ aperto':' · non ha aperto'):''}`;
  drawMelds($('#oM'),H.m[1],1);
  const mid=$('#mid');mid.innerHTML='';
  const dk=document.createElement('div');dk.className='pile';const db=fc(null,{back:1});dk.appendChild(db);dk.insertAdjacentHTML('beforeend',`<span>Mazzo ${D.length}</span>`);if(my&&H.ph==='draw'){db.classList.add('can');dk.onclick=doDraw}mid.appendChild(dk);
  const ds=document.createElement('div');ds.className='pile';const top=H.disc[H.disc.length-1];const te=top?fc(top):fc(null,{back:1});if(!top)te.style.opacity=.2;ds.appendChild(te);ds.insertAdjacentHTML('beforeend',`<span>Scarti ${H.disc.length}</span>`);if(my&&H.ph==='draw'&&top){te.classList.add('can');ds.onclick=doTake}mid.appendChild(ds);
  if(R.pozz){const pz=document.createElement('div');pz.className='pile';const row=document.createElement('div');row.style.cssText='display:flex;gap:4px';[0,1].forEach(p=>{const e=fc(null,{back:1,mini:1});if(H.tp[p])e.style.opacity=.15;row.appendChild(e)});pz.appendChild(row);pz.insertAdjacentHTML('beforeend','<span>Pozzetti</span>');mid.appendChild(pz)}
  $('#mL').innerHTML=`🙂 I tuoi giochi${R.o40?(H.op[0]?' · ✅ aperto':' · per aprire servono 40 punti'):''}${R.pozz?(H.tp[0]?' · pozzetto preso':''):''}`;
  drawMelds($('#mM'),H.m[0],0);
  const A=$('#acts');A.innerHTML='';const btn=(t,f,cls,dis)=>{const b=document.createElement('button');b.textContent=t;if(cls)b.className=cls;b.disabled=!!dis;b.onclick=f;A.appendChild(b)};
  if(my&&H.ph==='draw'){btn('🂠 Pesca',doDraw,'g');btn(R.takeAll?`♻️ Prendi gli scarti (${H.disc.length})`:'♻️ Prendi lo scarto',doTake,'',!H.disc.length)}
  else if(my&&H.ph==='play'){btn('✅ Cala gioco',doMeld,'g',H.sel.size<3);btn('🗑️ Scarta',doDiscard,'',H.sel.size!==1);btn('↩',doUndo,'x')}
  btn(H.sort==='s'?'⇅ Per numero':'⇅ Per seme',()=>{H.sort=H.sort==='s'?'n':'s';LS.s('rv_rsort',H.sort);render()},'x');
  const hd=$('#hand');hd.innerHTML='';const cs=sorted(H.h[0]);hd.classList.toggle('ovl',cs.length>14);
  cs.forEach(c=>{const e=fc(c);if(H.sel.has(c.id))e.classList.add('sel');else if(H.nw.has(c.id))e.classList.add('new');if(c.id===H.must)e.style.outline='3px solid #ff5a8a';
   e.onclick=()=>{if(!myPlay())return;H.sel.has(c.id)?H.sel.delete(c.id):H.sel.add(c.id);render()};hd.appendChild(e)})}
 const selCards=()=>H.h[0].filter(c=>H.sel.has(c.id));
 const leftOK=n=>n>=1||(n===0&&R.pozz&&!H.tp[0]);
 const afterEmpty=p=>{if(!H.h[p].length&&R.pozz&&!H.tp[p]){takePozz(p);return true}return false};
 function doDraw(){if(!(H.turn===0&&H.ph==='draw'))return;if(!deckOut()){H.endTurn&&H.endTurn();return}const c=D.pop();H.h[0].push(c);H.nw=new Set([c.id]);H.ph='play';H.snap=snap();sfx('card');msg('Cala i tuoi giochi, poi scegli una carta e 🗑️ Scarta');render()}
 function doTake(){if(!(H.turn===0&&H.ph==='draw')||!H.disc.length)return;const top=H.disc[H.disc.length-1];const tk=R.takeAll?H.disc.splice(0):[H.disc.pop()];H.h[0].push(...tk);H.nw=new Set(tk.map(c=>c.id));if(R.mustTop)H.must=top.id;H.ph='play';sfx('card');
  msg(R.mustTop?`Ora devi usare il <b>${fname(top)}</b> in un gioco (bordo rosa). ↩ per rimettere giù`:'Hai preso gli scarti: cala i giochi, poi scarta');render()}
 function doMeld(){if(!myPlay())return;const cs=selCards();if(!analyze(cs,R)){msg('❌ Queste carte non formano un gioco: serve una scala dello stesso seme o un tris'+(R.setSuits?' di semi diversi':'')+' (max 1 jolly'+(R.twos?'/pinella':'')+')');return}
  if(!leftOK(H.h[0].length-cs.length)){msg('Devi tenere almeno una carta da scartare');return}
  newMeld(0,cs);H.sel.clear();H.nw.clear();sfx('take');if(afterEmpty(0))msg('🎁 Hai preso il pozzetto! Continua a giocare');else msg('✅ Gioco calato');render()}
 function doAttach(m,owner){if(!myPlay())return;const cs=selCards();if(!cs.length)return;if(owner===1&&!(R.attachAny&&H.op[0])){msg('Puoi attaccare ai giochi dell\'avversario solo dopo aver aperto');return}
  if(!leftOK(H.h[0].length-cs.length)){msg('Devi tenere almeno una carta da scartare');return}
  if(!attach(0,m,cs)){msg('❌ Queste carte non si attaccano a quel gioco');return}H.sel.clear();H.nw.clear();sfx('card');if(afterEmpty(0))msg('🎁 Hai preso il pozzetto! Continua a giocare');else msg('✅ Attaccato');render()}
 function doUndo(){if(!myPlay()||!H.snap)return;restore(H.snap);msg(H.ph==='draw'?'Scarti rimessi giù: pesca o riprendili':'Mosse annullate');render()}
 function doDiscard(){if(!myPlay())return;const cs=selCards();if(cs.length!==1)return;const c=cs[0];const h=H.h[0];
  {const mc=H.must!=null&&h.find(x=>x.id===H.must);if(mc){msg(`Prima devi usare il <b>${fname(mc)}</b> in un gioco (oppure ↩)`);return}}
  if(R.o40&&!H.op[0]&&H.m[0].length){const v=H.m[0].reduce((a,m)=>a+v40(m.info),0);if(v<40){msg(`Per aprire servono 40 punti: ne hai calati ${v}. Aggiungi giochi oppure ↩`);return}H.op[0]=true}
  if(h.length===1&&R.pozz&&H.tp[0]&&!hasBur(0)){msg('Per chiudere ti serve almeno un burraco (gioco di 7 carte)');return}
  H.sel.clear();H.nw.clear();rm(0,[c]);H.disc.push(c);H.must=null;sfx('card');
  if(!h.length){if(R.pozz&&!H.tp[0]){takePozz(0);msg('🎁 Pozzetto preso: lo giochi dal prossimo turno')}else{H.over=true;H.closer=0;msg('🎉 Hai chiuso!')}}
  H.ph='wait';render();const f=H.endTurn;H.endTurn=null;f&&f()}

 const human=()=>new Promise(res=>{if(!deckOut()){res();return}H.ph='draw';H.sel.clear();H.endTurn=res;H.snap=snap();H.must=null;
  msg(R.takeAll?'Tocca a te: pesca dal mazzo o prendi gli scarti':'Tocca a te: pesca dal mazzo o prendi lo scarto');render()});

 function canUse(top,p){for(const m of targets(p))if(analyze([...m.cards,top],R))return{m};
  const h=H.h[p];for(const allowW of[false,true])for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++){if(!allowW&&(isW(h[i],R)||isW(h[j],R)))continue;const cs=[top,h[i],h[j]];if(analyze(cs,R))return{cs}}return null}
 function openPlan(hand,forced){const melds=forced?[forced]:[];const rest=hand.filter(c=>!forced||!forced.includes(c));melds.push(...findMelds(rest,R));
  let n=0,v=0;for(const m of melds){const info=analyze(m,R);if(!info)return{ok:false};v+=v40(info);n+=m.length}return{ok:v>=40&&n<=hand.length-1,melds}}
 function chooseDiscard(p){const h=H.h[p];const nat=h.filter(c=>!isW(c,R)&&c.id!==H.must);const pool=nat.length?nat:h;let best=pool[0],bs=1e9;
  for(const c of pool){let u=0;for(const o of h){if(o===c||isW(o,R))continue;if(o.r===c.r)u+=3;else if(o.s===c.s&&Math.abs(o.r-c.r)<=2)u+=2}
   if(LEVEL!=='facile'){for(const m of(R.o40?[]:H.m[1-p]))if(analyze([...m.cards,c],R))u+=6;for(const m of H.m[p])if(analyze([...m.cards,c],R))u+=4}
   u+=R.o40?-cpts(c,R)*.2:cpts(c,R)*.03;if(LEVEL==='facile')u+=Math.random()*5;if(u<bs){bs=u;best=c}}return best}
 const cpuKeep=()=>(R.pozz&&H.tp[1]&&!hasBur(1))?2:1;
 async function cpuMelds(){let again=true;while(again&&!Q.v){again=false;const h=H.h[1];
   for(const cs of findMelds(h,R)){const left=h.length-cs.length;if(left<cpuKeep()&&!(left===0&&R.pozz&&!H.tp[1]))continue;if(newMeld(1,cs)){msg('🤖 Il computer cala '+cs.length+' carte');render();await wait(650);if(Q.v)return;if(afterEmpty(1)){msg('🤖 Il computer prende il pozzetto');render();await wait(700);again=true;break}}}}}
 async function cpuAttach(){let ch=true,n=0;while(ch&&!Q.v){ch=false;const h=H.h[1];
   for(const c of[...h]){if(h.length-1<cpuKeep())break;const w=isW(c,R);for(const m of targets(1)){if(w&&!(R.pozz&&m.cards.length===6&&H.m[1].includes(m)))continue;if(analyze([...m.cards,c],R)){attach(1,m,[c]);n++;ch=true;break}}}}
  if(n){msg('🤖 Il computer attacca '+n+(n>1?' carte':' carta'));render();await wait(650)}}
 async function cpu(){if(!deckOut())return;const h=H.h[1];H.ph='cpu';msg('🤖 Tocca al computer…');render();await wait(700);if(Q.v)return;
  const top=H.disc[H.disc.length-1];const u=top?canUse(top,1):null;let take=false,plan=null;
  if(u){take=true;if(R.o40&&!H.op[1]){if(u.m)take=false;else{plan=openPlan([...h,top],u.cs);take=plan.ok}}if(LEVEL==='facile'&&Math.random()<.45)take=false}
  if(take){const tk=R.takeAll?H.disc.splice(0):[H.disc.pop()];h.push(...tk);msg(`🤖 Il computer prende ${tk.length>1?'gli scarti ('+tk.length+' carte)':'il '+fname(top)}`);render();await wait(800);if(Q.v)return;
   if(plan){plan.melds.forEach(cs=>newMeld(1,cs));H.op[1]=true;msg('🤖 Il computer apre!');render();await wait(800)}
   else if(u.m)attach(1,u.m,[top]);else newMeld(1,u.cs);afterEmpty(1)}
  else{const c=D.pop();h.push(c);msg('🤖 Il computer pesca dal mazzo');render();await wait(650)}
  if(Q.v)return;
  if(R.o40&&!H.op[1]){const pl=openPlan(H.h[1],null);if(pl.ok){pl.melds.forEach(cs=>newMeld(1,cs));H.op[1]=true;msg('🤖 Il computer apre con '+pl.melds.length+' giochi!');render();await wait(900)}}
  else await cpuMelds();
  if(Q.v)return;if(!R.o40||H.op[1])await cpuAttach();if(Q.v)return;
  const hh=H.h[1];if(!hh.length){H.over=true;H.closer=1;return}
  if(hh.length===1&&R.pozz&&H.tp[1]&&!hasBur(1)){/* non può chiudere: scarta comunque? no: tiene la carta e passa */msg('🤖 Il computer passa');render();await wait(600);return}
  const c=chooseDiscard(1);rm(1,[c]);H.disc.push(c);H.must=null;sfx('card');let extra='';
  if(!hh.length){if(R.pozz&&!H.tp[1]){takePozz(1);extra=' e prende il pozzetto'}else{H.over=true;H.closer=1;extra=' e <b>chiude!</b>'}}
  msg(`🤖 Il computer scarta ${fname(c)}${extra}`);render();await wait(900)}

 (async()=>{render();while(!H.over&&!Q.v){if(H.turn===0)await human();else await cpu();if(Q.v)return;if(H.over)break;H.turn^=1}
  if(Q.v){fin(null);return}render();await wait(1000);fin({res:score(),closer:H.closer})})();
})}

/* =================================================================
   MENU: aggiungo i nuovi giochi sotto quelli che c'erano
   ================================================================= */
const NEW={scopone:()=>scopaGame('scopone'),briscola4,asso:()=>scopaGame('asso'),q15:()=>scopaGame('q15'),pinnacolo:()=>rummy('pinnacolo'),burraco:()=>rummy('burraco'),scala40:()=>rummy('scala40')};
const _menu=window.menu;
window.menu=function(){_menu();try{const btns=app.querySelectorAll('.big-btn[data-g]');const ref=btns[btns.length-1];if(!ref)return;
 const t=document.createElement('div');t.innerHTML=`<div class="sec">🇮🇹 Altri giochi con le carte italiane</div>
 <button class="big-btn" data-n="scopone"><span class="e">🤝</span><span>Scopone scientifico<small>In 4 · tu e il compagno contro due</small></span></button>
 <button class="big-btn" data-n="briscola4"><span class="e">👥</span><span>Briscola in 4<small>A coppie · carica il compagno!</small></span></button>
 <button class="big-btn" data-n="asso"><span class="e">🅰️</span><span>Asso piglia tutto<small>Come la scopa · l'Asso prende tutto</small></span></button>
 <button class="big-btn" data-n="q15"><span class="e">🔢</span><span>Scopa a 15<small>Prendi quello che fa 15 con la tua carta</small></span></button>
 <div class="sec">🂡 Con le carte francesi</div>
 <button class="big-btn" data-n="burraco" style="background:linear-gradient(#fff,#ffd6dc);box-shadow:0 5px 0 #b04050"><span class="e">♦️</span><span>Burraco<small>Scale, tris, pozzetto e burraco</small></span></button>
 <button class="big-btn" data-n="pinnacolo" style="background:linear-gradient(#fff,#dfe6ff);box-shadow:0 5px 0 #4058b0"><span class="e">♠️</span><span>Pinnacolo<small>Prendi gli scarti e cala i giochi</small></span></button>
 <button class="big-btn" data-n="scala40" style="background:linear-gradient(#fff,#d9f5df);box-shadow:0 5px 0 #3a9a5a"><span class="e">♣️</span><span>Scala 40<small>Apri con 40 punti · a 101 si perde</small></span></button>
 <p class="hint">Questi giochi si fanno contro il computer.</p>`;
 ref.after(...t.childNodes);
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=async()=>{const g=b.dataset.n;await showRules(g);NEW[g]()})}catch(e){console.warn(e)}};
window.RVC2={NEW,analyze,RU,findMelds};
if(app.querySelector('.big-btn[data-g]')&&!app.querySelector('[data-n]'))menu();
const hh=(location.hash||'').slice(1);if(NEW[hh])setTimeout(()=>{const b=document.querySelector(`[data-n="${hh}"]`);b&&b.click()},60);
})();
