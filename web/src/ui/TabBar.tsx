import { motion } from "motion/react";
import type { User } from "firebase/auth";
import { HerzIcon, Liste, Plus } from "./icons";
import { federKnopf, haptik } from "./bewegung";

export type Tab = "woche" | "plaene" | "lieblinge" | "du";

const Kalender = ({ voll }: { voll?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
    <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill={voll ? "currentColor" : "none"} fillOpacity={voll ? 0.15 : 0} />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

export function Avatar({ user, groesse = 34 }: { user: User; groesse?: number }) {
  const name = user.displayName || user.email || "?";
  return user.photoURL
    ? <img className="avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" style={{ width: groesse, height: groesse }} />
    : <span className="avatar" style={{ width: groesse, height: groesse, fontSize: groesse * 0.44, background: "var(--tint)" }}>{name[0]?.toUpperCase()}</span>;
}

/** Schwebende Glas-Leiste wie in Ours/Gym: 2 Reiter · runder Plus-Knopf · 2 Reiter. */
export function TabBar({ aktiv, onWahl, onNeu, user }: { aktiv: Tab; onWahl: (t: Tab) => void; onNeu: () => void; user: User }) {
  const reiter = (id: Tab, text: string, icon: React.ReactNode) => (
    <motion.button key={id} className={`tab ${aktiv === id ? "aktiv" : ""}`} onClick={() => { haptik(); onWahl(id); }} whileTap={{ scale: 0.9 }} transition={federKnopf}>
      {aktiv === id && <motion.span layoutId="tab-pille" className="tab-pille" transition={federKnopf} />}
      {icon}
      <span className="t">{text}</span>
    </motion.button>
  );
  return (
    <nav className="tabbar">
      {reiter("woche", "Woche", <Kalender voll={aktiv === "woche"} />)}
      {reiter("plaene", "Pläne", <Liste voll={false} />)}
      <motion.button className="tab-mitte" aria-label="Neuer Plan" onClick={() => { haptik(true); onNeu(); }}
        whileTap={{ scale: 0.86 }} transition={federKnopf}><Plus /></motion.button>
      {reiter("lieblinge", "Lieblinge", <HerzIcon voll={aktiv === "lieblinge"} />)}
      {reiter("du", "Du", <span style={{ position: "relative", display: "grid" }}><Avatar user={user} groesse={24} /></span>)}
    </nav>
  );
}
