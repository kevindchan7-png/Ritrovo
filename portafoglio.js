/* Portafoglio di Ritrovo: legge e aggiorna le monete del profilo (le stesse della piazza).
   Le monete sono solo del gioco: non si comprano e non valgono soldi veri.
   Uso: await RVW.load()  ->  RVW.coins ;  await RVW.add(n)  (n negativo = spesa) ;  RVW.stake(opts) -> puntata scelta */
(function(){
  const URL='https://zpsgrerlehpqzcqecbvx.supabase.co',KEY='sb_publishable_EkWuy9Nq2UrVoib19DTeDw_hhZMnfqg';
  let sb=null,uid=null,coins=0,name='',loaded=false;const subs=[];
  function client(){if(!sb){try{if(window.parent!==window&&window.parent.rvSB)sb=window.parent.rvSB}catch(_){}}if(!sb&&window.supabase)sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true}});return sb}
  function emit(){subs.forEach(f=>{try{f(coins)}catch(e){}})}
  async function load(){const c=client();if(!c)return null;try{const {data}=await c.auth.getSession();const u=data&&data.session&&data.session.user;if(!u){loaded=true;return null}uid=u.id;
      const r=await c.from('profiles').select('coins,display_name').eq('id',uid).single();coins=(r.data&&r.data.coins)||0;name=(r.data&&r.data.display_name)||'';loaded=true;emit();return coins}catch(e){loaded=true;return null}}
  let queue=Promise.resolve();
  function add(n){n=Math.round(n);if(!n)return Promise.resolve(coins);queue=queue.then(async()=>{if(!uid)await load();
      if(!uid){if(n>0)try{localStorage.setItem('rv_pending_coins',String((+localStorage.getItem('rv_pending_coins')||0)+n))}catch(e){}return coins}
      try{const r=await sb.from('profiles').select('coins').eq('id',uid).single();coins=Math.max(0,((r.data&&r.data.coins)||0)+n);await sb.from('profiles').update({coins}).eq('id',uid)}catch(e){coins=Math.max(0,coins+n)}emit();return coins});return queue}
  /* finestra per scegliere la puntata (stile Ritrovo) */
  function stake(o){o=o||{};return new Promise(res=>{const max=Math.max(0,coins);const opts=(o.chips||[10,25,50,100,250,500,1000,2500,5000,10000]).filter(v=>v<=max);if(max>0&&!opts.includes(max)&&max<=1e6)opts.push(max);
      const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(6,30,40,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,sans-serif';
      el.innerHTML=`<div style="width:min(420px,100%);background:#fff;border-radius:24px;padding:20px 18px;color:#0d3b4a;box-shadow:0 24px 60px rgba(0,0,0,.35)">
        <div style="font:900 28px system-ui;letter-spacing:-.02em">${o.title||'Punta le monete'}</div><div style="width:54px;height:6px;border-radius:3px;background:#ff8a3d;margin:8px 0 10px"></div>
        <div style="font:700 14px system-ui;color:#4b6f7c;margin-bottom:12px">${o.sub||'Se vinci raddoppi la puntata, se perdi la perdi.'}<br>Hai <b style="color:#0d3b4a">${max} 🪙</b></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${opts.map(v=>`<button data-v="${v}" style="flex:1 1 28%;padding:14px 6px;border:0;border-radius:16px;background:${v===max?'#e0304a':'#ff8a3d'};color:#fff;font:900 18px system-ui">${v===max?'🔥 Tutto '+v:v+' 🪙'}</button>`).join('')}</div>
        ${opts.length?'':'<p style="font:700 14px system-ui">Non hai abbastanza monete per puntare: giochi per divertimento.</p>'}
        <button data-v="0" style="width:100%;margin-top:10px;padding:14px;border:0;border-radius:16px;background:#eef4f6;color:#0d3b4a;font:900 16px system-ui">Gioca senza puntare</button></div>`;
      el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{el.remove();res(+b.dataset.v)});document.body.appendChild(el)})}
  window.RVW={load,add,stake,onChange:f=>subs.push(f),get coins(){return coins},get uid(){return uid},get name(){return name},get loaded(){return loaded}};
})();
