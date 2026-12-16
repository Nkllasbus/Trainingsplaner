import { motion, type HTMLMotionProps } from "motion/react";
import { federKnopf, haptik } from "./bewegung";

/** Knopf, der beim Drücken wie bei iOS federnd kleiner und leicht transparent wird. */
export function Druck({ skala = 0.96, className, onClick, ...rest }: HTMLMotionProps<"button"> & { skala?: number }) {
  return (
    <motion.button
      className={className}
      whileTap={rest.disabled ? undefined : { scale: skala, opacity: 0.85 }}
      transition={federKnopf}
      onClick={(e) => { haptik(); onClick?.(e); }}
      {...rest}
    />
  );
}

/** Listenzeile mit iOS-Highlight beim Antippen. */
export function Zeile({ className = "", ...rest }: HTMLMotionProps<"button">) {
  return (
    <motion.button
      className={`zeile ${className}`}
      whileTap={{ backgroundColor: "var(--bg3)" }}
      transition={{ duration: 0.12 }}
      {...rest}
    />
  );
}
