# Trainingsplan-Coach

Webseite + KI-Agent auf Firebase: Fußballer geben ihr Profil ein (Liga, Position, Ziel, Zeit, Equipment) und bekommen einen
individuellen Trainingsplan, bei dem jede Übung mit einer wissenschaftlichen Studie belegt ist.

## Aufbau
```
fussball-agent/
├── web/                  Webseite (React). Läuft auf Firebase Hosting, später per Capacitor als App
│   └── src/
│       ├── firebase-config.ts   <- hier kommen deine Firebase-Daten rein
│       ├── App.tsx              Seitenaufbau + Navigation
│       └── komponenten/         Formular, Plan-Ansicht, "Meine Pläne"
├── functions/            Der KI-Agent (Python, Firebase Cloud Function)
│   ├── main.py           startet automatisch bei neuer Anfrage in Firestore
│   ├── agent.py          Recherche + Planerstellung mit Claude
│   ├── modelle.py        Spielerprofil + Trainingsplan
│   └── test_lokal.py     optional: Agent ohne Firebase testen
├── firestore.rules       Sicherheitsregeln der Datenbank
└── firebase.json         Firebase-Einstellungen
```

## So funktioniert es
1. Die Webseite legt in Firestore ein Dokument `anfragen/{id}` mit dem Spielerprofil an (`status: "neu"`).
2. Die Cloud Function `plan_erstellen` startet automatisch, recherchiert Studien, erstellt den Plan
   und schreibt den Fortschritt und das Ergebnis in dasselbe Dokument.
3. Die Webseite zeigt alles live an. Eine spätere App nutzt genau denselben Weg.

## Schutz
- Der Claude-API-Schlüssel liegt nur im Firebase Secret Manager (`ANTHROPIC_API_KEY`).
- Jeder Nutzer sieht nur seine eigenen Pläne (siehe `firestore.rules`).
- Maximal 3 Pläne pro Nutzer und 24 Stunden (`MAX_PLAENE_PRO_TAG` in `functions/main.py`).
