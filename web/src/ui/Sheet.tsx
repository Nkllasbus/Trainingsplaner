import { AnimatePresence, motion, type PanInfo } from "motion/react";
import type { ReactNode } from "react";
import { federSeite } from "./bewegung";

/** iOS-Blatt von unten mit Griff; nach unten ziehen schließt es. */
export function Sheet({ offen, onSchliessen, children }: { offen: boolean; onSchliessen: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {offen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 40 }}>
          <motion.div onClick={onSchliessen} initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} exit={{ opacity: 0 }}
            style={{ position: "absolute", inset: 0, background: "#000" }} />
          <motion.div className="sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={federSeite}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.05, bottom: 0.9 }}
            onDragEnd={(_, i: PanInfo) => { if (i.offset.y > 120 || i.velocity.y > 700) onSchliessen(); }}>
            <div className="griff" />
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
