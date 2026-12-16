"""Lokaler Test ohne Firebase:  python test_lokal.py beispiele/kreisliga_stuermer.json"""
import json
import sys
from pathlib import Path

from agent import AgentFehler, erstelle_trainingsplan
from modelle import SpielerProfil


def als_markdown(ergebnis: dict, profil: SpielerProfil) -> str:
    p = ergebnis["plan"]
    z = [f"# Trainingsplan – {profil.position}, {profil.liga} (Ziel: {profil.ziel})", "",
         p["zusammenfassung"], ""]
    for w in p["wochen"]:
        z += [f"## Woche {w['woche']}: {w['schwerpunkt']}", ""]
        for e in w["einheiten"]:
            z += [f"### {e['tag']} – {e['titel']}", f"*Aufwärmen:* {e['aufwaermen']}", "",
                  "| Übung | Sätze | Wdh./Dauer | Pause | Evidenz |", "|---|---|---|---|---|"]
            for u in e["uebungen"]:
                z.append(f"| {u['name']} | {u['saetze']} | {u['wiederholungen_oder_dauer']} | "
                         f"{u['pause']} | {u['evidenzstaerke']} |")
            z.append("")
            for u in e["uebungen"]:
                z.append(f"- **{u['name']}:** {u['beschreibung']} _{u['begruendung']}_ "
                         f"([{u['quelle_titel']}]({u['quelle_url']}))")
            if e["hinweise"]:
                z.append(f"\n> {e['hinweise']}")
            z.append("")
    z += ["## Wie geht es weiter?", p["progression"], "", "## Sicherheit", p["sicherheitshinweise"],
          "", "_Kein Ersatz für ärztliche oder physiotherapeutische Beratung._"]
    if ergebnis["quellen_warnungen"]:
        z += ["", "## ⚠️ Nicht verifizierte Quellen"] + [f"- {w}" for w in ergebnis["quellen_warnungen"]]
    return "\n".join(z)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("Aufruf: python test_lokal.py <profil.json> [wochen]")
    pfad = Path(sys.argv[1])
    wochen = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    profil = SpielerProfil.model_validate_json(pfad.read_text(encoding="utf-8"))

    try:
        ergebnis = erstelle_trainingsplan(profil, wochen=wochen)
    except AgentFehler as e:
        sys.exit(f"Fehler: {e}")

    ausgabe = Path("ausgabe")
    ausgabe.mkdir(exist_ok=True)
    (ausgabe / f"{pfad.stem}.json").write_text(json.dumps(ergebnis, ensure_ascii=False, indent=2), encoding="utf-8")
    (ausgabe / f"{pfad.stem}.md").write_text(als_markdown(ergebnis, profil), encoding="utf-8")
    print(f"\nFertig: ausgabe/{pfad.stem}.md und ausgabe/{pfad.stem}.json")
    if ergebnis["quellen_warnungen"]:
        print(f"Achtung: {len(ergebnis['quellen_warnungen'])} Quelle(n) nicht verifiziert – siehe Plan.")


if __name__ == "__main__":
    main()
