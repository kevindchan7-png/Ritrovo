/* iPhone/iPad: grafica leggera di base (Safari chiude le pagine che usano troppa memoria) */
window.RV_IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* se la piazza viene caricata DENTRO il riquadro del gioco (tasto indietro su iPhone), chiudo il riquadro e basta */
(function(){try{if(window.top!==window&&window.parent.rvGameClose&&/\/(index(\.html)?)?$/.test(location.pathname)){window.parent.rvGameClose();try{window.stop()}catch(_){}}}catch(_){}})();
/* Ritrovo: i giochi si aprono sopra la piazza (iframe). Uscendo si torna dove eri, senza ricaricare la città. */
(function(){
  const GF={fr:null};
  const isGame=u=>u.origin===location.origin&&/\.html$/.test(u.pathname)&&!/\/(index|admin|privacy|elimina-account)\.html$/.test(u.pathname);
  const isHome=u=>u.origin===location.origin&&(/\/$/.test(u.pathname)||/\/index(\.html)?$/.test(u.pathname));
  function open(url){if(GF.fr)close(true);window.RV_GAME_OPEN=1;window.RV_GAME_URL=url;try{window.rvBeforeGame&&rvBeforeGame()}catch(_){}
    const f=document.createElement('iframe');f.src=url;f.allow='fullscreen; autoplay; clipboard-write';f.setAttribute('allowfullscreen','');
    f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#1a0f2e';document.body.appendChild(f);GF.fr=f;
    f.addEventListener('load',()=>{let w;try{w=f.contentWindow;if(isHome(new URL(w.location.href))){close();return}}catch(_){return}
      try{w.navigation&&w.navigation.addEventListener('navigate',e=>{let u;try{u=new URL(e.destination.url)}catch(_){return}if(isHome(u)&&e.cancelable){e.preventDefault();close()}})}catch(_){}
      try{w.document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target)return;let u;try{u=new URL(a.href,w.location.href)}catch(_){return}if(isHome(u)){e.preventDefault();close()}},true)}catch(_){}
      try{w.focus()}catch(_){}})}
  function close(quick){const f=GF.fr;GF.fr=null;if(f){try{f.src='about:blank'}catch(_){}f.remove()}window.RV_GAME_OPEN=0;window.RV_GAME_URL=null;if(!quick)try{window.rvAfterGame&&rvAfterGame()}catch(_){}}
  window.rvGameOpen=open;window.rvGameClose=close;
  /* navigazione unica: i giochi si aprono nel riquadro anche su iPhone (che non ha la Navigation API) */
  window.rvNav=u=>{let x;try{x=new URL(u,location.href)}catch(_){location.href=u;return}if(window.top===window&&isGame(x))open(x.href);else location.href=u};
  window.RVLOC={set href(u){window.rvNav(u)},get href(){return location.href}};
  if(window.top===window)document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||e.defaultPrevented)return;let u;try{u=new URL(a.href,location.href)}catch(_){return}if(isGame(u)){e.preventDefault();open(u.href)}},true);
  try{if(window.navigation&&window.top===window)navigation.addEventListener('navigate',e=>{if(!e.cancelable||e.hashChange||e.downloadRequest||e.formData)return;let u;try{u=new URL(e.destination.url)}catch(_){return}if(isGame(u)){e.preventDefault();open(u.href)}})}catch(_){}
  addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.rv==='close')close()});
})();

/* Diagnosi uscite improvvise: se il telefono chiude la pagina (poca memoria) lo segnalo al riavvio e alleggerisco la grafica */
(function(){
  const LS=window.localStorage;let prev=null,bye=0;try{prev=JSON.parse(LS.getItem('rv_hb')||'null');bye=+LS.getItem('rv_bye')||0}catch(_){}
  let nav='';try{nav=(performance.getEntriesByType('navigation')[0]||{}).type||''}catch(_){}
  const abrupt=prev&&Date.now()-prev.t<10*60e3&&bye<prev.t-1000;
  if(abrupt){try{const n=(+LS.getItem('rv_crash_n')||0)+1;LS.setItem('rv_crash_n',String(n));if(n>=1)LS.setItem('rv_lowmem','1');
      const log=JSON.parse(LS.getItem('rv_crash_log')||'[]');log.push({t:Date.now(),game:prev.game||'piazza',nav});LS.setItem('rv_crash_log',JSON.stringify(log.slice(-20)))}catch(_){}
    const where=prev.game?decodeURIComponent((prev.game.split('/').pop()||'').replace('.html','').split('?')[0]):'la piazza';
    addEventListener('load',()=>setTimeout(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 70px);transform:translateX(-50%);z-index:2147483600;max-width:92%;background:#2a1a50;border:2px solid #ffd23f;border-radius:14px;padding:10px 14px;color:#fff;font:600 14px Fredoka,system-ui;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.4)';
      d.innerHTML='⚠️ Android ha chiuso Ritrovo in background mentre eri in <b>'+where+'</b> (succede quando cambi app e la memoria è piena). Ho alleggerito la grafica.'+(prev.game?'<br><button style="margin-top:8px;border:0;border-radius:12px;padding:8px 14px;font:700 14px Fredoka,system-ui;background:linear-gradient(#ffd85a,#ff9a1a);color:#4a2000">↩ Torna a '+where+'</button>':'');
      const bt=d.querySelector('button');if(bt)bt.onclick=e=>{e.stopPropagation();d.remove();window.rvGameOpen&&rvGameOpen(prev.game)};d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),15000)},4000))}
  const hb=()=>{try{LS.setItem('rv_hb',JSON.stringify({t:Date.now(),game:window.RV_GAME_URL||null}))}catch(_){}};hb();setInterval(hb,2000);
  addEventListener('pagehide',()=>{try{LS.setItem('rv_bye',String(Date.now()))}catch(_){}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){try{LS.setItem('rv_bye',String(Date.now()))}catch(_){}}else hb()});
})();
