import { motion } from "motion/react";
import { useId } from "react";
import { federKnopf, haptik } from "./bewegung";

export function Segment<T extends string>({ werte, wert, onWahl }: { werte: { id: T; text: string }[]; wert: T; onWahl: (w: T) => void }) {
  const id = useId();
  return (
    <div className="segment" role="tablist">
      {werte.map((w) => (
        <button key={w.id} role="tab" aria-selected={w.id === wert} onClick={() => { haptik(); onWahl(w.id); }}>
          {w.id === wert && <motion.span layoutId={id} className="pille" transition={federKnopf} />}
          {w.text}
        </button>
      ))}
    </div>
  );
}
