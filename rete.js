/* Ritrovo · rete più stabile per tutti i giochi online.
   - Se la connessione in tempo reale è caduta, i messaggi non vengono più sparati a raffica via HTTP
     (prima ogni movimento diventava una richiesta: centinaia al secondo, il server rallentava tutti).
     Ne lascio passare al massimo uno ogni 400 ms per tipo; gli altri si scartano (i giochi si rimettono in pari da soli).
   - Quando torni sull'app o torna la rete, la connessione si riapre subito. */
(function(){
  const S=window.supabase;if(!S||!S.RealtimeChannel||S.RealtimeChannel.prototype.__rvPatched)return;
  const P=S.RealtimeChannel.prototype;P.__rvPatched=true;const orig=P.send;const socks=new Set();const lastRest=new Map();
  P.send=function(msg,opts){try{if(this.socket)socks.add(this.socket)}catch(_){}
    try{if(msg&&msg.type==='broadcast'&&this.state!=='joined'){const k=(this.topic||'')+'|'+(msg.event||'');const now=Date.now();if(now-(lastRest.get(k)||0)<400)return Promise.resolve('ok');lastRest.set(k,now)}}catch(_){}
    return orig.call(this,msg,opts)};
  const kick=()=>{socks.forEach(s=>{try{if(!s.isConnected())s.connect()}catch(_){}})};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(kick,300)});addEventListener('online',()=>setTimeout(kick,300));setInterval(()=>{if(!document.hidden)kick()},15000);
})();
