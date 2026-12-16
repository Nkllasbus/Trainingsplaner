import type { GespeicherterPlan } from "../types";

export function MeinePlaene({ liste, onAuswahl }: { liste: GespeicherterPlan[]; onAuswahl: (id: string) => void }) {
  if (liste.length === 0) return <div className="karte"><p>Noch keine Pläne. Erstelle deinen ersten!</p></div>;
  return (
    <ul className="liste">
      {liste.map((a) => (
        <li key={a.id}>
          <button className="karte listeneintrag" onClick={() => onAuswahl(a.id)}>
            <span><b>{a.profil.ziel}</b><br /><small>{a.profil.position} · {a.profil.liga} · {a.wochen} Wochen · {a.erstellt?.toDate().toLocaleDateString("de-DE") ?? ""}</small></span>
            <span className="status">›</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
