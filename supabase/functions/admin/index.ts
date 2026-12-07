// Gestionale di Ritrovo: solo gli admin (ADMIN_USERNAMES) possono cercare utenti e reimpostare password.
// Gli account usano email finte: <nomeutente>@utenti.ritrovo.app
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMAIN = "@utenti.ritrovo.app";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const admins = (Deno.env.get("ADMIN_USERNAMES") || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

  // chi sta chiamando?
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: who } = await admin.auth.getUser(token);
  const me = who?.user?.email?.toLowerCase().replace(DOMAIN, "");
  if (!me || !admins.includes(me)) return json({ error: "Non sei un amministratore" }, 403);

  let body: { action?: string; q?: string; id?: string; password?: string } = {};
  try { body = await req.json(); } catch { /* vuoto */ }

  if (body.action === "search") {
    const q = (body.q || "").trim().toLowerCase();
    const { data: profs } = await admin.from("profiles").select("id, display_name").ilike("display_name", `%${q}%`).limit(30);
    const out: unknown[] = [];
    const seen = new Set<string>();
    for (const p of profs || []) {
      const { data } = await admin.auth.admin.getUserById(p.id);
      seen.add(p.id);
      out.push({ id: p.id, name: p.display_name, username: data?.user?.email?.replace(DOMAIN, ""), created: data?.user?.created_at, last: data?.user?.last_sign_in_at });
    }
    // anche per nome utente
    const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    for (const u of list?.users || []) {
      const un = (u.email || "").replace(DOMAIN, "");
      if (q && un.includes(q) && !seen.has(u.id)) out.push({ id: u.id, name: null, username: un, created: u.created_at, last: u.last_sign_in_at });
    }
    return json({ users: out });
  }

  if (body.action === "reset") {
    const pw = body.password || "";
    if (!body.id || pw.length < 6) return json({ error: "Serve un utente e una password di almeno 6 caratteri" }, 400);
    const { error } = await admin.auth.admin.updateUserById(body.id, { password: pw });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Azione sconosciuta" }, 400);
});
