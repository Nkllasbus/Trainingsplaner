import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FRAGEN, STANDARD, TAGE, antwortText, beantwortet, type Antworten, type Frage } from "../lib/fragen";
import { Druck, Zeile } from "../ui/Druck";
import { BestaetigenKnopf } from "../ui/BestaetigenKnopf";
import { ChevronRechts, Haken } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { federHuepf, federKnopf, federSeite, haptik } from "../ui/bewegung";

const ZUSAMMENFASSUNG = FRAGEN.length;

// Neue Frage kommt von rechts, die alte rutscht wie bei iOS nach links weg (und umgekehrt beim Zurückgehen)
const schritt = {
  rein: (r: number) => ({ x: r > 0 ? "100%" : "-30%", opacity: r > 0 ? 1 : 0.6 }),
  da: { x: 0, opacity: 1 },
  raus: (r: number) => ({ x: r > 0 ? "-30%" : "100%", opacity: r > 0 ? 0.6 : 1 }),
};

export function Fragebogen({ start, onAbbrechen, onFertig }: {
  start?: Partial<Antworten>; onAbbrechen: () => void; onFertig: (a: Antworten) => void;
}) {
  const [a, setA] = useState<Antworten>({ ...STANDARD, ...start });
  const [nr, setNr] = useState(0);
  const [richtung, setRichtung] = useState(1);
  const [vonZusammenfassung, setVonZusammenfassung] = useState(false);

  const gehe = (ziel: number) => { setRichtung(ziel > nr ? 1 : -1); setNr(ziel); };
  const weiter = () => gehe(vonZusammenfassung ? ZUSAMMENFASSUNG : nr + 1);
  const zurueck = () => (nr === 0 ? onAbbrechen() : gehe(vonZusammenfassung ? ZUSAMMENFASSUNG : nr - 1));
  const setze = <K extends keyof Antworten>(k: K, v: Antworten[K]) => setA((x) => ({ ...x, [k]: v }));

  const fortschritt = Math.min(1, nr / ZUSAMMENFASSUNG);

  return (
    <Seite onZurueck={zurueck}>
      <NavBar onZurueck={zurueck} zurueck={nr === 0 ? "Abbrechen" : "Zurück"}
        titel={nr < ZUSAMMENFASSUNG ? `Frage ${nr + 1} von ${ZUSAMMENFASSUNG}` : "Übersicht"}
        rechts={nr > 0 ? <Druck className="textknopf" skala={1} onClick={onAbbrechen}>Abbrechen</Druck> : undefined} />
      <div style={{ height: 3, background: "var(--fill)", flex: "none" }}>
        <motion.div style={{ height: "100%", background: "var(--tint)", borderRadius: 2 }} animate={{ width: `${fortschritt * 100}%` }} transition={federSeite} />
      </div>

      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        <AnimatePresence initial={false} custom={richtung}>
          <motion.div key={nr} custom={richtung} variants={schritt} initial="rein" animate="da" exit="raus" transition={federSeite}
            style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "var(--bg)" }}>
            {nr < ZUSAMMENFASSUNG
              ? <FrageAnsicht frage={FRAGEN[nr]} a={a} setze={setze} weiter={weiter} />
              : <Zusammenfassung a={a} onBearbeiten={(i) => { setVonZusammenfassung(true); gehe(i); }} onFertig={() => onFertig(a)} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </Seite>
  );
}

function Kopf({ frage }: { frage: Frage }) {
  return (
    <div style={{ padding: "20px 4px 18px" }}>
      <h1 className="title1">{frage.titel}</h1>
      {frage.hinweis && <p className="sekundaer" style={{ marginTop: 8, fontSize: 15 }}>{frage.hinweis}</p>}
    </div>
  );
}

function Unten({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: "12px 16px calc(16px + env(safe-area-inset-bottom))", background: "linear-gradient(transparent, var(--bg) 30%)" }}>
      <div style={{ maxWidth: 608, margin: "0 auto", display: "grid", gap: 4 }}>{children}</div>
    </div>
  );
}

function FrageAnsicht({ frage, a, setze, weiter }: {
  frage: Frage; a: Antworten; setze: <K extends keyof Antworten>(k: K, v: Antworten[K]) => void; weiter: () => void;
}) {
  const wert = a[frage.id];

  if (frage.typ === "auswahl") {
    const istEigenes = frage.eigenes && wert !== "" && !frage.optionen.some((o) => o.wert === wert);
    return <AuswahlFrage frage={frage} wert={wert as string | number} eigenesAktiv={!!istEigenes}
      onWahl={(v, auto) => { setze(frage.id, v as never); if (auto) setTimeout(weiter, 320); }} weiter={weiter} />;
  }

  if (frage.typ === "mehrfach") {
    const liste = wert as string[];
    const umschalten = (o: string) => setze(frage.id, (liste.includes(o) ? liste.filter((x) => x !== o) : [...liste, o]) as never);
    return (
      <>
        <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
          <Kopf frage={frage} />
          <div className="gruppe">
            {frage.optionen.map((o) => (
              <Zeile key={o} onClick={() => { haptik(); umschalten(o); }}>
                <span className="text">{o}</span>
                <HakenAnim an={liste.includes(o)} />
              </Zeile>
            ))}
          </div>
        </div></div>
        <Unten>
          {liste.length === 0 && frage.keine
            ? <Druck className="knopf grau" onClick={weiter}>{frage.keine}</Druck>
            : <Druck className="knopf" onClick={weiter}>Weiter</Druck>}
        </Unten>
      </>
    );
  }

  if (frage.typ === "zahl") {
    return (
      <>
        <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
          <Kopf frage={frage} />
          <ZahlWaehler wert={wert as number} min={frage.min} max={frage.max} einheit={frage.einheit} onWert={(v) => setze(frage.id, v as never)} />
        </div></div>
        <Unten><Druck className="knopf" onClick={weiter}>Weiter</Druck></Unten>
      </>
    );
  }

  if (frage.typ === "tage") {
    const liste = wert as string[];
    return (
      <>
        <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
          <Kopf frage={frage} />
          <div style={{ display: "flex", justifyContent: "space-between", gap: 6, marginTop: 10 }}>
            {TAGE.map((t) => {
              const an = liste.includes(t);
              return (
                <motion.button key={t} onClick={() => { haptik(); setze(frage.id, (an ? liste.filter((x) => x !== t) : [...liste, t]) as never); }}
                  whileTap={{ scale: 0.85 }} animate={{ backgroundColor: an ? "var(--tint)" : "var(--bg2)", color: an ? "#fff" : "var(--label)", scale: an ? [1, 1.12, 1] : 1 }}
                  transition={federKnopf}
                  style={{ flex: 1, aspectRatio: "1", maxWidth: 52, borderRadius: "50%", fontWeight: 600, fontSize: 15 }}>
                  {t.slice(0, 2)}
                </motion.button>
              );
            })}
          </div>
        </div></div>
        <Unten>
          <Druck className="knopf" onClick={weiter}>{liste.length ? "Weiter" : "Kein Mannschaftstraining"}</Druck>
        </Unten>
      </>
    );
  }

  // Freitext
  return <TextFrage frage={frage} a={a} setze={setze} weiter={weiter} />;
}

function AuswahlFrage({ frage, wert, eigenesAktiv, onWahl, weiter }: {
  frage: Extract<Frage, { typ: "auswahl" }>; wert: string | number; eigenesAktiv: boolean;
  onWahl: (v: string | number, auto: boolean) => void; weiter: () => void;
}) {
  const [eigen, setEigen] = useState(eigenesAktiv);
  const [text, setText] = useState(eigenesAktiv ? String(wert) : "");
  return (
    <>
      <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
        <Kopf frage={frage} />
        <div className="gruppe">
          {frage.optionen.map((o) => (
            <Zeile key={o.text} onClick={() => { haptik(); setEigen(false); onWahl(o.wert, true); }}>
              <span className="text">
                {o.text}
                {o.info && <span className="footnote" style={{ display: "block", marginTop: 2 }}>{o.info}</span>}
              </span>
              <HakenAnim an={!eigen && wert === o.wert} />
            </Zeile>
          ))}
          {frage.eigenes && (
            <Zeile onClick={() => { haptik(); setEigen(true); }}>
              <span className="text" style={{ color: "var(--tint)" }}>{frage.eigenes}</span>
              <HakenAnim an={eigen} />
            </Zeile>
          )}
        </div>
        <AnimatePresence>{eigen && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} style={{ marginTop: 16 }}>
            <input className="feld" autoFocus placeholder="Beschreibe dein Ziel" value={text} maxLength={200}
              onChange={(e) => { setText(e.target.value); onWahl(e.target.value, false); }} />
          </motion.div>
        )}</AnimatePresence>
      </div></div>
      {eigen && <Unten><Druck className="knopf" disabled={!text.trim()} onClick={weiter}>Weiter</Druck></Unten>}
    </>
  );
}

function TextFrage({ frage, a, setze, weiter }: {
  frage: Extract<Frage, { typ: "text" }>; a: Antworten; setze: <K extends keyof Antworten>(k: K, v: Antworten[K]) => void; weiter: () => void;
}) {
  const start = a[frage.id];
  const [text, setText] = useState(Array.isArray(start) ? start.join("\n") : String(start ?? ""));
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const t = setTimeout(() => ref.current?.focus(), 450); return () => clearTimeout(t); }, []);
  const speichern = () => setze(frage.id, (frage.liste ? text.split("\n").map((s) => s.trim()).filter(Boolean) : text.trim()) as never);
  return (
    <>
      <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
        <Kopf frage={frage} />
        <textarea ref={ref} className="feld" placeholder={frage.platzhalter} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
      </div></div>
      <Unten>
        <Druck className={`knopf ${text.trim() ? "" : "grau"}`} onClick={() => { speichern(); weiter(); }}>
          {text.trim() ? "Weiter" : "Überspringen"}
        </Druck>
      </Unten>
    </>
  );
}

function ZahlWaehler({ wert, min, max, einheit, onWert }: { wert: number; min: number; max: number; einheit: string; onWert: (v: number) => void }) {
  const [richtung, setRichtung] = useState(1);
  const aendern = (d: number) => {
    const v = Math.min(max, Math.max(min, wert + d));
    if (v === wert) return;
    haptik(); setRichtung(d); onWert(v);
  };
  const rund = { width: 64, height: 64, borderRadius: 32, background: "var(--bg2)", color: "var(--tint)", fontSize: 32, fontWeight: 400, display: "grid", placeItems: "center" } as const;
  return (
    <div className="karte" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 24, marginTop: 12 }}>
      <Druck skala={0.88} style={{ ...rund, opacity: wert <= min ? 0.3 : 1, background: "var(--fill)" }} onClick={() => aendern(-1)} aria-label="Weniger">−</Druck>
      <div style={{ textAlign: "center", overflow: "hidden", height: 92 }}>
        <AnimatePresence mode="popLayout" initial={false} custom={richtung}>
          <motion.div key={wert} custom={richtung}
            initial={{ y: richtung > 0 ? 40 : -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: richtung > 0 ? -40 : 40, opacity: 0 }}
            transition={federKnopf} style={{ fontSize: 64, fontWeight: 700, lineHeight: "72px", fontVariantNumeric: "tabular-nums" }}>
            {wert}
          </motion.div>
        </AnimatePresence>
        <div className="footnote">{einheit}</div>
      </div>
      <Druck skala={0.88} style={{ ...rund, opacity: wert >= max ? 0.3 : 1, background: "var(--fill)" }} onClick={() => aendern(1)} aria-label="Mehr">+</Druck>
    </div>
  );
}

function HakenAnim({ an }: { an: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {an && (
        <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={federHuepf} style={{ display: "grid" }}>
          <Haken className="haken" />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Zusammenfassung({ a, onBearbeiten, onFertig }: { a: Antworten; onBearbeiten: (i: number) => void; onFertig: () => void }) {
  const offen = FRAGEN.findIndex((f) => !beantwortet(f, a));
  return (
    <>
      <div className="scroll" style={{ paddingBottom: 20 }}><div className="inhalt">
        <div style={{ padding: "20px 4px 4px" }}>
          <h1 className="title1">Alles richtig?</h1>
          <p className="sekundaer" style={{ marginTop: 8, fontSize: 15 }}>Tippe auf eine Zeile, um sie zu ändern.</p>
        </div>
        <div className="gruppe" style={{ marginTop: 16 }}>
          {FRAGEN.map((f, i) => (
            <Zeile key={f.id} onClick={() => onBearbeiten(i)}>
              <span className="text">
                <span className="footnote" style={{ display: "block" }}>{f.titel}</span>
                <span style={{ color: beantwortet(f, a) ? "var(--label)" : "var(--red)" }}>{beantwortet(f, a) ? antwortText(f, a) : "Noch offen"}</span>
              </span>
              <ChevronRechts className="chevron" />
            </Zeile>
          ))}
        </div>
        <p className="gruppe-fuss">Der Coach durchsucht jetzt wissenschaftliche Studien. Das dauert 2–5 Minuten.</p>
      </div></div>
      <Unten>
        {offen >= 0
          ? <Druck className="knopf" onClick={() => onBearbeiten(offen)}>Offene Frage beantworten</Druck>
          : <BestaetigenKnopf onFertig={onFertig}>Plan erstellen</BestaetigenKnopf>}
      </Unten>
    </>
  );
}
