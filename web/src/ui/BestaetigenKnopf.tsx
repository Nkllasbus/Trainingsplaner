import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { federKnopf, federWeich, haptik } from "./bewegung";

/**
 * Großer Knopf, der beim Bestätigen von breit zu einem runden grünen Kreis schrumpft,
 * einen Haken zeichnet und danach `onFertig` aufruft.
 */
export function BestaetigenKnopf({ children, onFertig, disabled }: { children: ReactNode; onFertig: () => void; disabled?: boolean }) {
  const [fertig, setFertig] = useState(false);
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <motion.button
        className="knopf"
        disabled={disabled}
        onClick={() => {
          if (fertig) return;
          haptik(true);
          setFertig(true);
          setTimeout(onFertig, 750);
        }}
        whileTap={fertig || disabled ? undefined : { scale: 0.95 }}
        animate={fertig ? { width: 56, height: 56, borderRadius: 28, backgroundColor: "var(--green)" } : { width: "100%", height: 50, borderRadius: 14 }}
        transition={fertig ? federWeich : federKnopf}
        style={{ overflow: "hidden" }}
      >
        {fertig ? (
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="m4.5 12.5 5 5 10-11" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 0.35, ease: "easeOut" }} />
          </svg>
        ) : children}
      </motion.button>
    </div>
  );
}
