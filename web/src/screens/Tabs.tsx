import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { User } from "firebase/auth";
import type { Favorit, GespeicherterPlan, Uebung } from "../types";
import { abmelden } from "../lib/firebase";
import { Druck, Zeile } from "../ui/Druck";
import { Abmelden, ChevronRechts, Plus } from "../ui/icons";
import { Avatar } from "../ui/TabBar";
import { WochenAnsicht } from "./Woche";
import { ActionSheet } from "../ui/ActionSheet";
import { federWeich } from "../ui/bewegung";
import { UebungsZeile } from "./PlanAnsicht";

const vorname = (u: User) => (u.displayName ?? "").split(" ")[0] || (u.email ?? "").split("@")[0] || "";
const datum = (d?: { toDate(): Date }) => d?.toDate().toLocaleDateString("de-DE", { day: "numeric", month: "long" }) ?? "";

// ---------- Start (Woche) ----------
export function Start({ user, plaene, favoriten, onNeu, onPlan, onFavorit, onDu }: {
  user: User; plaene: GespeicherterPlan[]; favoriten: Set<string>; onNeu: () => void; onPlan: (id: string) => void;
  onFavorit: (u: Uebung, an: boolean) => void; onDu: () => void;
}) {
  const heute = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  const aktuell = plaene[0];
  return (
    <div className="scroll" style={{ display: "flex", flexDirection: "column" }}>
      <div className="inhalt" style={{ width: "100%" }}>
        <div className="titelzeile">
          <h1 className="large-title">Training</h1>
          <motion.button whileTap={{ scale: 0.9 }} onClick={onDu} aria-label="Profil"><Avatar user={user} /></motion.button>
        </div>
        <p className="sekundaer" style={{ marginTop: 2 }}>Hallo{vorname(user) ? ` ${vorname(user)}` : ""} 👋 · {heute}</p>
      </div>

      {aktuell ? (
        <div className="inhalt" style={{ width: "100%" }}>
          <WochenAnsicht key={aktuell.id} plan={aktuell} favoriten={favoriten} onFavorit={onFavorit} />
          <p className="gruppe-titel">Aktueller Plan</p>
          <div className="gruppe">
            <Zeile onClick={() => onPlan(aktuell.id)}>
              <span className="icon-kachel" style={{ background: "var(--tint)" }}>⚽</span>
              <span className="text"><span className="headline">{aktuell.profil.ziel}</span>
                <span className="footnote" style={{ display: "block" }}>{aktuell.wochen} Wochen · seit {datum(aktuell.erstellt)}</span></span>
              <ChevronRechts className="chevron" />
            </Zeile>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, minHeight: 360, display: "grid", placeItems: "center", alignContent: "center", gap: 22, textAlign: "center", padding: "0 32px" }}>
          <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
            <motion.div animate={{ scale: [1, 1.18, 1], opacity: [0.3, 0, 0.3] }} transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
              style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "var(--tint)" }} />
            <motion.button onClick={onNeu} whileTap={{ scale: 0.92 }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={federWeich}
              style={{ position: "relative", width: 180, height: 180, borderRadius: "50%", color: "#fff", display: "grid", placeItems: "center", alignContent: "center", gap: 8,
                background: "linear-gradient(160deg, #7273d6, #4a4ba3)", boxShadow: "0 18px 40px rgba(90,91,184,.4)" }}>
              <Plus width={44} height={44} />
              <span className="title3">Neuer Plan</span>
            </motion.button>
          </div>
          <p className="sekundaer" style={{ maxWidth: 300 }}>Beantworte ein paar Fragen und der Coach baut dir einen Plan aus echten Studien.</p>
        </div>
      )}
    </div>
  );
}

// ---------- Pläne ----------
export function Plaene({ plaene, onPlan, onNeu }: { plaene: GespeicherterPlan[]; onPlan: (id: string) => void; onNeu: () => void }) {
  return (
    <div className="scroll">
      <div className="inhalt">
        <div className="titelzeile">
          <h1 className="large-title">Pläne</h1>
          <Druck className="rund" skala={0.88} onClick={onNeu} aria-label="Neuer Plan" style={{ color: "var(--tint)" }}><Plus width={18} height={18} /></Druck>
        </div>
        <p className="gruppe-titel">Meine Trainingspläne</p>
        {plaene.length === 0
          ? <div className="karte sekundaer" style={{ textAlign: "center" }}>Noch keine Pläne. Tippe auf „+“, um deinen ersten zu erstellen.</div>
          : <div className="gruppe">
              {plaene.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...federWeich, delay: Math.min(i, 8) * 0.03 }}>
                  <Zeile onClick={() => onPlan(p.id)}>
                    <span className="text"><span className="headline">{p.profil.ziel}</span>
                      <span className="footnote" style={{ display: "block" }}>{p.profil.position} · {p.profil.liga} · {p.wochen} Wochen · {datum(p.erstellt)}</span></span>
                    <ChevronRechts className="chevron" />
                  </Zeile>
                </motion.div>
              ))}
            </div>}
      </div>
    </div>
  );
}

export function Lieblinge({ favoriten, onFavorit }: { favoriten: Favorit[]; onFavorit: (u: Uebung, an: boolean) => void }) {
  return (
    <div className="scroll"><div className="inhalt">
      <div className="titelzeile"><h1 className="large-title">Lieblinge</h1></div>
      <p className="sekundaer" style={{ marginTop: 2 }}>{favoriten.length ? `${favoriten.length} gemerkte Übung${favoriten.length === 1 ? "" : "en"}` : ""}</p>
      {favoriten.length === 0
        ? <div className="karte sekundaer" style={{ textAlign: "center", lineHeight: 1.4, marginTop: 16 }}>Tippe in einem Plan auf das ♡ bei einer Übung, um sie hier zu sammeln.</div>
        : <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
            <AnimatePresence initial={false}>
              {favoriten.map((f) => (
                <motion.div key={f.id} layout className="karte" style={{ paddingTop: 2 }}
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}>
                  <UebungsZeile u={f.uebung} gemerkt={true} onFavorit={onFavorit} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>}
    </div></div>
  );
}

// ---------- Profil ----------
export function Profil({ user, anzahl }: { user: User; anzahl: number }) {
  const [frage, setFrage] = useState(false);
  const name = user.displayName || vorname(user) || "Spieler";
  const anbieter = user.providerData[0]?.providerId;
  const art = anbieter === "google.com" ? "Google" : anbieter === "apple.com" ? "Apple" : "E-Mail";
  return (
    <div className="scroll">
      <div className="inhalt">
        <div className="titelzeile"><h1 className="large-title">Du</h1></div>
        <div className="gruppe" style={{ marginTop: 16 }}>
          <div className="zeile" style={{ padding: "14px 16px" }}>
            <Avatar user={user} groesse={60} />
            <span className="text"><span className="title3">{name}</span>
              <span className="footnote" style={{ display: "block" }}>{user.email ?? "Angemeldet mit " + art}</span></span>
          </div>
        </div>
        <div className="gruppe" style={{ marginTop: 24 }}>
          <div className="zeile"><span className="text">Angemeldet mit</span><span className="wert">{art}</span></div>
          <div className="zeile"><span className="text">Erstellte Pläne</span><span className="wert">{anzahl}</span></div>
        </div>
        <div className="gruppe" style={{ marginTop: 24 }}>
          <Druck skala={0.98} className="zeile" style={{ color: "var(--red)", justifyContent: "center" }} onClick={() => setFrage(true)}>
            <Abmelden width={18} height={18} /> Abmelden
          </Druck>
        </div>
      </div>
      <ActionSheet offen={frage} titel="Möchtest du dich wirklich abmelden?" onSchliessen={() => setFrage(false)}
        aktionen={[{ text: "Abmelden", rot: true, onClick: () => { setFrage(false); abmelden(); } }]} />
    </div>
  );
}

