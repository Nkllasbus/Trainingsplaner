import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { beimAnmelden, meinePlaeneBeobachten, planLoeschen, planSpeichern } from "./firebase";
import { planAnfordern } from "./ki";
import type { GespeicherterPlan, SpielerProfil } from "./types";
import { ProfilFormular } from "./komponenten/ProfilFormular";
import { Laden, PlanAnsicht } from "./komponenten/PlanAnsicht";
import { MeinePlaene } from "./komponenten/MeinePlaene";

type Ansicht = { seite: "neu" } | { seite: "laeuft" } | { seite: "liste" } | { seite: "plan"; id: string };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>({ seite: "neu" });
  const [liste, setListe] = useState<GespeicherterPlan[]>([]);
  const [fortschritt, setFortschritt] = useState("");
  const [fehler, setFehler] = useState("");

  useEffect(() => beimAnmelden(setUser), []);
  useEffect(() => (user ? meinePlaeneBeobachten(user.uid, setListe) : undefined), [user]);

  async function senden(profil: SpielerProfil, wochen: number) {
    if (!user) return;
    setFehler("");
    setFortschritt("Verbinde …");
    setAnsicht({ seite: "laeuft" });
    try {
      const ergebnis = await planAnfordern(profil, wochen, setFortschritt);
      const id = await planSpeichern(user.uid, profil, wochen, ergebnis);
      setAnsicht({ seite: "plan", id });
    } catch (e) {
      console.error(e);
      setFehler(e instanceof Error ? e.message : "Das hat nicht geklappt.");
      setAnsicht({ seite: "neu" });
    }
  }

  const laeuft = ansicht.seite === "laeuft";
  const aktuell = ansicht.seite === "plan" ? liste.find((p) => p.id === ansicht.id) : undefined;

  return (
    <div className="app">
      <header className="kopf">
        <h1>⚽ Trainingsplan-Coach</h1>
        <p>Individuelle Pläne, wissenschaftlich belegt</p>
      </header>

      <main className="inhalt">
        {!user && <div className="karte laden"><div className="spinner" /></div>}
        {user && fehler && <div className="karte fehler"><b>Das hat nicht geklappt:</b> {fehler}</div>}
        {user && ansicht.seite === "neu" && <ProfilFormular onSenden={senden} />}
        {user && laeuft && <Laden fortschritt={fortschritt} />}
        {user && ansicht.seite === "liste" && <MeinePlaene liste={liste} onAuswahl={(id) => setAnsicht({ seite: "plan", id })} />}
        {user && ansicht.seite === "plan" && (aktuell
          ? <PlanAnsicht eintrag={aktuell} onLoeschen={async () => {
              if (!confirm("Diesen Plan wirklich löschen?")) return;
              await planLoeschen(user.uid, aktuell.id);
              setAnsicht({ seite: "liste" });
            }} />
          : <div className="karte laden"><div className="spinner" /></div>)}
      </main>

      <nav className="tabs">
        <button disabled={laeuft} className={ansicht.seite === "neu" || laeuft ? "aktiv" : ""} onClick={() => { setFehler(""); setAnsicht({ seite: "neu" }); }}>＋<span>Neuer Plan</span></button>
        <button disabled={laeuft} className={ansicht.seite === "liste" || ansicht.seite === "plan" ? "aktiv" : ""} onClick={() => setAnsicht({ seite: "liste" })}>☰<span>Meine Pläne</span></button>
      </nav>
    </div>
  );
}
