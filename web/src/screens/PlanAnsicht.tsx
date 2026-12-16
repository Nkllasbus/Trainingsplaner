import { useState } from "react";
import type { GespeicherterPlan, Uebung } from "../types";
import { Druck } from "../ui/Druck";
import { Herz } from "../ui/Herz";
import { Dokument, Papierkorb } from "../ui/icons";
import { NavBar, Seite } from "../ui/Seite";
import { ActionSheet } from "../ui/ActionSheet";
import { WochenAnsicht } from "./Woche";

const EVIDENZ: Record<string, { farbe: string; text: string }> = {
  stark: { farbe: "var(--green)", text: "Starke Evidenz" },
  mittel: { farbe: "var(--orange)", text: "Mittlere Evidenz" },
  schwach: { farbe: "var(--label2)", text: "Schwache Evidenz" },
};

export function PlanAnsicht({ plan, favoriten, onFavorit, onZurueck, onLoeschen }: {
  plan: GespeicherterPlan; favoriten: Set<string>; onFavorit: (u: Uebung, an: boolean) => void; onZurueck: () => void; onLoeschen: () => void;
}) {
  const { ergebnis, profil } = plan;
  const p = ergebnis.plan;
  const [frage, setFrage] = useState(false);

  return (
    <Seite onZurueck={onZurueck}>
      <NavBar onZurueck={onZurueck} zurueck="Zurück" titel="" />
      <div className="scroll"><div className="inhalt">
        <div style={{ padding: "4px 0 14px" }}>
          <p className="footnote" style={{ textTransform: "uppercase", fontWeight: 600, color: "var(--tint)" }}>{profil.position} · {profil.liga} · {p.dauer_wochen} Wochen</p>
          <h1 className="large-title" style={{ marginTop: 4 }}>{profil.ziel}</h1>
          <p className="sekundaer" style={{ marginTop: 10, lineHeight: 1.4 }}>{p.zusammenfassung}</p>
        </div>

        <WochenAnsicht plan={plan} favoriten={favoriten} onFavorit={onFavorit} />

        <p className="gruppe-titel">Wie geht es weiter?</p>
        <div className="karte"><p className="subhead" style={{ lineHeight: 1.45 }}>{p.progression}</p></div>
        <p className="gruppe-titel">Sicherheit</p>
        <div className="karte"><p className="subhead" style={{ lineHeight: 1.45 }}>{p.sicherheitshinweise}</p></div>
        <p className="gruppe-fuss">Kein Ersatz für ärztliche oder physiotherapeutische Beratung.
          {ergebnis.quellen_warnungen.length > 0 && ` ${ergebnis.quellen_warnungen.length} Quelle(n) konnten nicht automatisch geprüft werden.`}</p>

        <div className="gruppe" style={{ marginTop: 28 }}>
          <Druck skala={0.98} className="zeile" style={{ color: "var(--red)", justifyContent: "center" }} onClick={() => setFrage(true)}>
            <Papierkorb width={18} height={18} /> Plan löschen
          </Druck>
        </div>
      </div></div>
      <ActionSheet offen={frage} titel="Dieser Plan wird endgültig gelöscht." onSchliessen={() => setFrage(false)}
        aktionen={[{ text: "Plan löschen", rot: true, onClick: () => { setFrage(false); onLoeschen(); } }]} />
    </Seite>
  );
}

export function UebungsZeile({ u, gemerkt, onFavorit }: { u: Uebung; gemerkt: boolean; onFavorit: (u: Uebung, an: boolean) => void }) {
  const ev = EVIDENZ[u.evidenzstaerke] ?? EVIDENZ.schwach;
  return (
    <div style={{ borderTop: ".5px solid var(--sep)", marginTop: 14, paddingTop: 14 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="headline">{u.name}</h3>
          <p className="caption" style={{ color: ev.farbe, fontWeight: 600, marginTop: 2 }}>● {ev.text}</p>
        </div>
        <div style={{ margin: "-8px -8px 0 0" }}><Herz an={gemerkt} onWechsel={(an) => onFavorit(u, an)} /></div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "10px 0" }}>
        {[`${u.saetze} Sätze`, u.wiederholungen_oder_dauer, `Pause ${u.pause}`].map((t) => (
          <span key={t} className="subhead" style={{ padding: "5px 10px", borderRadius: 8, background: "var(--fill)", fontWeight: 500 }}>{t}</span>
        ))}
      </div>
      <p className="subhead" style={{ lineHeight: 1.4 }}>{u.beschreibung}</p>
      <p className="subhead sekundaer" style={{ marginTop: 6, lineHeight: 1.4 }}>Warum: {u.begruendung}</p>
      <a href={u.quelle_url} target="_blank" rel="noreferrer" className="subhead" style={{ display: "flex", gap: 6, alignItems: "flex-start", marginTop: 8 }}>
        <Dokument width={16} height={16} style={{ flex: "none", marginTop: 2 }} /> <span>{u.quelle_titel}</span>
      </a>
    </div>
  );
}
