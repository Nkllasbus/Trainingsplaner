import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { anfrageBeobachten, anfrageSenden, beimAnmelden, meineAnfragenBeobachten } from "./firebase";
import type { Anfrage, SpielerProfil } from "./types";
import { ProfilFormular } from "./komponenten/ProfilFormular";
import { PlanAnsicht } from "./komponenten/PlanAnsicht";
import { MeinePlaene } from "./komponenten/MeinePlaene";

type Ansicht = { seite: "neu" } | { seite: "liste" } | { seite: "plan"; id: string };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>({ seite: "neu" });
  const [liste, setListe] = useState<Anfrage[]>([]);
  const [aktuell, setAktuell] = useState<Anfrage | null>(null);
  const [fehler, setFehler] = useState("");

  useEffect(() => beimAnmelden(setUser), []);
  useEffect(() => (user ? meineAnfragenBeobachten(user.uid, setListe) : undefined), [user]);
  useEffect(() => {
    if (ansicht.seite !== "plan") return;
    setAktuell(null);
    return anfrageBeobachten(ansicht.id, setAktuell);
  }, [ansicht]);

  async function senden(profil: SpielerProfil, wochen: number) {
    if (!user) return;
    setFehler("");
    try {
      const id = await anfrageSenden(user.uid, profil, wochen);
      setAnsicht({ seite: "plan", id });
    } catch (e) {
      console.error(e);
      setFehler("Senden fehlgeschlagen. Bitte versuche es erneut.");
    }
  }

  return (
    <div className="app">
      <header className="kopf">
        <h1>⚽ Trainingsplan-Coach</h1>
        <p>Individuelle Pläne, wissenschaftlich belegt</p>
      </header>

      <main className="inhalt">
        {!user && <div className="karte laden"><div className="spinner" /></div>}
        {user && fehler && <div className="karte fehler">{fehler}</div>}
        {user && ansicht.seite === "neu" && <ProfilFormular onSenden={senden} />}
        {user && ansicht.seite === "liste" && <MeinePlaene liste={liste} onAuswahl={(id) => setAnsicht({ seite: "plan", id })} />}
        {user && ansicht.seite === "plan" && (aktuell ? <PlanAnsicht anfrage={aktuell} /> : <div className="karte laden"><div className="spinner" /></div>)}
      </main>

      <nav className="tabs">
        <button className={ansicht.seite === "neu" ? "aktiv" : ""} onClick={() => setAnsicht({ seite: "neu" })}>＋<span>Neuer Plan</span></button>
        <button className={ansicht.seite !== "neu" ? "aktiv" : ""} onClick={() => setAnsicht({ seite: "liste" })}>☰<span>Meine Pläne</span></button>
      </nav>
    </div>
  );
}
