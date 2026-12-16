import { AnimatePresence, motion } from "motion/react";
import { HerzIcon } from "./icons";
import { federHuepf, haptik } from "./bewegung";

/** Like-Knopf: wird rot, hüpft und versprüht kleine Funken. */
export function Herz({ an, onWechsel, groesse = 26 }: { an: boolean; onWechsel: (an: boolean) => void; groesse?: number }) {
  return (
    <motion.button
      aria-label={an ? "Gefällt mir nicht mehr" : "Gefällt mir"}
      aria-pressed={an}
      onClick={() => { haptik(!an); onWechsel(!an); }}
      whileTap={{ scale: 0.8 }}
      transition={federHuepf}
      style={{ position: "relative", width: groesse + 14, height: groesse + 14, display: "grid", placeItems: "center", flex: "none" }}
    >
      <motion.span
        key={an ? "an" : "aus"}
        initial={an ? { scale: 0.4 } : { scale: 1 }}
        animate={an ? { scale: [0.4, 1.35, 0.9, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.55, times: [0, 0.35, 0.6, 0.8, 1] }}
        style={{ display: "grid", color: an ? "var(--red)" : "var(--label3)" }}
      >
        <HerzIcon voll={an} width={groesse} height={groesse} />
      </motion.span>
      <AnimatePresence>
        {an && [...Array(8)].map((_, i) => {
          const w = (i / 8) * Math.PI * 2;
          return (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: Math.cos(w) * groesse * 0.9, y: Math.sin(w) * groesse * 0.9, opacity: 0, scale: 0.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{ position: "absolute", width: 5, height: 5, borderRadius: 3, background: i % 2 ? "var(--red)" : "var(--orange)", pointerEvents: "none" }}
            />
          );
        })}
      </AnimatePresence>
    </motion.button>
  );
}
