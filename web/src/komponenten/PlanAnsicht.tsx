import type { Anfrage } from "../types";

const EVIDENZ_FARBE: Record<string, string> = { stark: "gruen", mittel: "gelb", schwach: "grau" };

export function PlanAnsicht({ anfrage }: { anfrage: Anfrage }) {
  if (anfrage.status === "neu" || anfrage.status === "laeuft") {
    return (
      <div className="karte laden">
        <div className="spinner" aria-hidden />
        <h2>Dein Plan wird erstellt</h2>
        <p className="fortschritt">{anfrage.fortschritt ?? "Warte auf Start …"}</p>
        <p className="hinweis">Du kannst die Seite schließen. Der Plan erscheint später unter „Meine Pläne“.</p>
      </div>
    );
  }
  if (anfrage.status === "fehler" || !anfrage.ergebnis) {
    return <div className="karte fehler"><h2>Das hat nicht geklappt</h2><p>{anfrage.fehler ?? "Unbekannter Fehler"}</p></div>;
  }

  const { plan, quellen_warnungen } = anfrage.ergebnis;
  const { profil } = anfrage;
  return (
    <article className="plan">
      <header className="karte">
        <p className="eyebrow">{profil.position} · {profil.liga} · {plan.dauer_wochen} Wochen</p>
        <h2>{profil.ziel}</h2>
        <p>{plan.zusammenfassung}</p>
      </header>

      {plan.wochen.map((w) => (
        <section key={w.woche} className="woche">
          <h3>Woche {w.woche} <span>{w.schwerpunkt}</span></h3>
          {w.einheiten.map((e, i) => (
            <details key={i} className="karte einheit" open={w.woche === 1}>
              <summary><strong>{e.tag}</strong> · {e.titel}</summary>
              <p className="aufwaermen"><b>Aufwärmen:</b> {e.aufwaermen}</p>
              {e.uebungen.map((u, j) => (
                <div key={j} className="uebung">
                  <div className="uebung-kopf">
                    <h4>{u.name}</h4>
                    <span className={`badge ${EVIDENZ_FARBE[u.evidenzstaerke] ?? "grau"}`}>Evidenz: {u.evidenzstaerke}</span>
                  </div>
                  <div className="dosis">
                    <span><b>{u.saetze}</b> Sätze</span>
                    <span><b>{u.wiederholungen_oder_dauer}</b></span>
                    <span>Pause <b>{u.pause}</b></span>
                  </div>
                  <p>{u.beschreibung}</p>
                  <p className="warum">Warum: {u.begruendung}</p>
                  <a className="quelle" href={u.quelle_url} target="_blank" rel="noreferrer">📄 {u.quelle_titel}</a>
                </div>
              ))}
              {e.hinweise && <p className="hinweis-box">{e.hinweise}</p>}
            </details>
          ))}
        </section>
      ))}

      <section className="karte">
        <h3>Wie geht es weiter?</h3>
        <p>{plan.progression}</p>
        <h3>Sicherheit</h3>
        <p>{plan.sicherheitshinweise}</p>
        <p className="hinweis">Kein Ersatz für ärztliche oder physiotherapeutische Beratung.</p>
        {quellen_warnungen.length > 0 && (
          <p className="hinweis">⚠️ {quellen_warnungen.length} Quelle(n) konnten nicht automatisch verifiziert werden.</p>
        )}
      </section>
    </article>
  );
}
