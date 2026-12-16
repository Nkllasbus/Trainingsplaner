import type { SpielerProfil } from "../types";

export const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

export type Antworten = SpielerProfil & { wochen: number };

export type Frage =
  | { id: keyof Antworten; typ: "auswahl"; titel: string; hinweis?: string; optionen: { wert: string | number; text: string; info?: string }[]; eigenes?: string }
  | { id: keyof Antworten; typ: "mehrfach"; titel: string; hinweis?: string; optionen: string[]; keine?: string }
  | { id: keyof Antworten; typ: "zahl"; titel: string; hinweis?: string; min: number; max: number; einheit: string }
  | { id: keyof Antworten; typ: "tage"; titel: string; hinweis?: string }
  | { id: keyof Antworten; typ: "text"; titel: string; hinweis?: string; platzhalter: string; liste?: boolean };

// Reihenfolge der Fragen im Fragebogen. Die Liga-Werte müssen zu worker/src/index.ts passen.
export const FRAGEN: Frage[] = [
  { id: "ziel", typ: "auswahl", titel: "Was ist dein Ziel?", hinweis: "Darauf richtet der Coach deinen Plan aus.",
    optionen: [
      { wert: "Schneller werden (Antritt und Sprint)", text: "Schneller werden", info: "Antritt und Sprint" },
      { wert: "Stabiler werden (Rumpf und Zweikampf)", text: "Stabiler werden", info: "Rumpf und Zweikampf" },
      { wert: "Ausdauer verbessern", text: "Ausdauer verbessern", info: "90 Minuten Vollgas" },
      { wert: "Sprungkraft verbessern", text: "Sprungkraft", info: "Kopfball und Explosivität" },
      { wert: "Verletzungen vorbeugen", text: "Verletzungen vorbeugen", info: "Muskeln, Bänder, Gelenke" },
      { wert: "Beweglichkeit verbessern", text: "Beweglichkeit", info: "Mobilität und Dehnung" },
    ], eigenes: "Eigenes Ziel …" },
  { id: "liga", typ: "auswahl", titel: "In welcher Liga spielst du?",
    optionen: ["Kreisliga", "Kreisoberliga", "Bezirksliga", "Landesliga", "Verbandsliga", "Oberliga", "Regionalliga", "3. Liga oder höher", "Jugend"].map((l) => ({ wert: l, text: l })) },
  { id: "position", typ: "auswahl", titel: "Auf welcher Position spielst du?",
    optionen: ["Torwart", "Innenverteidiger", "Außenverteidiger", "Defensives Mittelfeld", "Zentrales Mittelfeld", "Offensives Mittelfeld", "Flügelspieler", "Stürmer"].map((l) => ({ wert: l, text: l })) },
  { id: "alter", typ: "zahl", titel: "Wie alt bist du?", min: 8, max: 60, einheit: "Jahre" },
  { id: "trainingstage_pro_woche", typ: "zahl", titel: "Wie oft willst du extra trainieren?", hinweis: "Zusätzlich zum Mannschaftstraining.", min: 1, max: 6, einheit: "× pro Woche" },
  { id: "dauer_pro_einheit_min", typ: "auswahl", titel: "Wie lange pro Einheit?",
    optionen: [20, 30, 45, 60, 75, 90].map((m) => ({ wert: m, text: `${m} Minuten` })) },
  { id: "mannschaftstraining_tage", typ: "tage", titel: "Wann ist Mannschaftstraining?", hinweis: "Tippe alle Tage an. An diesen Tagen plant der Coach nichts Hartes." },
  { id: "spieltag", typ: "auswahl", titel: "Wann ist meistens Spieltag?", optionen: TAGE.map((t) => ({ wert: t, text: t })) },
  { id: "equipment", typ: "mehrfach", titel: "Was hast du zur Verfügung?", hinweis: "Mehrfachauswahl möglich.",
    optionen: ["Hütchen", "Minibands", "Widerstandsbänder", "Kurzhanteln", "Kettlebells", "Langhantel", "Fitnessstudio", "Hürden", "Koordinationsleiter", "Sprintschlitten"],
    keine: "Nichts, nur mein Körpergewicht" },
  { id: "verletzungen", typ: "text", titel: "Hast du Verletzungen oder Beschwerden?", hinweis: "Eine pro Zeile. Wenn nicht, einfach überspringen.",
    platzhalter: "z. B. Zerrung hinterer Oberschenkel vor einem Jahr", liste: true },
  { id: "zusatzinfos", typ: "text", titel: "Sonst noch etwas?", hinweis: "Optional, z. B. Saisonvorbereitung, Urlaub, Wünsche.", platzhalter: "z. B. Saisonstart in 4 Wochen" },
  { id: "wochen", typ: "auswahl", titel: "Wie lang soll dein Plan sein?",
    optionen: [{ wert: 2, text: "2 Wochen", info: "Zum Reinschnuppern" }, { wert: 4, text: "4 Wochen", info: "Empfohlen" },
      { wert: 6, text: "6 Wochen" }, { wert: 8, text: "8 Wochen", info: "Für spürbare Fortschritte" }] },
];

export const STANDARD: Antworten = {
  ziel: "", liga: "", position: "", alter: 20, trainingstage_pro_woche: 2, dauer_pro_einheit_min: 0,
  mannschaftstraining_tage: [], spieltag: "", equipment: [], verletzungen: [], zusatzinfos: "", wochen: 0,
};

/** Kurztext einer Antwort für die Zusammenfassung. */
export function antwortText(f: Frage, a: Antworten): string {
  const w = a[f.id];
  if (Array.isArray(w)) return w.length ? w.join(", ") : f.typ === "mehrfach" ? "Kein Equipment" : "Keine";
  if (f.typ === "zahl") return `${w} ${f.einheit}`;
  if (f.typ === "auswahl") return f.optionen.find((o) => o.wert === w)?.text ?? String(w);
  return String(w || "–");
}

/** Ist die Frage beantwortet (für den Weiter-Knopf)? */
export function beantwortet(f: Frage, a: Antworten): boolean {
  const w = a[f.id];
  if (f.typ === "auswahl") return w !== "" && w !== 0;
  return true;
}
