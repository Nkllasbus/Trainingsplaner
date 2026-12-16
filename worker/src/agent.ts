// Der KI-Agent: 1) Studien recherchieren  2) Plan erstellen  3) Quellen prüfen
import Anthropic from "@anthropic-ai/sdk";
import { PLAN_SCHEMA, type Trainingsplan } from "./schema";
import { SYSTEM_PLAN, SYSTEM_RECHERCHE } from "./prompts";

const MODELL = "claude-opus-5-5";
const BETAS = ["server-side-fallback-2026-07-01"]; // lehnt das Modell ab, springt ein Ersatzmodell ein
const ZEITLIMIT_MS = 15 * 60 * 1000;

// Nur wissenschaftliche Quellen (Subdomains sind automatisch eingeschlossen)
const ERLAUBTE_DOMAINS = [
  "ncbi.nlm.nih.gov", "europepmc.org", "doi.org", "bjsm.bmj.com", "journals.lww.com", "frontiersin.org",
  "mdpi.com", "link.springer.com", "journals.sagepub.com", "tandfonline.com", "onlinelibrary.wiley.com",
  "sciencedirect.com", "journals.humankinetics.com", "jssm.org", "journals.plos.org", "semanticscholar.org",
];

const WEB_TOOLS = [
  { type: "web_search_20260318", name: "web_search", max_uses: 8, allowed_domains: ERLAUBTE_DOMAINS },
  { type: "web_fetch_20260318", name: "web_fetch", max_uses: 8, allowed_domains: ERLAUBTE_DOMAINS },
] as const;

export class AgentFehler extends Error {}

export interface Ergebnis {
  plan: Trainingsplan;
  gefundene_quellen: string[];
  quellen_warnungen: string[];
}

/** Sammelt alle "url"-Felder aus Such- und Abrufergebnissen. */
function sammleUrls(obj: unknown, gefunden: Set<string>): void {
  if (Array.isArray(obj)) obj.forEach((v) => sammleUrls(v, gefunden));
  else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (k === "url" && typeof v === "string") gefunden.add(v);
      else if (k !== "encrypted_content") sammleUrls(v, gefunden);
    }
  }
}

const textVon = (content: { type: string }[]) =>
  content.filter((b): b is { type: "text"; text: string } => b.type === "text").map((b) => b.text).join("\n").trim();

function pruefeStop(stop: string | null, schritt: string) {
  if (stop === "refusal") throw new AgentFehler(`${schritt}: Anfrage wurde abgelehnt.`);
  if (stop === "max_tokens") throw new AgentFehler(`${schritt}: Antwort zu lang.`);
}

async function recherchiere(client: Anthropic, profilJson: string, urls: Set<string>): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: `Recherchiere die wissenschaftliche Evidenz für diesen Spieler:\n\n${profilJson}` },
  ];
  for (let i = 0; i < 5; i++) {
    const antwort = await client.beta.messages.create({
      model: MODELL,
      max_tokens: 32000,
      system: SYSTEM_RECHERCHE,
      tools: WEB_TOOLS as unknown as Anthropic.Beta.BetaToolUnion[],
      messages,
      output_config: { effort: "high" },
      betas: BETAS,
      fallbacks: "default",
    }, { timeout: ZEITLIMIT_MS });

    sammleUrls(antwort.content, urls);
    if (antwort.stop_reason === "pause_turn") { // lange Recherche: Server-Tools fortsetzen lassen
      messages.push({ role: "assistant", content: antwort.content as Anthropic.Beta.BetaContentBlockParam[] });
      continue;
    }
    pruefeStop(antwort.stop_reason, "Recherche");
    const notizen = textVon(antwort.content);
    if (!notizen) throw new AgentFehler("Recherche lieferte kein Ergebnis.");
    return notizen;
  }
  throw new AgentFehler("Recherche hat zu lange gedauert.");
}

async function erstellePlan(client: Anthropic, profilJson: string, notizen: string, urls: Set<string>, wochen: number) {
  const antwort = await client.beta.messages.create({
    model: MODELL,
    max_tokens: 32000,
    system: SYSTEM_PLAN,
    messages: [{
      role: "user",
      content: `SPIELERPROFIL:\n${profilJson}\n\nRECHERCHE-NOTIZEN:\n${notizen}\n\n` +
        `ERLAUBTE QUELLEN (URLs):\n${[...urls].sort().join("\n") || "(keine)"}\n\n` +
        `Erstelle einen Trainingsplan über ${wochen} Wochen.`,
    }],
    output_config: { effort: "medium", format: { type: "json_schema", schema: PLAN_SCHEMA } },
    betas: BETAS,
    fallbacks: "default",
  }, { timeout: ZEITLIMIT_MS });

  pruefeStop(antwort.stop_reason, "Planerstellung");
  try {
    return JSON.parse(textVon(antwort.content)) as Trainingsplan;
  } catch {
    throw new AgentFehler("Plan konnte nicht gelesen werden.");
  }
}

const norm = (u: string) => u.split("#")[0].replace(/\/+$/, "").toLowerCase().replace("http://", "https://");

function pruefeQuellen(plan: Trainingsplan, urls: Set<string>): string[] {
  const bekannt = new Set([...urls].map(norm));
  const warnungen: string[] = [];
  for (const w of plan.wochen) for (const e of w.einheiten) for (const u of e.uebungen) {
    if (!bekannt.has(norm(u.quelle_url))) warnungen.push(`Woche ${w.woche}, ${e.tag}, "${u.name}": Quelle nicht verifiziert`);
  }
  return warnungen;
}

/** Komplettlauf. `log` meldet den Fortschritt an die Webseite. */
export async function erstelleTrainingsplan(
  apiKey: string, profil: Record<string, unknown>, wochen: number, log: (t: string) => void,
): Promise<Ergebnis> {
  const client = new Anthropic({ apiKey });
  const profilJson = JSON.stringify(profil, null, 2);
  const urls = new Set<string>();

  log("Recherchiere wissenschaftliche Studien …");
  const notizen = await recherchiere(client, profilJson, urls);
  log(`${urls.size} Quellen gefunden. Erstelle Trainingsplan …`);
  const plan = await erstellePlan(client, profilJson, notizen, urls, wochen);
  log("Prüfe Quellen …");
  return { plan, gefundene_quellen: [...urls].sort(), quellen_warnungen: pruefeQuellen(plan, urls) };
}
