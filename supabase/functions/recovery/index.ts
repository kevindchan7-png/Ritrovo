// Recupero account senza email: ogni utente ha un codice di recupero personale.
//  - action "create" (utente loggato): genera un codice nuovo e lo restituisce una sola volta
//  - action "status" (utente loggato): dice se il codice esiste
//  - action "reset"  (senza login): nome utente + codice + nuova password
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMAIN = "@utenti.ritrovo.app";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const WORDS = ["LUNA", "SOLE", "DRAGO", "STELLA", "MARE", "VENTO", "FUOCO", "BOSCO", "LUPO", "GATTO", "TIGRE", "NUVOLA", "FIUME", "MONTE", "CORONA", "CASTELLO", "PIRATA", "SCIMMIA", "RAZZO", "COMETA", "VULCANO", "ISOLA", "FARO", "ROSA", "GUFO", "ORSO", "FALCO", "PERLA", "MAGO", "BRACE"];
const pick = () => WORDS[crypto.getRandomValues(new Uint32Array(1))[0] % WORDS.length];
const num = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
const norm = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");
async function hash(code: string, uid: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(norm(code) + ":" + uid));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  let body: { action?: string; username?: string; code?: string; password?: string } = {};
  try { body = await req.json(); } catch { /* vuoto */ }

  if (body.action === "reset") {
    const username = (body.username || "").trim().toLowerCase();
    const pw = body.password || "";
    if (!username || !body.code) return json({ error: "Scrivi nome utente e codice" }, 400);
    if (pw.length < 6) return json({ error: "La password deve avere almeno 6 caratteri" }, 400);
    const { data: row } = await admin.from("recovery_codes").select("*").eq("username", username).maybeSingle();
    if (!row) return json({ error: "Nome utente o codice sbagliati" }, 400);
    if (row.locked_until && new Date(row.locked_until) > new Date()) return json({ error: "Troppi tentativi: riprova tra un'ora o chiedi a Kevin" }, 429);
    if ((await hash(body.code, row.user_id)) !== row.code_hash) {
      const fails = (row.fails || 0) + 1;
      await admin.from("recovery_codes").update({ fails, locked_until: fails >= 5 ? new Date(Date.now() + 3600e3).toISOString() : null }).eq("user_id", row.user_id);
      return json({ error: "Nome utente o codice sbagliati" }, 400);
    }
    const { error } = await admin.auth.admin.updateUserById(row.user_id, { password: pw });
    if (error) return json({ error: error.message }, 400);
    await admin.from("recovery_codes").update({ fails: 0, locked_until: null }).eq("user_id", row.user_id);
    return json({ ok: true });
  }

  // le altre azioni richiedono il login
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who } = await admin.auth.getUser(token);
  const user = who?.user;
  if (!user?.email) return json({ error: "Devi essere entrato" }, 401);
  const username = user.email.toLowerCase().replace(DOMAIN, "");

  if (body.action === "status") {
    const { data } = await admin.from("recovery_codes").select("created_at").eq("user_id", user.id).maybeSingle();
    return json({ has: !!data, created: data?.created_at || null });
  }
  if (body.action === "create") {
    const code = `${pick()}-${num()}-${pick()}`;
    const { error } = await admin.from("recovery_codes").upsert({ user_id: user.id, username, code_hash: await hash(code, user.id), fails: 0, locked_until: null, created_at: new Date().toISOString() });
    if (error) return json({ error: error.message }, 400);
    return json({ code, username });
  }
  return json({ error: "Azione sconosciuta" }, 400);
});
