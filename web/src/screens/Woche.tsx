// Wochenkalender wie im Gym-Plan: 7 Tagesspalten + kurze Übersicht, was an welchem Tag ansteht.
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Einheit, GespeicherterPlan, Uebung } from "../types";
import { favoritId } from "../lib/firebase";
import { TAGE } from "../lib/fragen";
import { Druck, Zeile } from "../ui/Druck";
import { ChevronLinks, ChevronRechts } from "../ui/icons";
import { Sheet } from "../ui/Sheet";
import { UebungsZeile } from "./PlanAnsicht";
import { federWeich, haptik } from "../ui/bewegung";

type Eintrag =
  | { art: "einheit"; einheit: Einheit }
  | { art: "team" }
  | { art: "spiel" };

const KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const TAG_MS = 86_400_000;

/** Farbe + Symbol je Einheit, aus dem Titel geraten. */
export function stilVon(titel: string): { farbe: string; emoji: string } {
  const t = titel.toLowerCase();
  if (/sprint|schnell|antritt|speed/.test(t)) return { farbe: "#e8833a", emoji: "⚡" };
  if (/sprung|plyo|explosiv/.test(t)) return { farbe: "#d9b130", emoji: "🦘" };
  if (/kraft|stabil|rumpf|core|gym/.test(t)) return { farbe: "#5a5bb8", emoji: "🏋️" };
  if (/ausdauer|lauf|intervall|cardio/.test(t)) return { farbe: "#2f9e8f", emoji: "🏃" };
  if (/mobil|beweg|dehn|regener|yoga/.test(t)) return { farbe: "#3f8fd6", emoji: "🧘" };
  if (/prävent|verletz|hamstring/.test(t)) return { farbe: "#c7514a", emoji: "🛡️" };
  return { farbe: "#5a5bb8", emoji: "⚽" };
}

/** Tag-Text der KI ("Montag", "Mo", "Montag (nach Training)") -> Index 0–6, sonst -1. */
export function tagIndex(tag: string): number {
  const t = tag.trim().toLowerCase();
  return TAGE.findIndex((n) => t.startsWith(n.toLowerCase().slice(0, 2)));
}

function montag(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

/** Plan-Woche 1 beginnt am Montag der Woche, in der der Plan erstellt wurde. */
export function planStart(plan: GespeicherterPlan) {
  return montag(plan.erstellt?.toDate() ?? new Date());
}

export function aktuelleWoche(plan: GespeicherterPlan) {
  const n = Math.floor((montag(new Date()).getTime() - planStart(plan).getTime()) / (7 * TAG_MS)) + 1;
  return Math.min(Math.max(n, 1), plan.ergebnis.plan.wochen.length || 1);
}

function eintraegeDerWoche(plan: GespeicherterPlan, woche: number): { tage: Eintrag[][]; ohneTag: Einheit[] } {
  const tage: Eintrag[][] = TAGE.map(() => []);
  const ohneTag: Einheit[] = [];
  const w = plan.ergebnis.plan.wochen.find((x) => x.woche === woche);
  for (const e of w?.einheiten ?? []) {
    const i = tagIndex(e.tag);
    if (i >= 0) tage[i].push({ art: "einheit", einheit: e }); else ohneTag.push(e);
  }
  plan.profil.mannschaftstraining_tage?.forEach((t) => { const i = TAGE.indexOf(t); if (i >= 0) tage[i].push({ art: "team" }); });
  const s = TAGE.indexOf(plan.profil.spieltag); if (s >= 0) tage[s].push({ art: "spiel" });
  return { tage, ohneTag };
}

const fmt = (d: Date) => d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });

/** Kompletter Wochenblock: Kopf mit Pfeilen, Kalender, Tagesübersicht und Sheet für die Einheit. */
export function WochenAnsicht({ plan, favoriten, onFavorit }: {
  plan: GespeicherterPlan; favoriten: Set<string>; onFavorit: (u: Uebung, an: boolean) => void;
}) {
  const anzahl = plan.ergebnis.plan.wochen.length;
  const [woche, setWoche] = useState(() => aktuelleWoche(plan));
  const [richtung, setRichtung] = useState(1);
  const [offen, setOffen] = useState<{ einheit: Einheit; datum: Date } | null>(null);

  const start = useMemo(() => new Date(planStart(plan).getTime() + (woche - 1) * 7 * TAG_MS), [plan, woche]);
  const daten = TAGE.map((_, i) => new Date(start.getTime() + i * TAG_MS));
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const { tage, ohneTag } = eintraegeDerWoche(plan, woche);
  const wSchwerpunkt = plan.ergebnis.plan.wochen.find((x) => x.woche === woche)?.schwerpunkt;
  const istDieseWoche = heute >= start && heute < new Date(start.getTime() + 7 * TAG_MS);
  const dauer = plan.profil.dauer_pro_einheit_min;

  const blaettern = (d: number) => { haptik(); setRichtung(d); setWoche((w) => Math.min(anzahl, Math.max(1, w + d))); };

  return (
    <>
      <div className="wochenkopf">
        <div className="titel">
          <h2 className="title2">{istDieseWoche ? "Diese Woche" : `Woche ${woche}`}</h2>
          <p className="footnote">{fmt(daten[0])} – {fmt(daten[6])} · Woche {woche} von {anzahl}</p>
        </div>
        <Druck className="rund" skala={0.88} disabled={woche <= 1} onClick={() => blaettern(-1)} aria-label="Vorherige Woche"><ChevronLinks /></Druck>
        <Druck className="rund" skala={0.88} disabled={woche >= anzahl} onClick={() => blaettern(1)} aria-label="Nächste Woche"><ChevronRechts style={{ width: 10 }} /></Druck>
      </div>

      <AnimatePresence mode="wait" custom={richtung} initial={false}>
        <motion.div key={woche} custom={richtung} initial={{ opacity: 0, x: richtung * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -richtung * 40 }} transition={{ duration: 0.22 }}>
          <div className="wgrid">
            {tage.map((liste, i) => {
              const d = daten[i];
              const cls = `wcol ${d.getTime() === heute.getTime() ? "heute" : d < heute ? "vorbei" : ""}`;
              return (
                <div key={i} className={cls}>
                  <div className="wch"><small>{KURZ[i]}</small><b>{d.getDate()}</b></div>
                  <div className="wcb">
                    {liste.length === 0 && <span className="wruhe">Ruhe</span>}
                    {liste.map((x, j) => x.art === "einheit"
                      ? (() => { const st = stilVon(x.einheit.titel); return (
                          <motion.button key={j} className="wb" style={{ ["--tc" as string]: st.farbe }} whileTap={{ scale: 0.92 }}
                            onClick={() => { haptik(); setOffen({ einheit: x.einheit, datum: d }); }}>
                            <span className="e">{st.emoji}</span><b>{x.einheit.titel}</b><small>{dauer} min</small>
                          </motion.button>); })()
                      : <span key={j} className="wb" style={{ ["--tc" as string]: x.art === "spiel" ? "#cf4b42" : "#8e8e93" }}>
                          <span className="e">{x.art === "spiel" ? "🏟️" : "👥"}</span><b>{x.art === "spiel" ? "Spiel" : "Team"}</b>
                        </span>)}
                  </div>
                </div>
              );
            })}
          </div>

          {wSchwerpunkt && <p className="gruppe-titel">Schwerpunkt: {wSchwerpunkt}</p>}
          <div className="gruppe" style={{ marginTop: wSchwerpunkt ? 0 : 16 }}>
            {tage.map((liste, i) => {
              const einheiten = liste.filter((x): x is Extract<Eintrag, { art: "einheit" }> => x.art === "einheit");
              const andere = liste.filter((x) => x.art !== "einheit").map((x) => (x.art === "spiel" ? "Spiel" : "Mannschaftstraining"));
              const text = einheiten.length
                ? einheiten.map((x) => x.einheit.titel).join(" + ")
                : andere.length ? andere.join(" · ") : "Ruhetag";
              const unter = einheiten.length
                ? [`${einheiten.reduce((n, x) => n + x.einheit.uebungen.length, 0)} Übungen`, `${dauer} min`, ...andere].join(" · ")
                : "";
              const st = einheiten[0] ? stilVon(einheiten[0].einheit.titel) : null;
              const inhalt = (
                <>
                  <span style={{ width: 40, textAlign: "center", flex: "none", lineHeight: 1.1 }}>
                    <span className="caption" style={{ display: "block", fontWeight: 700, textTransform: "uppercase" }}>{KURZ[i]}</span>
                    <b style={{ fontSize: 17 }}>{daten[i].getDate()}</b>
                  </span>
                  <span style={{ width: 4, alignSelf: "stretch", borderRadius: 2, background: st?.farbe ?? (andere.length ? (andere.includes("Spiel") ? "#cf4b42" : "#8e8e93") : "var(--fill2)"), flex: "none" }} />
                  <span className="text">
                    <span style={{ color: einheiten.length || andere.length ? "var(--label)" : "var(--label2)", fontWeight: einheiten.length ? 600 : 400 }}>
                      {st ? `${st.emoji} ` : ""}{text}
                    </span>
                    {unter && <span className="footnote" style={{ display: "block" }}>{unter}</span>}
                  </span>
                </>
              );
              return einheiten.length
                ? <Zeile key={i} onClick={() => setOffen({ einheit: einheiten[0].einheit, datum: daten[i] })}>{inhalt}<ChevronRechts className="chevron" /></Zeile>
                : <div key={i} className="zeile">{inhalt}</div>;
            })}
            {ohneTag.map((e, i) => (
              <Zeile key={`o${i}`} onClick={() => setOffen({ einheit: e, datum: start })}>
                <span className="text"><span className="headline">{stilVon(e.titel).emoji} {e.titel}</span>
                  <span className="footnote" style={{ display: "block" }}>{e.tag} · {e.uebungen.length} Übungen</span></span>
                <ChevronRechts className="chevron" />
              </Zeile>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <Sheet offen={!!offen} onSchliessen={() => setOffen(null)}>
        {offen && <EinheitInhalt einheit={offen.einheit} datum={offen.datum} dauer={dauer} favoriten={favoriten} onFavorit={onFavorit} />}
      </Sheet>
    </>
  );
}

function EinheitInhalt({ einheit, datum, dauer, favoriten, onFavorit }: {
  einheit: Einheit; datum: Date; dauer: number; favoriten: Set<string>; onFavorit: (u: Uebung, an: boolean) => void;
}) {
  const st = stilVon(einheit.titel);
  return (
    <div className="scroll"><div className="inhalt" style={{ paddingTop: 14 }}>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={federWeich}
        style={{ width: 56, height: 56, borderRadius: 16, display: "grid", placeItems: "center", fontSize: 28, background: `color-mix(in srgb, ${st.farbe} 16%, var(--bg2))` }}>
        {st.emoji}
      </motion.div>
      <p className="footnote" style={{ marginTop: 12, fontWeight: 600, textTransform: "uppercase", color: st.farbe }}>
        {datum.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })} · {dauer} min
      </p>
      <h2 className="title1" style={{ marginTop: 2 }}>{einheit.titel}</h2>
      <div className="karte" style={{ marginTop: 16 }}>
        <p className="subhead"><b>Aufwärmen</b></p>
        <p className="subhead sekundaer" style={{ marginTop: 4, lineHeight: 1.4 }}>{einheit.aufwaermen}</p>
      </div>
      <div className="karte" style={{ marginTop: 12, paddingTop: 2 }}>
        {einheit.uebungen.map((u, j) => (
          <UebungsZeile key={j} u={u} gemerkt={favoriten.has(favoritId(u))} onFavorit={onFavorit} />
        ))}
      </div>
      {einheit.hinweise && <p className="subhead" style={{ marginTop: 12, padding: "12px 14px", borderRadius: 14, background: "var(--tint-soft)", lineHeight: 1.4 }}>💡 {einheit.hinweise}</p>}
    </div></div>
  );
}
