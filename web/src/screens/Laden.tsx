import { AnimatePresence, motion } from "motion/react";
import { Druck } from "../ui/Druck";
import { Haken } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { Spinner } from "../ui/Spinner";
import { federHuepf, federWeich } from "../ui/bewegung";

const SCHRITTE = ["Studien suchen und lesen", "Trainingsplan erstellen", "Quellen prüfen", "Plan speichern"];

/** Welcher Schritt läuft gerade? (aus den Statusmeldungen des Workers) */
export function schrittVon(status: string): number {
  if (status.startsWith("Speichere")) return 3;
  if (status.startsWith("Prüfe")) return 2;
  if (status.includes("Erstelle Trainingsplan")) return 1;
  return 0;
}

export function Laden({ status, fehler, onNochmal, onSchliessen }: { status: string; fehler: string; onNochmal: () => void; onSchliessen: () => void }) {
  const aktiv = schrittVon(status);
  return (
    <Seite>
      <NavBar titel="Neuer Plan" rechts={fehler ? <Druck className="textknopf" skala={1} onClick={onSchliessen}>Schließen</Druck> : undefined} />
      <div className="scroll"><div className="inhalt" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 40 }}>
        <Ring fehler={!!fehler} />
        <h1 className="title2" style={{ marginTop: 28 }}>{fehler ? "Das hat nicht geklappt" : "Dein Plan entsteht"}</h1>
        <div style={{ minHeight: 44, marginTop: 8, position: "relative", width: "100%" }}>
          <AnimatePresence mode="wait">
            <motion.p key={fehler || status} className="sekundaer" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              {fehler || status || "Verbinde …"}
            </motion.p>
          </AnimatePresence>
        </div>

        {!fehler && (
          <div className="gruppe" style={{ width: "100%", marginTop: 20, textAlign: "left" }}>
            {SCHRITTE.map((s, i) => (
              <div key={s} className="zeile">
                <span style={{ width: 24, display: "grid", placeItems: "center" }}>
                  {i < aktiv
                    ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={federHuepf}
                        style={{ width: 22, height: 22, borderRadius: 11, background: "var(--green)", display: "grid", placeItems: "center", color: "#fff" }}>
                        <Haken width={13} height={13} /></motion.span>
                    : i === aktiv ? <Spinner groesse={20} /> : <span style={{ width: 22, height: 22, borderRadius: 11, border: "1.5px solid var(--label3)" }} />}
                </span>
                <span className="text" style={{ color: i > aktiv ? "var(--label2)" : "var(--label)" }}>{s}</span>
              </div>
            ))}
          </div>
        )}
        <p className="footnote" style={{ marginTop: 16 }}>
          {fehler ? "" : "Das dauert 2–5 Minuten. Bitte lass die App so lange geöffnet."}
        </p>
        {fehler && (
          <div style={{ width: "100%", display: "grid", gap: 10, marginTop: 24 }}>
            <Druck className="knopf" onClick={onNochmal}>Erneut versuchen</Druck>
            <Druck className="knopf grau" onClick={onSchliessen}>Zur Startseite</Druck>
          </div>
        )}
      </div></div>
    </Seite>
  );
}

function Ring({ fehler }: { fehler: boolean }) {
  return (
    <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={federWeich}
      style={{ position: "relative", width: 120, height: 120 }}>
      <svg viewBox="0 0 120 120" width="120" height="120" style={{ position: "absolute", inset: 0 }}>
        <circle cx="60" cy="60" r="52" fill="none" stroke="var(--fill)" strokeWidth="10" />
        {!fehler && (
          <motion.circle cx="60" cy="60" r="52" fill="none" stroke="var(--green)" strokeWidth="10" strokeLinecap="round"
            strokeDasharray="90 237" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
            style={{ originX: "60px", originY: "60px" }} />
        )}
      </svg>
      <motion.div animate={fehler ? { rotate: 0 } : { scale: [1, 1.08, 1] }} transition={{ repeat: fehler ? 0 : Infinity, duration: 1.6 }}
        style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 44 }}>
        {fehler ? "⚠️" : "⚽"}
      </motion.div>
    </motion.div>
  );
}
