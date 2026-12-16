# Trainingsplan-Coach

Fußballer geben ihr Profil ein (Liga, Position, Ziel, Zeit, Equipment) und bekommen einen individuellen
Trainingsplan. Jede Übung ist mit einer wissenschaftlichen Studie belegt.

Alles läuft in kostenlosen Tarifen. Bezahlt werden nur die Claude-API-Aufrufe.

## Aufbau
```
web/        Webseite (React). Läuft auf GitHub Pages, später per Capacitor als App
  src/firebase-config.ts   Firebase-Zugangsdaten (nicht geheim)
  src/config.ts            Adresse des KI-Servers (Cloudflare Worker)
  src/komponenten/         Formular, Plan-Ansicht, "Meine Pläne"
worker/     KI-Server (Cloudflare Worker): prüft Anmeldung, Tageslimit, startet den Agenten
  src/agent.ts             Agent: Studien recherchieren -> Plan erstellen -> Quellen prüfen
  src/prompts.ts           Regeln für den Agenten (z. B. Niveau je Liga)
  wrangler.toml            Worker-Einstellungen (Limit, erlaubte Webseiten, KV-ID)
firestore.rules            Sicherheitsregeln der Datenbank (in der Firebase Console einfügen)
```

## Ablauf
1. Die Webseite meldet den Nutzer bei Firebase an (anonym).
2. Sie schickt das Profil mit dem Anmelde-Token an den Worker.
3. Der Worker prüft Token und Tageslimit, ruft Claude auf (Websuche nur auf wissenschaftlichen Seiten)
   und meldet den Fortschritt live zurück.
4. Die Webseite speichert den fertigen Plan in Firestore unter `nutzer/{uid}/plaene`.

## Kostenlos-Tarife
- Firebase Spark: Anmeldung + Firestore (50.000 Lesezugriffe/Tag)
- Cloudflare Workers Free: 100.000 Anfragen/Tag, KV für das Tageslimit
- GitHub Pages: Webseite

## Veröffentlichen
- Webseite: automatisch bei jeder Änderung in `web/` (GitHub Actions -> GitHub Pages)
- Worker: automatisch, wenn der Worker in Cloudflare mit diesem Repository verbunden ist (Root: `worker`)

## Einstellungen ändern
- Pläne pro Tag, erlaubte Webseiten: `worker/wrangler.toml`
- Regeln für den Agenten (Niveau je Liga, Sprache, Sicherheit): `worker/src/prompts.ts`
- Erlaubte Studien-Webseiten: `ERLAUBTE_DOMAINS` in `worker/src/agent.ts`
