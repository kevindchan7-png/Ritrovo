/* Bottone "Torna a Ritrovo" sempre presente nei giochi: doppio tocco per uscire */
(function(){if(window.__rvEsci)return;window.__rvEsci=1;const go=()=>{const b=document.createElement('button');b.textContent='⌂ Ritrovo';
  b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 6px);z-index:99999;border:2px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(30,18,60,.82);color:#fff;font:700 13px Fredoka,system-ui,sans-serif;padding:6px 14px;box-shadow:0 3px 10px rgba(0,0,0,.35);opacity:.85';
  let armed=0,t=0;b.onclick=e=>{e.stopPropagation();if(armed){location.href='index.html';return}armed=1;b.textContent='Tocca ancora per uscire';b.style.background='rgba(200,60,60,.92)';clearTimeout(t);t=setTimeout(()=>{armed=0;b.textContent='⌂ Ritrovo';b.style.background='rgba(30,18,60,.82)'},2500)};
  ['touchstart','pointerdown','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));document.body.appendChild(b)};
  if(document.body)go();else addEventListener('DOMContentLoaded',go)})();
