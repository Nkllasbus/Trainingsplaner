// Spiegeln den Aufbau aus worker/src/schema.ts
export interface SpielerProfil {
  alter: number;
  liga: string;
  position: string;
  ziel: string;
  trainingstage_pro_woche: number;
  dauer_pro_einheit_min: number;
  equipment: string[];
  verletzungen: string[];
  spieltag: string;
  mannschaftstraining_tage: string[];
  zusatzinfos: string;
}

export interface Uebung {
  name: string;
  beschreibung: string;
  saetze: string;
  wiederholungen_oder_dauer: string;
  pause: string;
  begruendung: string;
  quelle_titel: string;
  quelle_url: string;
  evidenzstaerke: string;
}

export interface Einheit { tag: string; titel: string; aufwaermen: string; uebungen: Uebung[]; hinweise: string }
export interface Woche { woche: number; schwerpunkt: string; einheiten: Einheit[] }
export interface Trainingsplan {
  zusammenfassung: string;
  dauer_wochen: number;
  wochen: Woche[];
  progression: string;
  sicherheitshinweise: string;
}

export interface Ergebnis {
  plan: Trainingsplan;
  gefundene_quellen: string[];
  quellen_warnungen: string[];
}

export interface GespeicherterPlan {
  id: string;
  profil: SpielerProfil;
  wochen: number;
  ergebnis: Ergebnis;
  erstellt?: { toDate(): Date };
}

export interface Favorit {
  id: string;
  uebung: Uebung;
  gespeichert?: { toDate(): Date };
}
