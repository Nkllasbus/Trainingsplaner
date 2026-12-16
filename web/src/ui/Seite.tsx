import { motion, useMotionValue, useTransform, animate, type PanInfo } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { federSeite } from "./bewegung";
import { ChevronLinks } from "./icons";

/**
 * Eine Seite, die wie bei iOS von rechts hereinschiebt.
 * Mit dem Finger vom linken Rand nach rechts wischen geht zurück.
 */
export function Seite({ children, onZurueck }: { children: ReactNode; onZurueck?: () => void }) {
  const x = useMotionValue(0);
  const schatten = useTransform(x, [0, 400], [0.18, 0]);
  return (
    <motion.div
      className="screen"
      style={{ x, zIndex: 30, boxShadow: useTransform(schatten, (o) => `-8px 0 24px rgba(0,0,0,${o})`) }}
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={federSeite}
      drag={onZurueck ? "x" : false}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0, right: 1 }}
      dragListener={!!onZurueck}
      onDragEnd={(_, info: PanInfo) => {
        if (info.offset.x > 110 || info.velocity.x > 600) onZurueck?.();
        else animate(x, 0, federSeite);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Navigationsleiste mit Zurück-Knopf; bekommt beim Scrollen eine feine Linie wie bei iOS. */
export function NavBar({ titel, zurueck, onZurueck, rechts, scrollRef }: {
  titel?: string; zurueck?: string; onZurueck?: () => void; rechts?: ReactNode; scrollRef?: React.RefObject<HTMLElement | null>;
}) {
  const [linie, setLinie] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef?.current ?? ref.current?.parentElement;
    if (!el) return;
    const f = () => setLinie(el.scrollTop > 4);
    el.addEventListener("scroll", f, { passive: true });
    return () => el.removeEventListener("scroll", f);
  }, [scrollRef]);
  return (
    <div ref={ref} className={`navbar ${linie ? "linie" : ""}`}>
      <div className="links">
        {onZurueck && (
          <motion.button className="nav-knopf" onClick={onZurueck} whileTap={{ opacity: 0.3 }} transition={{ duration: 0.1 }}>
            <ChevronLinks /> {zurueck ?? "Zurück"}
          </motion.button>
        )}
      </div>
      <div className="mitte">{titel}</div>
      <div className="rechts">{rechts}</div>
    </div>
  );
}
