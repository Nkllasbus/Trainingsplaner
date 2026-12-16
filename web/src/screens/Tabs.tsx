import { useState } from "react";
import { motion } from "motion/react";
import type { User } from "firebase/auth";
import type { Favorit, GespeicherterPlan, Uebung } from "../types";
import { abmelden } from "../lib/firebase";
import { Druck, Zeile } from "../ui/Druck";
import { Abmelden, ChevronRechts, HerzIcon, Plus } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { ActionSheet } from "../ui/ActionSheet";
import { federWeich } from "../ui/bewegung";
import { UebungsZeile } from "./PlanAnsicht";

const vorname = (u: User) => (u.displayName ?? "").split(" ")[0] || (u.email ?? "").split("@")[0] || "";
const datum = (d?: { toDate(): Date }) => d?.toDate().toLocaleDateString("de-DE", { day: "numeric", month: "long" }) ?? "";

// ---------- Start ----------
export function Start({ user, plaene, onNeu, onPlan }: { user: User; plaene: GespeicherterPlan[]; onNeu: () => void; onPlan: (id: string) => void }) {
  const heute = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  const letzter = plaene[0];
  return (
    <div className="scroll" style={{ display: "flex", flexDirection: "column" }}>
      <div className="inhalt" style={{ width: "100%", paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
        <p className="footnote" style={{ textTransform: "uppercase", fontWeight: 600 }}>{heute}</p>
        <h1 className="large-title">Hallo{vorname(user) ? `, ${vorname(user)}` : ""} 👋</h1>
      </div>

      <div style={{ flex: 1, minHeight: 320, display: "grid", placeItems: "center" }}>
        <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
          {/* sanft pulsierender Schein hinter dem Knopf */}
          <motion.div animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0, 0.35] }} transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            style={{ position: "absolute", width: 190, height: 190, borderRadius: "50%", background: "var(--green)" }} />
          <motion.button onClick={onNeu} whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.03 }}
            initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={federWeich}
            style={{ position: "relative", width: 190, height: 190, borderRadius: "50%", color: "#fff", display: "grid", placeItems: "center", alignContent: "center", gap: 8,
              background: "linear-gradient(160deg, #34c759, #0a8f3c)", boxShadow: "0 18px 40px rgba(52,199,89,.4)" }}>
            <Plus width={46} height={46} />
            <span className="title3">Neuer Plan</span>
          </motion.button>
        </div>
      </div>

      {letzter && (
        <div className="inhalt" style={{ width: "100%" }}>
          <p className="gruppe-titel">Zuletzt erstellt</p>
          <div className="gruppe">
            <Zeile onClick={() => onPlan(letzter.id)}>
              <span className="text"><span className="headline">{letzter.profil.ziel}</span>
                <span className="footnote" style={{ display: "block" }}>{letzter.wochen} Wochen · {datum(letzter.erstellt)}</span></span>
              <ChevronRechts className="chevron" />
            </Zeile>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Pläne ----------
export function Plaene({ plaene, favoriten, onPlan, onFavoriten, onNeu }: {
  plaene: GespeicherterPlan[]; favoriten: Favorit[]; onPlan: (id: string) => void; onFavoriten: () => void; onNeu: () => void;
}) {
  return (
    <div className="scroll">
      <div className="inhalt" style={{ paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <h1 className="large-title">Pläne</h1>
          <Druck className="textknopf" skala={0.9} onClick={onNeu} aria-label="Neuer Plan"><Plus width={24} height={24} /></Druck>
        </div>
        <div className="gruppe" style={{ marginTop: 16 }}>
          <Zeile className="mit-icon" onClick={onFavoriten}>
            <span className="icon-kachel" style={{ background: "var(--red)" }}><HerzIcon voll /></span>
            <span className="text">Lieblingsübungen</span>
            <span className="wert">{favoriten.length}</span>
            <ChevronRechts className="chevron" />
          </Zeile>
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

export function FavoritenSeite({ favoriten, onFavorit, onZurueck }: { favoriten: Favorit[]; onFavorit: (u: Uebung, an: boolean) => void; onZurueck: () => void }) {
  return (
    <Seite onZurueck={onZurueck}>
      <NavBar onZurueck={onZurueck} zurueck="Pläne" titel="Lieblingsübungen" />
      <div className="scroll"><div className="inhalt" style={{ paddingTop: 12 }}>
        {favoriten.length === 0
          ? <div className="karte sekundaer" style={{ textAlign: "center", lineHeight: 1.4 }}>Tippe in einem Plan auf das ♡ bei einer Übung, um sie hier zu sammeln.</div>
          : <div style={{ display: "grid", gap: 12 }}>
              {favoriten.map((f) => (
                <motion.div key={f.id} layout className="karte" style={{ paddingTop: 2 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <UebungsZeile u={f.uebung} gemerkt={true} onFavorit={onFavorit} />
                </motion.div>
              ))}
            </div>}
      </div></div>
    </Seite>
  );
}

// ---------- Profil ----------
export function Profil({ user, anzahl }: { user: User; anzahl: number }) {
  const [frage, setFrage] = useState(false);
  const name = user.displayName || vorname(user) || "Spieler";
  const initialen = name.split(" ").map((t) => t[0]).join("").slice(0, 2).toUpperCase();
  const anbieter = user.providerData[0]?.providerId;
  const art = anbieter === "google.com" ? "Google" : anbieter === "apple.com" ? "Apple" : "E-Mail";
  return (
    <div className="scroll">
      <div className="inhalt" style={{ paddingTop: "calc(env(safe-area-inset-top) + 20px)" }}>
        <h1 className="large-title">Profil</h1>
        <div className="gruppe" style={{ marginTop: 16 }}>
          <div className="zeile" style={{ padding: "14px 16px" }}>
            {user.photoURL
              ? <img src={user.photoURL} alt="" width={60} height={60} style={{ borderRadius: 30 }} referrerPolicy="no-referrer" />
              : <span style={{ width: 60, height: 60, borderRadius: 30, display: "grid", placeItems: "center", color: "#fff", fontSize: 24, fontWeight: 600,
                  background: "linear-gradient(160deg, #a0a0a8, #6e6e76)" }}>{initialen}</span>}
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

