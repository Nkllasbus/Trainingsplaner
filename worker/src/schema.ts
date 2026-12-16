// Aufbau des Trainingsplans. Claude muss sich exakt daran halten (Structured Outputs).
const str = { type: "string" } as const;

const UEBUNG = {
  type: "object", additionalProperties: false,
  required: ["name", "beschreibung", "saetze", "wiederholungen_oder_dauer", "pause", "begruendung", "quelle_titel", "quelle_url", "evidenzstaerke"],
  properties: {
    name: str, beschreibung: str, saetze: str, wiederholungen_oder_dauer: str, pause: str,
    begruendung: str, quelle_titel: str, quelle_url: str,
    evidenzstaerke: { type: "string", enum: ["stark", "mittel", "schwach"] },
  },
};

const EINHEIT = {
  type: "object", additionalProperties: false,
  required: ["tag", "titel", "aufwaermen", "uebungen", "hinweise"],
  properties: { tag: { type: "string", enum: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"] }, titel: str, aufwaermen: str, uebungen: { type: "array", items: UEBUNG }, hinweise: str },
};

export const PLAN_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["zusammenfassung", "dauer_wochen", "wochen", "progression", "sicherheitshinweise"],
  properties: {
    zusammenfassung: str,
    dauer_wochen: { type: "integer" },
    wochen: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["woche", "schwerpunkt", "einheiten"],
        properties: { woche: { type: "integer" }, schwerpunkt: str, einheiten: { type: "array", items: EINHEIT } },
      },
    },
    progression: str,
    sicherheitshinweise: str,
  },
};

export interface Trainingsplan {
  zusammenfassung: string;
  dauer_wochen: number;
  wochen: { woche: number; schwerpunkt: string; einheiten: { tag: string; titel: string; aufwaermen: string; hinweise: string;
    uebungen: { name: string; quelle_url: string; [k: string]: unknown }[] }[] }[];
  progression: string;
  sicherheitshinweise: string;
}
