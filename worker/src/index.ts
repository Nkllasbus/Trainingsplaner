// Cloudflare Worker: nimmt Anfragen der Webseite/App an und startet den Agenten.
// Der Claude-Schlüssel liegt nur hier (als Secret), nie in der Webseite oder App.
import { createRemoteJWKSet, jwtVerify } from "jose";
import { AgentFehler, erstelleTrainingsplan } from "./agent";

interface Env {
  ANTHROPIC_API_KEY: string;
  FIREBASE_PROJECT_ID: string;
  ALLOWED_ORIGINS: string;
  PLAENE_PRO_TAG: string;
  LIMIT: KVNamespace;
}

// Herkünfte der späteren App (Capacitor) sind immer erlaubt
const APP_ORIGINS = ["capacitor://localhost", "https://localhost", "http://localhost"];
const GOOGLE_KEYS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

const LIGEN = ["Kreisliga", "Kreisoberliga", "Bezirksliga", "Landesliga", "Verbandsliga", "Oberliga", "Regionalliga", "3. Liga oder höher", "Jugend"];
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

const text = (v: unknown, max: number) => String(v ?? "").slice(0, max).trim();
const zahl = (v: unknown, min: number, max: number, std: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : std;
};
const liste = (v: unknown, max: number, laenge = 60) =>
  (Array.isArray(v) ? v : []).slice(0, max).map((x) => text(x, laenge)).filter(Boolean);

/** Nur erwartete Felder übernehmen und begrenzen (schützt vor Missbrauch und hohen Kosten). */
function profilBereinigen(p: Record<string, unknown>) {
  return {
    alter: zahl(p.alter, 8, 70, 20),
    liga: LIGEN.includes(String(p.liga)) ? String(p.liga) : "Kreisliga",
    position: text(p.position, 40) || "Feldspieler",
    ziel: text(p.ziel, 200),
    trainingstage_pro_woche: zahl(p.trainingstage_pro_woche, 1, 6, 2),
    dauer_pro_einheit_min: zahl(p.dauer_pro_einheit_min, 15, 150, 60),
    equipment: liste(p.equipment, 15),
    verletzungen: liste(p.verletzungen, 5, 200),
    spieltag: TAGE.includes(String(p.spieltag)) ? String(p.spieltag) : "Sonntag",
    mannschaftstraining_tage: liste(p.mannschaftstraining_tage, 7).filter((t) => TAGE.includes(t)),
    zusatzinfos: text(p.zusatzinfos, 500),
  };
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const origin = req.headers.get("Origin") ?? "";
    const erlaubt = [...APP_ORIGINS, ...env.ALLOWED_ORIGINS.split(",").map((s) => s.trim())].includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": erlaubt ? origin : "null",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    };
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!erlaubt) return json(403, { fehler: "Herkunft nicht erlaubt" });
    if (req.method !== "POST") return json(405, { fehler: "Nur POST" });
    if (!env.ANTHROPIC_API_KEY || !env.LIMIT) return json(500, { fehler: "Server nicht fertig eingerichtet" });

    // 1) Anmeldung prüfen (Firebase-Login der Webseite/App)
    let uid: string;
    try {
      const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
      const { payload } = await jwtVerify(token, GOOGLE_KEYS, {
        issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
        audience: env.FIREBASE_PROJECT_ID,
      });
      if (!payload.sub) throw new Error();
      uid = payload.sub;
    } catch {
      return json(401, { fehler: "Bitte neu anmelden" });
    }

    // 2) Eingaben lesen
    const roh = await req.text();
    if (roh.length > 20_000) return json(413, { fehler: "Anfrage zu groß" });
    let body: { profil?: Record<string, unknown>; wochen?: unknown };
    try { body = JSON.parse(roh); } catch { return json(400, { fehler: "Ungültige Anfrage" }); }
    const profil = profilBereinigen(body.profil ?? {});
    if (!profil.ziel) return json(400, { fehler: "Bitte ein Ziel angeben" });
    const wochen = zahl(body.wochen, 1, 8, 4);

    // 3) Tageslimit pro Nutzer und zusätzlich pro Anschluss (gegen viele anonyme Konten)
    const tag = new Date().toISOString().slice(0, 10);
    const maxNutzer = Number(env.PLAENE_PRO_TAG) || 3;
    const schluessel = [`${tag}:u:${uid}`, `${tag}:ip:${req.headers.get("CF-Connecting-IP") ?? "?"}`];
    const [nNutzer, nIp] = await Promise.all(schluessel.map(async (k) => Number(await env.LIMIT.get(k)) || 0));
    if (nNutzer >= maxNutzer || nIp >= maxNutzer * 5) {
      return json(429, { fehler: `Tageslimit erreicht (${maxNutzer} Pläne pro Tag). Morgen geht es weiter.` });
    }
    await Promise.all([
      env.LIMIT.put(schluessel[0], String(nNutzer + 1), { expirationTtl: 172800 }),
      env.LIMIT.put(schluessel[1], String(nIp + 1), { expirationTtl: 172800 }),
    ]);

    // 4) Agent starten und Fortschritt live als Zeilen (NDJSON) an die Webseite streamen
    const { readable, writable } = new TransformStream();
    const schreiber = writable.getWriter();
    const enc = new TextEncoder();
    const senden = (obj: unknown) => schreiber.write(enc.encode(JSON.stringify(obj) + "\n")).catch(() => {});
    const herzschlag = setInterval(() => senden({ ping: 1 }), 15_000); // hält die Verbindung offen

    ctx.waitUntil((async () => {
      try {
        const ergebnis = await erstelleTrainingsplan(env.ANTHROPIC_API_KEY, profil, wochen, (t) => senden({ status: t }));
        await senden({ ergebnis, profil, wochen });
      } catch (e) {
        console.error(e);
        await senden({ fehler: e instanceof AgentFehler ? e.message : "Unerwarteter Fehler. Bitte später erneut versuchen." });
      } finally {
        clearInterval(herzschlag);
        await schreiber.close().catch(() => {});
      }
    })());

    return new Response(readable, { headers: { ...cors, "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
  },
};
