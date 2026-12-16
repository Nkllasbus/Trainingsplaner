import { useState } from "react";
import type { SpielerProfil } from "../types";

const LIGEN = ["Kreisliga", "Kreisoberliga", "Bezirksliga", "Landesliga", "Verbandsliga", "Oberliga", "Regionalliga", "3. Liga oder höher", "Jugend"];
const POSITIONEN = ["Torwart", "Innenverteidiger", "Außenverteidiger", "Defensives Mittelfeld", "Zentrales Mittelfeld", "Offensives Mittelfeld", "Flügelspieler", "Stürmer"];
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const EQUIPMENT = ["Keins", "Hütchen", "Minibands", "Widerstandsbänder", "Kurzhanteln", "Kettlebells", "Langhantel", "Fitnessstudio", "Sprintschlitten", "Hürden", "Koordinationsleiter"];
const ZIELE = ["Schneller werden (Antritt/Sprint)", "Stabiler werden (Rumpf/Zweikampf)", "Ausdauer verbessern", "Sprungkraft verbessern", "Verletzungen vorbeugen", "Beweglichkeit verbessern"];

interface Props {
  onSenden: (profil: SpielerProfil, wochen: number) => Promise<void>;
}

export function ProfilFormular({ onSenden }: Props) {
  const [p, setP] = useState<SpielerProfil>({
    alter: 24, liga: "Kreisliga", position: "Stürmer", ziel: ZIELE[0],
    trainingstage_pro_woche: 2, dauer_pro_einheit_min: 45, equipment: ["Hütchen"],
    verletzungen: [], spieltag: "Sonntag", mannschaftstraining_tage: ["Dienstag", "Donnerstag"], zusatzinfos: "",
  });
  const [wochen, setWochen] = useState(4);
  const [verletzungText, setVerletzungText] = useState("");
  const [sendet, setSendet] = useState(false);

  const set = <K extends keyof SpielerProfil>(k: K, v: SpielerProfil[K]) => setP({ ...p, [k]: v });
  const umschalten = (k: "equipment" | "mannschaftstraining_tage", wert: string) =>
    set(k, p[k].includes(wert) ? p[k].filter((x) => x !== wert) : [...p[k], wert]);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setSendet(true);
    try {
      const verletzungen = verletzungText.split("\n").map((s) => s.trim()).filter(Boolean);
      await onSenden({ ...p, verletzungen }, wochen);
    } finally {
      setSendet(false);
    }
  }

  return (
    <form className="karte formular" onSubmit={absenden}>
      <h2>Dein Spielerprofil</h2>

      <div className="zeile">
        <label>Alter
          <input type="number" min={10} max={60} required value={p.alter} onChange={(e) => set("alter", Number(e.target.value))} />
        </label>
        <label>Liga
          <select value={p.liga} onChange={(e) => set("liga", e.target.value)}>{LIGEN.map((l) => <option key={l}>{l}</option>)}</select>
        </label>
      </div>

      <label>Position
        <select value={p.position} onChange={(e) => set("position", e.target.value)}>{POSITIONEN.map((l) => <option key={l}>{l}</option>)}</select>
      </label>

      <label>Dein Ziel
        <input list="ziele" required value={p.ziel} onChange={(e) => set("ziel", e.target.value)} placeholder="z. B. schneller werden" />
        <datalist id="ziele">{ZIELE.map((z) => <option key={z} value={z} />)}</datalist>
        <small>Wähle einen Vorschlag oder schreib dein eigenes Ziel.</small>
      </label>

      <div className="zeile">
        <label>Extra-Einheiten pro Woche
          <input type="number" min={1} max={6} required value={p.trainingstage_pro_woche} onChange={(e) => set("trainingstage_pro_woche", Number(e.target.value))} />
        </label>
        <label>Minuten pro Einheit
          <input type="number" min={15} max={150} step={5} required value={p.dauer_pro_einheit_min} onChange={(e) => set("dauer_pro_einheit_min", Number(e.target.value))} />
        </label>
      </div>

      <fieldset>
        <legend>Mannschaftstraining an</legend>
        <div className="chips">{TAGE.map((t) => (
          <button type="button" key={t} className={p.mannschaftstraining_tage.includes(t) ? "chip an" : "chip"} onClick={() => umschalten("mannschaftstraining_tage", t)}>{t.slice(0, 2)}</button>
        ))}</div>
      </fieldset>

      <label>Spieltag
        <select value={p.spieltag} onChange={(e) => set("spieltag", e.target.value)}>{TAGE.map((t) => <option key={t}>{t}</option>)}</select>
      </label>

      <fieldset>
        <legend>Vorhandenes Equipment</legend>
        <div className="chips">{EQUIPMENT.map((t) => (
          <button type="button" key={t} className={p.equipment.includes(t) ? "chip an" : "chip"} onClick={() => umschalten("equipment", t)}>{t}</button>
        ))}</div>
      </fieldset>

      <label>Verletzungen / Beschwerden (eine pro Zeile, optional)
        <textarea rows={2} value={verletzungText} onChange={(e) => setVerletzungText(e.target.value)} placeholder="z. B. Zerrung hinterer Oberschenkel vor 1 Jahr" />
      </label>

      <label>Sonstiges (optional)
        <textarea rows={2} value={p.zusatzinfos} onChange={(e) => set("zusatzinfos", e.target.value)} placeholder="z. B. Saisonvorbereitung beginnt in 3 Wochen" />
      </label>

      <label>Planlänge
        <select value={wochen} onChange={(e) => setWochen(Number(e.target.value))}>{[2, 4, 6, 8].map((w) => <option key={w} value={w}>{w} Wochen</option>)}</select>
      </label>

      <button className="haupt" disabled={sendet}>{sendet ? "Wird gesendet …" : "Trainingsplan erstellen"}</button>
      <p className="hinweis">Der Agent recherchiert wissenschaftliche Studien. Das dauert 2–5 Minuten. Maximal 3 Pläne pro Tag.</p>
    </form>
  );
}
