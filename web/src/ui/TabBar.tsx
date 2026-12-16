import { motion } from "motion/react";
import { Haus, Liste, Person } from "./icons";
import { haptik } from "./bewegung";

export type Tab = "start" | "plaene" | "profil";
const TABS: { id: Tab; text: string; Icon: typeof Haus }[] = [
  { id: "start", text: "Start", Icon: Haus },
  { id: "plaene", text: "Pläne", Icon: Liste },
  { id: "profil", text: "Profil", Icon: Person },
];

export function TabBar({ aktiv, onWahl }: { aktiv: Tab; onWahl: (t: Tab) => void }) {
  return (
    <nav className="tabbar">
      {TABS.map(({ id, text, Icon }) => (
        <motion.button key={id} className={`tab ${aktiv === id ? "aktiv" : ""}`} onClick={() => { haptik(); onWahl(id); }} whileTap={{ scale: 0.88 }}>
          <motion.span animate={aktiv === id ? { scale: [1, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.3 }} style={{ display: "grid" }}>
            <Icon voll={aktiv === id} />
          </motion.span>
          {text}
        </motion.button>
      ))}
    </nav>
  );
}
