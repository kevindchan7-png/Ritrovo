/* Storia condivisa dei mini-giochi di Ritrovo.
   Ogni gioco è una "prova": la prima volta un personaggio spiega perché la fai,
   e la prima vittoria riporta una stella al Castello delle Stelle (salvata in lyra_stars). */
(function(){
  const PROVE={
    kart:{who:'🔧 Gina la Meccanica',t:'Il Gran Premio di Ritrovo',goal:'Arriva 1° in una gara',
      txt:'Quando la Corona si è spezzata, una stella del castello è caduta proprio sul traguardo! Adesso è il trofeo del Gran Premio. Arriva primo e riportala al castello.'},
    scimmie:{who:'🐵 Bubu, guardiano del parco',t:'Le scimmie in fuga',goal:'Completa un mondo battendo il capo delle scimmie',
      txt:'La magia del Re Nero ha fatto impazzire le mie scimmie: sono scappate in mondi lontani e il loro capo si è portato via una stella! Catturale tutte e acchiappa il capo.'},
    calcio:{who:'🦜 Capo Tucano',t:'La Coppa della Giungla',goal:'Vinci una partita',
      txt:'Noi della giungla custodiamo una stella caduta dal cielo. La diamo solo a chi ci batte a calcio: è la legge della giungla!'},
    torre:{who:'🧘 Maestra Aria',t:'La Torre del Cielo',goal:'Vinci un incontro',
      txt:'Nella Sala Bianca si allenano i Guardiani di Ritrovo. Il Re Nero è forte: prima di affrontarlo devi saper combattere. Vinci un incontro e la Torre ti affiderà la sua stella.'},
    traditore:{who:'🕵️ Ispettrice Vega',t:'La spia del Re Nero',goal:'Vinci una partita',
      txt:'Qualcuno in città passa segreti al Re Nero. Raccogli gli indizi e smaschera il traditore: la Guardia ti darà la stella sequestrata alla spia.'}};
  const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}};
  const nStars=()=>Object.keys(get('lyra_stars')).length;
  function css(){if(document.getElementById('rvsCss'))return;const s=document.createElement('style');s.id='rvsCss';s.textContent=`
#rvs{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;background:rgba(8,4,20,.72);padding:18px;animation:rvsIn .35s;font-family:"Fredoka",system-ui,-apple-system,sans-serif}
#rvs .c{width:min(420px,100%);background:linear-gradient(160deg,#2a1a5e,#1a1030);border:2px solid rgba(255,210,63,.55);border-radius:22px;padding:20px;color:#fff;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#rvs .k{font:700 11px system-ui;letter-spacing:.25em;color:#ffd9a0;opacity:.85}#rvs h2{margin:6px 0 2px;font-size:24px}#rvs .w{font-size:15px;color:#ffd23f;margin-bottom:10px}
#rvs p{font-size:16px;line-height:1.45;margin:0 0 12px;text-align:left}#rvs .g{background:rgba(255,210,63,.14);border-radius:12px;padding:9px;font-weight:700;margin-bottom:14px}
#rvs button{border:0;border-radius:14px;padding:12px 22px;font-weight:700;font-size:17px;font-family:inherit;color:#2a1200;background:linear-gradient(135deg,#ffd23f,#ff7a2a);box-shadow:0 4px 0 rgba(0,0,0,.3);width:100%}
#rvs .big{font-size:64px;line-height:1;margin:4px 0;animation:rvsSp 1.6s ease-in-out infinite}
@keyframes rvsIn{from{opacity:0}to{opacity:1}}@keyframes rvsSp{0%,100%{transform:scale(1) rotate(-6deg)}50%{transform:scale(1.15) rotate(6deg)}}`;document.head.appendChild(s)}
  function card(html){css();const old=document.getElementById('rvs');if(old)old.remove();const d=document.createElement('div');d.id='rvs';d.innerHTML=`<div class="c">${html}<button>Ok, andiamo!</button></div>`;document.body.appendChild(d);
    return new Promise(r=>{const close=()=>{d.remove();r()};d.querySelector('button').onclick=close;d.onclick=e=>{if(e.target===d)close()}})}
  function intro(id,force){const P=PROVE[id];if(!P)return Promise.resolve();const seen=get('rv_prove_viste');if(seen[id]&&!force)return Promise.resolve();seen[id]=1;try{localStorage.setItem('rv_prove_viste',JSON.stringify(seen))}catch(e){}
    const done=get('lyra_stars')['mg_'+id];
    return card(`<div class="k">PROVA DI RITROVO</div><h2>${P.t}</h2><div class="w">${P.who}</div><p>${P.txt}</p><div class="g">${done?'⭐ Stella già riportata al castello':'🎯 '+P.goal+' → ⭐ una stella per il castello'}</div>`)}
  function win(id){try{localStorage.setItem('rv_wins_'+id,String((+localStorage.getItem('rv_wins_'+id)||0)+1))}catch(e){}const P=PROVE[id];if(!P)return;const s=get('lyra_stars');if(s['mg_'+id])return;s['mg_'+id]=1;try{localStorage.setItem('lyra_stars',JSON.stringify(s));localStorage.setItem('rv_xp_bonus',String((+localStorage.getItem('rv_xp_bonus')||0)+100))}catch(e){}
    setTimeout(()=>card(`<div class="k">PROVA SUPERATA</div><div class="big">⭐</div><h2>Stella recuperata!</h2><div class="w">${P.who}</div><p style="text-align:center">«Ce l'hai fatta! Riportala al Castello delle Stelle.»</p><div class="g">⭐ Ora hai ${nStars()} ${nStars()===1?'stella':'stelle'} · +100 esperienza</div>`),1200)}
  window.RVS={PROVE,intro,win,card};
  const id=document.currentScript&&document.currentScript.dataset.prova;
  if(id){const go=()=>setTimeout(()=>intro(id),1800);if(document.readyState==='complete')go();else addEventListener('load',go)}
})();
