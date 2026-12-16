import { AnimatePresence, motion } from "motion/react";
import { federSeite } from "./bewegung";
import { Druck } from "./Druck";

interface Aktion { text: string; rot?: boolean; onClick: () => void }

/** iOS-Aktionsblatt von unten (z. B. "Plan löschen?"). */
export function ActionSheet({ offen, titel, aktionen, onSchliessen }: { offen: boolean; titel?: string; aktionen: Aktion[]; onSchliessen: () => void }) {
  return (
    <AnimatePresence>
      {offen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50 }}>
          <motion.div onClick={onSchliessen} initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} exit={{ opacity: 0 }}
            style={{ position: "absolute", inset: 0, background: "#000" }} />
          <motion.div initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "110%" }} transition={federSeite}
            style={{ position: "absolute", left: 8, right: 8, bottom: "calc(8px + env(safe-area-inset-bottom))", maxWidth: 520, margin: "0 auto", display: "grid", gap: 8 }}>
            <div style={{ borderRadius: 14, overflow: "hidden", background: "var(--bar)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)" }}>
              {titel && <p className="footnote" style={{ textAlign: "center", padding: "14px 16px", borderBottom: ".5px solid var(--sep)" }}>{titel}</p>}
              {aktionen.map((a, i) => (
                <Druck key={i} skala={1} onClick={a.onClick}
                  style={{ width: "100%", height: 57, fontSize: 20, color: a.rot ? "var(--red)" : "var(--tint)", borderTop: i ? ".5px solid var(--sep)" : undefined }}>
                  {a.text}
                </Druck>
              ))}
            </div>
            <Druck skala={0.98} onClick={onSchliessen}
              style={{ width: "100%", height: 57, fontSize: 20, fontWeight: 600, borderRadius: 14, color: "var(--tint)", background: "var(--bg2)" }}>
              Abbrechen
            </Druck>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
