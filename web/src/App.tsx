import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { User } from "firebase/auth";
import { beiAnmeldung, favoritSetzen, favoritenBeobachten, planLoeschen, planSpeichern, plaeneBeobachten } from "./lib/firebase";
import { planAnfordern } from "./lib/ki";
import type { Antworten } from "./lib/fragen";
import type { Favorit, GespeicherterPlan, Uebung } from "./types";
import { Anmelden, AppIcon } from "./screens/Anmelden";
import { Fragebogen } from "./screens/Fragebogen";
import { Laden } from "./screens/Laden";
import { PlanAnsicht } from "./screens/PlanAnsicht";
import { FavoritenSeite, Plaene, Profil, Start } from "./screens/Tabs";
import { TabBar, type Tab } from "./ui/TabBar";
import { Spinner } from "./ui/Spinner";
import { federSeite } from "./ui/bewegung";

// Seiten, die über die Tabs geschoben werden (wie ein iOS-Navigationsstapel)
type Ebene =
  | { typ: "fragebogen"; start?: Partial<Antworten> }
  | { typ: "laden"; antworten: Antworten }
  | { typ: "plan"; id: string }
  | { typ: "favoriten" };

export default function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => beiAnmeldung(setUser), []);

  if (user === undefined) {
    return <div className="screen voll"><motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><AppIcon groesse={84} /></motion.div></div>;
  }
  return (
    <AnimatePresence mode="wait">
      {user
        ? <motion.div key="app" className="screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Haupt user={user} /></motion.div>
        : <motion.div key="login" className="screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Anmelden /></motion.div>}
    </AnimatePresence>
  );
}

function Haupt({ user }: { user: User }) {
  const [tab, setTab] = useState<Tab>("start");
  const [stapel, setStapel] = useState<Ebene[]>([]);
  const [plaene, setPlaene] = useState<GespeicherterPlan[]>([]);
  const [favoriten, setFavoriten] = useState<Favorit[]>([]);
  const [status, setStatus] = useState("");
  const [fehler, setFehler] = useState("");

  useEffect(() => plaeneBeobachten(user.uid, setPlaene), [user.uid]);
  useEffect(() => favoritenBeobachten(user.uid, setFavoriten), [user.uid]);
  const favIds = useMemo(() => new Set(favoriten.map((f) => f.id)), [favoriten]);

  // Zurück-Taste des Browsers / Android schließt die oberste Seite
  const push = useCallback((e: Ebene) => { history.pushState({ tiefe: 1 }, ""); setStapel((s) => [...s, e]); }, []);
  const ersetze = useCallback((e: Ebene) => setStapel((s) => [...s.slice(0, -1), e]), []);
  const zurueck = useCallback(() => history.back(), []);
  useEffect(() => {
    const f = () => setStapel((s) => (s.at(-1)?.typ === "laden" && !fehler ? (history.pushState({ tiefe: 1 }, ""), s) : s.slice(0, -1)));
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, [fehler]);
  const alleSchliessen = () => { const n = stapel.length; setStapel([]); if (n) history.go(-n); };

  async function erstellen(a: Antworten) {
    setFehler(""); setStatus("Verbinde …");
    ersetze({ typ: "laden", antworten: a });
    try {
      const { wochen, ...profil } = a;
      const ergebnis = await planAnfordern(profil, wochen, setStatus);
      setStatus("Speichere Plan …");
      const id = await planSpeichern(user.uid, profil, wochen, ergebnis);
      ersetze({ typ: "plan", id });
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  }

  const favorit = (u: Uebung, an: boolean) => { favoritSetzen(user.uid, u, an).catch(console.error); };

  return (
    <>
      {/* Grundebene mit Tabs: rutscht leicht nach links und wird abgedunkelt, wenn eine Seite darüber liegt */}
      <motion.div className="screen" animate={{ x: stapel.length ? "-25%" : 0 }} transition={federSeite}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={tab} className="screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {tab === "start" && <Start user={user} plaene={plaene} onNeu={() => push({ typ: "fragebogen" })} onPlan={(id) => push({ typ: "plan", id })} />}
            {tab === "plaene" && <Plaene plaene={plaene} favoriten={favoriten} onPlan={(id) => push({ typ: "plan", id })}
              onFavoriten={() => push({ typ: "favoriten" })} onNeu={() => push({ typ: "fragebogen" })} />}
            {tab === "profil" && <Profil user={user} anzahl={plaene.length} />}
          </motion.div>
        </AnimatePresence>
        <TabBar aktiv={tab} onWahl={setTab} />
        <motion.div className="dimmer" style={{ zIndex: 25 }} animate={{ opacity: stapel.length ? 0.12 : 0 }} transition={federSeite} />
      </motion.div>

      <AnimatePresence>
        {stapel.map((e, i) => {
          const key = `${i}-${e.typ}`;
          if (e.typ === "fragebogen") return <Fragebogen key={key} start={e.start} onAbbrechen={zurueck} onFertig={erstellen} />;
          if (e.typ === "laden") return <Laden key={key} status={status} fehler={fehler}
            onNochmal={() => erstellen(e.antworten)} onSchliessen={alleSchliessen} />;
          if (e.typ === "favoriten") return <FavoritenSeite key={key} favoriten={favoriten} onFavorit={favorit} onZurueck={zurueck} />;
          const plan = plaene.find((p) => p.id === e.id);
          if (!plan) return <div key={key} className="screen voll" style={{ zIndex: 30 }}><Spinner /></div>;
          return <PlanAnsicht key={key} plan={plan} favoriten={favIds} onFavorit={favorit} onZurueck={zurueck}
            onLoeschen={async () => { await planLoeschen(user.uid, plan.id); zurueck(); }} />;
        })}
      </AnimatePresence>
    </>
  );
}

