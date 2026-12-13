/* Ritrovo: i giochi si aprono sopra la piazza (iframe). Uscendo si torna dove eri, senza ricaricare la città. */
(function(){
  const GF={fr:null};
  const isGame=u=>u.origin===location.origin&&/\.html$/.test(u.pathname)&&!/\/(index|admin|privacy|elimina-account)\.html$/.test(u.pathname);
  const isHome=u=>u.origin===location.origin&&(/\/$/.test(u.pathname)||/\/index(\.html)?$/.test(u.pathname));
  function open(url){if(GF.fr)close(true);window.RV_GAME_OPEN=1;try{window.rvBeforeGame&&rvBeforeGame()}catch(_){}
    const f=document.createElement('iframe');f.src=url;f.allow='fullscreen; autoplay; clipboard-write';f.setAttribute('allowfullscreen','');
    f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#1a0f2e';document.body.appendChild(f);GF.fr=f;
    f.addEventListener('load',()=>{let w;try{w=f.contentWindow;if(isHome(new URL(w.location.href))){close();return}}catch(_){return}
      try{w.navigation&&w.navigation.addEventListener('navigate',e=>{let u;try{u=new URL(e.destination.url)}catch(_){return}if(isHome(u)&&e.cancelable){e.preventDefault();close()}})}catch(_){}
      try{w.document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target)return;let u;try{u=new URL(a.href,w.location.href)}catch(_){return}if(isHome(u)){e.preventDefault();close()}},true)}catch(_){}
      try{w.focus()}catch(_){}})}
  function close(quick){const f=GF.fr;GF.fr=null;if(f){try{f.src='about:blank'}catch(_){}f.remove()}window.RV_GAME_OPEN=0;if(!quick)try{window.rvAfterGame&&rvAfterGame()}catch(_){}}
  window.rvGameOpen=open;window.rvGameClose=close;
  try{if(window.navigation&&window.top===window)navigation.addEventListener('navigate',e=>{if(!e.cancelable||e.hashChange||e.downloadRequest||e.formData)return;let u;try{u=new URL(e.destination.url)}catch(_){return}if(isGame(u)){e.preventDefault();open(u.href)}})}catch(_){}
  addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.rv==='close')close()});
})();
