// Spiegeln die Datenmodelle aus functions/modelle.py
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

export interface Anfrage {
  id: string;
  uid: string;
  profil: SpielerProfil;
  wochen: number;
  status: "neu" | "laeuft" | "fertig" | "fehler";
  fortschritt?: string;
  fehler?: string;
  erstellt?: { toDate(): Date };
  ergebnis?: {
    plan: Trainingsplan;
    gefundene_quellen: string[];
    quellen_warnungen: string[];
  };
}
