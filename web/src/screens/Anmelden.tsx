import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { fehlerText, mitApple, mitGoogle, mitEmail, passwortVergessen, registrieren } from "../lib/firebase";
import { Druck } from "../ui/Druck";
import { Apple, Ball, Google, Umschlag } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { Segment } from "../ui/Segment";
import { Spinner } from "../ui/Spinner";
import { federWeich } from "../ui/bewegung";

export function AppIcon({ groesse = 96 }: { groesse?: number }) {
  return (
    <div style={{ width: groesse, height: groesse, borderRadius: groesse * 0.225, display: "grid", placeItems: "center", color: "#fff",
      background: "linear-gradient(160deg, #34c759 0%, #0a8f3c 100%)", boxShadow: "0 10px 30px rgba(52,199,89,.35)" }}>
      <Ball width={groesse * 0.58} height={groesse * 0.58} />
    </div>
  );
}

export function Anmelden() {
  const [email, setEmail] = useState(false);
  const [laedt, setLaedt] = useState<"" | "apple" | "google">("");
  const [fehler, setFehler] = useState("");

  async function mit(art: "apple" | "google") {
    setFehler(""); setLaedt(art);
    try { await (art === "apple" ? mitApple() : mitGoogle()); }
    catch (e) { setFehler(fehlerText(e)); }
    finally { setLaedt(""); }
  }

  return (
    <div className="screen">
      <motion.div animate={{ x: email ? "-30%" : 0 }} transition={{ type: "spring", stiffness: 320, damping: 36 }}
        style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0 24px calc(24px + env(safe-area-inset-bottom))", maxWidth: 480, width: "100%", margin: "0 auto" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center" }}>
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...federWeich, delay: 0.05 }}>
            <AppIcon />
          </motion.div>
          <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...federWeich, delay: 0.15 }}>
            <h1 className="large-title">Trainingsplan-Coach</h1>
            <p className="sekundaer" style={{ marginTop: 8, lineHeight: 1.35 }}>Dein persönlicher Trainingsplan –<br />wissenschaftlich belegt.</p>
          </motion.div>
        </div>

        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...federWeich, delay: 0.25 }} style={{ display: "grid", gap: 12 }}>
          <AnimatePresence>{fehler && (
            <motion.p className="fehler-text" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{fehler}</motion.p>
          )}</AnimatePresence>
          <Druck className="knopf schwarz" onClick={() => mit("apple")} disabled={!!laedt}>
            {laedt === "apple" ? <Spinner groesse={20} /> : <><Apple /> Mit Apple anmelden</>}
          </Druck>
          <Druck className="knopf weiss" onClick={() => mit("google")} disabled={!!laedt}>
            {laedt === "google" ? <Spinner groesse={20} /> : <><Google /> Mit Google anmelden</>}
          </Druck>
          <Druck className="knopf grau" onClick={() => setEmail(true)} disabled={!!laedt}>
            <Umschlag /> Mit E-Mail fortfahren
          </Druck>
          <p className="caption" style={{ textAlign: "center", marginTop: 6 }}>Mit der Anmeldung stimmst du zu, dass deine Pläne in deinem Konto gespeichert werden.</p>
        </motion.div>
      </motion.div>

      <AnimatePresence>{email && <EmailSeite onZurueck={() => setEmail(false)} />}</AnimatePresence>
    </div>
  );
}

function EmailSeite({ onZurueck }: { onZurueck: () => void }) {
  const [modus, setModus] = useState<"anmelden" | "registrieren">("anmelden");
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [pw, setPw] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState("");
  const [info, setInfo] = useState("");

  async function los(e: React.FormEvent) {
    e.preventDefault();
    setFehler(""); setInfo(""); setLaedt(true);
    try {
      if (modus === "anmelden") await mitEmail(mail.trim(), pw);
      else await registrieren(name.trim(), mail.trim(), pw);
    } catch (err) { setFehler(fehlerText(err)); }
    finally { setLaedt(false); }
  }

  async function vergessen() {
    setFehler(""); setInfo("");
    if (!mail.trim()) { setFehler("Gib zuerst deine E-Mail-Adresse ein."); return; }
    try { await passwortVergessen(mail.trim()); setInfo("Wir haben dir eine E-Mail zum Zurücksetzen geschickt."); }
    catch (err) { setFehler(fehlerText(err)); }
  }

  return (
    <Seite onZurueck={onZurueck}>
      <NavBar onZurueck={onZurueck} zurueck="Zurück" />
      <form className="scroll" onSubmit={los}>
        <div className="inhalt" style={{ display: "grid", gap: 16, paddingTop: 8 }}>
          <h1 className="large-title">{modus === "anmelden" ? "Anmelden" : "Konto erstellen"}</h1>
          <Segment werte={[{ id: "anmelden", text: "Anmelden" }, { id: "registrieren", text: "Registrieren" }]} wert={modus} onWahl={(m) => { setModus(m); setFehler(""); }} />
          <div className="feld-gruppe">
            <AnimatePresence initial={false}>{modus === "registrieren" && (
              <motion.input key="name" className="feld" placeholder="Vorname" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)}
                initial={{ height: 0, opacity: 0 }} animate={{ height: 50, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={federWeich} />
            )}</AnimatePresence>
            <input className="feld" type="email" placeholder="E-Mail" autoComplete="email" inputMode="email" required value={mail} onChange={(e) => setMail(e.target.value)} />
            <input className="feld" type="password" placeholder="Passwort" autoComplete={modus === "anmelden" ? "current-password" : "new-password"} required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          {modus === "registrieren" && <p className="footnote" style={{ padding: "0 16px", marginTop: -8 }}>Mindestens 6 Zeichen.</p>}
          {fehler && <p className="fehler-text">{fehler}</p>}
          {info && <p style={{ color: "var(--green)", textAlign: "center", fontSize: 15 }}>{info}</p>}
          <Druck className="knopf" type="submit" disabled={laedt || !mail || pw.length < 6}>
            {laedt ? <Spinner groesse={20} /> : modus === "anmelden" ? "Anmelden" : "Konto erstellen"}
          </Druck>
          {modus === "anmelden" && <button type="button" className="textknopf" onClick={vergessen}>Passwort vergessen?</button>}
        </div>
      </form>
    </Seite>
  );
}
