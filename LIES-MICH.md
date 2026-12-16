# Trainingsplaner

- `www/` ist die ganze App. Sie läuft im Browser und wird von Capacitor unverändert verpackt.
  - `css/app.css` Design (Farben oben in `:root`), `js/data.js` Übungen, `js/rules.js` Regeln, `js/prompt.js` Auftrag an die KI
  - `js/ai.js` KI-Anbindung, `js/store.js` Speicher, `js/native.js` Handy-Funktionen, `js/games.js` Verein und Spiele, `js/app.js` Oberfläche
- `server/` ist der KI-Server für Cloudflare.

## Im Browser starten
`npm run web`, dann http://localhost:8080

## KI-Server
1. Im Ordner `server`: `npx wrangler login`, dann `npx wrangler kv namespace create LIMIT` und die id in `wrangler.toml` eintragen
2. `npx wrangler secret put ANTHROPIC_API_KEY`
3. `npx wrangler deploy`, die Adresse muss zu `KI_URL` in `www/js/config.js` passen

Oder ohne Terminal: `server/worker-fertig.js` im Cloudflare-Dashboard einfügen (wird mit `npm run worker` erzeugt)

## App bauen
`npm install`, `npx cap add ios` und/oder `npx cap add android`, danach nach jeder Änderung `npx cap sync`.
iPhone: `npx cap open ios` (Mac mit Xcode). Android: `npx cap open android` (Android Studio).
Symbol: `icons/icon-1024.png`.

## Spieltermine
Quellen: Websuche durch Claude (Nutzer bestätigt), Kalenderdatei (.ics), Eingabe von Hand.
BFV, fussball.de und FuPa werden nicht automatisch ausgelesen. Der BFV verlangt dafür eine schriftliche Zustimmung.
Liegt eine Erlaubnis mit Schnittstelle vor, nur `findGames()` in `js/games.js` und den Teil `mode=="spiele"` in `server/worker.js` ersetzen.
