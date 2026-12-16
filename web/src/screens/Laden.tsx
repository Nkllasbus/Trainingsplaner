import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Druck } from "../ui/Druck";
import { Haken } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { federHuepf, federWeich } from "../ui/bewegung";
import { AppIcon } from "./Anmelden";

const SCHRITTE = ["Studien suchen", "Plan erstellen", "Quellen prüfen", "Speichern"];
// Grobe Dauer je Schritt (Sekunden) und wie weit der Balken dabei kommt
const ABSCHNITT = [{ von: 0, bis: 0.62, tau: 70 }, { von: 0.62, bis: 0.9, tau: 25 }, { von: 0.9, bis: 0.96, tau: 3 }, { von: 0.96, bis: 0.995, tau: 2 }];

/** Welcher Schritt läuft gerade? (aus den Statusmeldungen des Workers) */
export function schrittVon(status: string): number {
  if (status.startsWith("Speichere")) return 3;
  if (status.startsWith("Prüfe")) return 2;
  if (status.includes("Erstelle Trainingsplan")) return 1;
  return 0;
}

/** Fortschritt, der sich wie bei iOS-Downloads ruhig und gleichmäßig füllt. */
function useFortschritt(schritt: number, aktiv: boolean) {
  const [wert, setWert] = useState(0);
  const start = useRef(Date.now());
  useEffect(() => { start.current = Date.now(); }, [schritt]);
  useEffect(() => {
    if (!aktiv) return;
    const id = setInterval(() => {
      const a = ABSCHNITT[schritt];
      const t = (Date.now() - start.current) / 1000;
      setWert((alt) => Math.max(alt, a.von + (a.bis - a.von) * (1 - Math.exp(-t / a.tau))));
    }, 200);
    return () => clearInterval(id);
  }, [schritt, aktiv]);
  return wert;
}

export function Laden({ status, fehler, onNochmal, onSchliessen }: { status: string; fehler: string; onNochmal: () => void; onSchliessen: () => void }) {
  const schritt = schrittVon(status);
  const wert = useFortschritt(schritt, !fehler);

  return (
    <Seite>
      <NavBar titel="" rechts={fehler ? <Druck className="textknopf" skala={1} onClick={onSchliessen}>Schließen</Druck> : undefined} />
      <div className="scroll" style={{ display: "flex", flexDirection: "column" }}>
        <div className="inhalt" style={{ width: "100%", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", paddingBottom: 40 }}>
          {/* App-Symbol, das ganz ruhig "atmet" */}
          <motion.div animate={fehler ? { scale: 1 } : { scale: [1, 1.04, 1] }} transition={{ repeat: fehler ? 0 : Infinity, duration: 2.4, ease: "easeInOut" }}>
            <AppIcon groesse={88} />
          </motion.div>

          <h1 className="title1" style={{ marginTop: 28 }}>{fehler ? "Das hat nicht geklappt" : "Dein Plan entsteht"}</h1>
          <div style={{ height: 24, marginTop: 6, width: "100%" }}>
            <AnimatePresence mode="wait">
              <motion.p key={fehler || SCHRITTE[schritt]} className={fehler ? "sekundaer" : "schimmer"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.25 }}>
                {fehler || `${SCHRITTE[schritt]} …`}
              </motion.p>
            </AnimatePresence>
          </div>

          {!fehler && <>
            {/* dünner Fortschrittsbalken wie bei iOS */}
            <div style={{ width: "min(260px, 70%)", height: 4, borderRadius: 2, background: "var(--fill)", marginTop: 28, overflow: "hidden" }}>
              <motion.div style={{ height: "100%", borderRadius: 2, background: "var(--tint)", originX: 0 }} animate={{ scaleX: wert }} transition={{ ease: "linear", duration: 0.2 }} />
            </div>

            <div style={{ display: "grid", gap: 14, marginTop: 36, textAlign: "left" }}>
              {SCHRITTE.map((s, i) => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, color: i <= schritt ? "var(--label)" : "var(--label3)", transition: "color .3s" }}>
                  <span style={{ width: 20, height: 20, display: "grid", placeItems: "center" }}>
                    {i < schritt
                      ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={federHuepf} style={{ display: "grid", color: "var(--tint)" }}><Haken width={17} height={17} /></motion.span>
                      : <motion.span animate={i === schritt ? { scale: [1, 1.35, 1], opacity: [1, 0.5, 1] } : {}} transition={{ repeat: Infinity, duration: 1.4 }}
                          style={{ width: 7, height: 7, borderRadius: 4, background: i === schritt ? "var(--tint)" : "var(--label3)" }} />}
                  </span>
                  <span className="subhead" style={{ fontWeight: i === schritt ? 600 : 400 }}>{s}</span>
                </div>
              ))}
            </div>
          </>}

          {fehler && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={federWeich} style={{ width: "100%", maxWidth: 360, display: "grid", gap: 10, marginTop: 32 }}>
              <Druck className="knopf" onClick={onNochmal}>Erneut versuchen</Druck>
              <Druck className="knopf grau" onClick={onSchliessen}>Zur Übersicht</Druck>
            </motion.div>
          )}
        </div>
        {!fehler && <p className="caption" style={{ textAlign: "center", padding: "0 32px calc(24px + env(safe-area-inset-bottom))" }}>Das dauert ein paar Minuten. Lass die Seite geöffnet.</p>}
      </div>
    </Seite>
  );
}
