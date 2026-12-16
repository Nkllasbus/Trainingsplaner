"""Fußball-Trainingsplan-Agent.

Ablauf:
  1. recherchiere()      -> Claude sucht wissenschaftliche Studien (nur seriöse Domains)
  2. erstelle_plan()     -> Claude baut daraus einen strukturierten Trainingsplan (JSON)
  3. pruefe_quellen()    -> Code prüft, dass jede Quelle wirklich in der Recherche vorkam
"""
import json
from typing import Any

import anthropic

from modelle import SpielerProfil, Trainingsplan

MODELL = "claude-opus-5-5"
BETAS = ["server-side-fallback-2026-07-01"]  # falls das Modell ablehnt: automatischer Ersatz

# Nur wissenschaftliche Quellen zulassen (Subdomains sind automatisch eingeschlossen)
ERLAUBTE_DOMAINS = [
    "ncbi.nlm.nih.gov",        # PubMed + PubMed Central
    "europepmc.org",
    "doi.org",
    "bjsm.bmj.com",            # British Journal of Sports Medicine
    "journals.lww.com",        # J Strength Cond Res (NSCA)
    "frontiersin.org",
    "mdpi.com",
    "link.springer.com",       # Sports Medicine
    "journals.sagepub.com",    # Am J Sports Med
    "tandfonline.com",         # J Sports Sciences
    "onlinelibrary.wiley.com", # Scand J Med Sci Sports
    "sciencedirect.com",
    "journals.humankinetics.com",
    "jssm.org",
    "journals.plos.org",
    "semanticscholar.org",
]

WEB_TOOLS = [
    {"type": "web_search_20260318", "name": "web_search", "max_uses": 8,
     "allowed_domains": ERLAUBTE_DOMAINS},
    {"type": "web_fetch_20260318", "name": "web_fetch", "max_uses": 8,
     "allowed_domains": ERLAUBTE_DOMAINS},
]

SYSTEM_RECHERCHE = """Du bist ein evidenzbasierter Athletiktrainer und Sportwissenschaftler für Fußball.
Deine Aufgabe in diesem Schritt: wissenschaftliche Evidenz für das Ziel des Spielers recherchieren.

Vorgehen:
- Suche gezielt nach Meta-Analysen, systematischen Reviews und RCTs, bevorzugt mit Fußballspielern
  (sonst Teamsportarten). Suche auf Englisch, das liefert deutlich mehr Treffer.
- Öffne die wichtigsten Treffer (Abstract reicht) und lies die Kernergebnisse.
- Berücksichtige Leistungsniveau, Alter, Zeitbudget und Verletzungen des Spielers.

Antworte am Ende mit Recherche-Notizen auf Deutsch:
1. Für jede relevante Studie: Titel, Jahr, URL (exakt wie gefunden), Studientyp, Stichprobe,
   Kernergebnis (mit Effektgröße/Zahlen falls vorhanden), welche Übungen/Protokolle wirksam waren.
2. Fazit: Welche Übungen und welche Dosierung (Sätze, Wiederholungen, Häufigkeit, Wochen) sind für
   diesen Spieler am besten belegt? Wo ist die Evidenz schwach?

Regeln: Erfinde niemals Studien, Zahlen oder URLs. Nenne nur Quellen, die du tatsächlich gefunden hast."""

SYSTEM_PLAN = """Du bist ein evidenzbasierter Athletiktrainer für Fußball und erstellst individuelle Trainingspläne.

Niveau-Logik:
- Kreisliga/Kreisoberliga: wenig Zeit und Equipment, Fokus auf Grundlagen, einfache Übungen, die man
  auf dem Platz oder zu Hause machen kann.
- Bezirks-/Landesliga: moderate Belastung, einfache Periodisierung.
- Oberliga/Regionalliga und höher: höhere Belastung, saubere Periodisierung, Belastungssteuerung
  rund um den Spieltag (keine harten Einheiten 1-2 Tage vor dem Spiel, Regeneration danach).

Regeln:
- Verwende NUR Übungen, die durch die Recherche-Notizen belegt sind. Jede Übung bekommt genau eine
  Quelle; quelle_url muss exakt eine URL aus der Liste ERLAUBTE QUELLEN sein.
- Halte dich an das Zeitbudget (Trainingstage und Dauer) und das vorhandene Equipment.
- Plane steigernd (Progression) über die Wochen.
- Bei Verletzungen oder Schmerzen: keine Reha-Übungen verordnen, sondern auf Arzt/Physiotherapeut verweisen.
- Schreibe auf Deutsch, verständlich für Amateurspieler."""


class AgentFehler(Exception):
    pass


def _sammle_urls(obj: Any, gefunden: set[str]) -> None:
    """Sammelt rekursiv alle 'url'-Felder aus den Such-/Abrufergebnissen."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == "url" and isinstance(v, str):
                gefunden.add(v)
            else:
                _sammle_urls(v, gefunden)
    elif isinstance(obj, list):
        for v in obj:
            _sammle_urls(v, gefunden)


def _profil_text(profil: SpielerProfil) -> str:
    return json.dumps(profil.model_dump(), ensure_ascii=False, indent=2)


def recherchiere(client: anthropic.Anthropic, profil: SpielerProfil, log=print) -> tuple[str, set[str]]:
    """Schritt 1: Studienrecherche. Gibt (Notizen, gefundene URLs) zurück."""
    messages: list[dict] = [{
        "role": "user",
        "content": f"Recherchiere die wissenschaftliche Evidenz für diesen Spieler:\n\n{_profil_text(profil)}",
    }]
    urls: set[str] = set()

    for _ in range(5):  # max. 5 Fortsetzungen bei langen Recherchen
        with client.beta.messages.stream(
            model=MODELL,
            max_tokens=64000,
            system=SYSTEM_RECHERCHE,
            tools=WEB_TOOLS,
            messages=messages,
            output_config={"effort": "high"},
            betas=BETAS,
            fallbacks="default",
        ) as stream:
            for event in stream:
                if event.type == "content_block_start" and event.content_block.type == "server_tool_use":
                    log("Suche Studien …" if event.content_block.name == "web_search" else "Lese Studie …")
            antwort = stream.get_final_message()

        for block in antwort.content:
            _sammle_urls(block.model_dump(), urls)

        if antwort.stop_reason == "refusal":
            raise AgentFehler("Die Anfrage wurde vom Modell abgelehnt.")
        if antwort.stop_reason == "pause_turn":  # Server-Tools brauchen mehr Zeit -> fortsetzen
            messages.append({"role": "assistant", "content": antwort.content})
            continue
        break

    notizen = "\n".join(b.text for b in antwort.content if b.type == "text").strip()
    if not notizen:
        raise AgentFehler(f"Recherche lieferte keinen Text (stop_reason={antwort.stop_reason}).")
    return notizen, urls


def erstelle_plan(client: anthropic.Anthropic, profil: SpielerProfil, notizen: str,
                  urls: set[str], wochen: int = 4) -> Trainingsplan:
    """Schritt 2: strukturierten Trainingsplan aus den Recherche-Notizen bauen."""
    quellen = "\n".join(sorted(urls)) or "(keine)"
    prompt = (
        f"SPIELERPROFIL:\n{_profil_text(profil)}\n\n"
        f"RECHERCHE-NOTIZEN:\n{notizen}\n\n"
        f"ERLAUBTE QUELLEN (URLs):\n{quellen}\n\n"
        f"Erstelle einen Trainingsplan über {wochen} Wochen."
    )
    with client.beta.messages.stream(
        model=MODELL,
        max_tokens=64000,
        system=SYSTEM_PLAN,
        messages=[{"role": "user", "content": prompt}],
        output_format=Trainingsplan,
        output_config={"effort": "medium"},
        betas=BETAS,
        fallbacks="default",
    ) as stream:
        antwort = stream.get_final_message()

    if antwort.stop_reason == "refusal":
        raise AgentFehler("Die Planerstellung wurde vom Modell abgelehnt.")
    if antwort.stop_reason == "max_tokens":
        raise AgentFehler("Plan zu lang (max_tokens erreicht).")
    return antwort.parsed_output


def _norm(url: str) -> str:
    return url.split("#")[0].rstrip("/").lower().replace("http://", "https://")


def pruefe_quellen(plan: Trainingsplan, urls: set[str]) -> list[str]:
    """Schritt 3: Jede zitierte URL muss in der Recherche vorgekommen sein."""
    bekannt = {_norm(u) for u in urls}
    warnungen = []
    for w in plan.wochen:
        for e in w.einheiten:
            for u in e.uebungen:
                if _norm(u.quelle_url) not in bekannt:
                    warnungen.append(f"Woche {w.woche}, {e.tag}, '{u.name}': Quelle nicht verifiziert ({u.quelle_url})")
    return warnungen


def erstelle_trainingsplan(profil: SpielerProfil, wochen: int = 4, log=print) -> dict:
    """Komplettlauf - diese Funktion ruft später dein Backend/deine App auf."""
    client = anthropic.Anthropic()  # liest ANTHROPIC_API_KEY aus der Umgebung
    log("Recherchiere wissenschaftliche Studien …")
    notizen, urls = recherchiere(client, profil, log=log)
    log(f"{len(urls)} Quellen gefunden")
    log("Erstelle Trainingsplan …")
    plan = erstelle_plan(client, profil, notizen, urls, wochen=wochen)
    log("Prüfe Quellen …")
    warnungen = pruefe_quellen(plan, urls)
    return {
        "spieler_id": profil.spieler_id,
        "plan": plan.model_dump(),
        "recherche_notizen": notizen,
        "gefundene_quellen": sorted(urls),
        "quellen_warnungen": warnungen,
    }
