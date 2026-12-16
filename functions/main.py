"""Firebase Cloud Function: der Trainingsplan-Agent in der Cloud.

Ablauf:
  1. Die Webseite/App legt in Firestore ein Dokument in "anfragen" an (mit Spielerprofil, status="neu").
  2. Diese Funktion startet automatisch, erstellt den Plan und schreibt Fortschritt + Ergebnis
     in dasselbe Dokument zurück. Die Webseite zeigt die Änderungen live an.
"""
from datetime import datetime, timedelta, timezone

from firebase_admin import firestore, initialize_app
from firebase_functions import firestore_fn, options
from pydantic import ValidationError

from agent import AgentFehler, erstelle_trainingsplan
from modelle import SpielerProfil

initialize_app()

MAX_PLAENE_PRO_TAG = 3  # schützt vor zu hohen Kosten


def _db():
    return firestore.client()


@firestore_fn.on_document_created(
    document="anfragen/{anfrage_id}",
    region="europe-west3",                # Frankfurt
    secrets=["ANTHROPIC_API_KEY"],        # sicher hinterlegter Schlüssel
    timeout_sec=540,                      # Recherche dauert einige Minuten
    memory=options.MemoryOption.MB_512,
    max_instances=10,
)
def plan_erstellen(event: firestore_fn.Event[firestore_fn.DocumentSnapshot | None]) -> None:
    if event.data is None:
        return
    ref = event.data.reference
    daten = event.data.to_dict() or {}

    # Nur neue Anfragen bearbeiten (Trigger kann in seltenen Fällen doppelt feuern)
    @firestore.transactional
    def uebernehmen(transaktion):
        aktuell = ref.get(transaction=transaktion).to_dict() or {}
        if aktuell.get("status") != "neu":
            return False
        transaktion.update(ref, {"status": "laeuft", "fortschritt": "Anfrage angenommen"})
        return True

    if not uebernehmen(_db().transaction()):
        return

    def fehler(text: str) -> None:
        ref.update({"status": "fehler", "fehler": text, "fertig_am": firestore.SERVER_TIMESTAMP})

    # Tageslimit pro Nutzer
    uid = daten.get("uid")
    seit = datetime.now(timezone.utc) - timedelta(days=1)
    anzahl = len(list(
        _db().collection("anfragen").where("uid", "==", uid).where("erstellt", ">=", seit).stream()
    ))
    if anzahl > MAX_PLAENE_PRO_TAG:
        fehler(f"Tageslimit erreicht ({MAX_PLAENE_PRO_TAG} Pläne pro 24 Stunden).")
        return

    try:
        profil = SpielerProfil.model_validate({**daten.get("profil", {}), "spieler_id": uid or "unbekannt"})
    except ValidationError as e:
        fehler(f"Spielerprofil unvollständig: {e.error_count()} Feld(er) fehlerhaft.")
        return

    def log(text: str) -> None:
        ref.update({"fortschritt": text.strip()})

    try:
        ergebnis = erstelle_trainingsplan(profil, wochen=int(daten.get("wochen", 4)), log=log)
    except AgentFehler as e:
        fehler(str(e))
        return
    except Exception as e:  # noqa: BLE001 - Nutzer soll immer eine Rückmeldung sehen
        print(f"Unerwarteter Fehler: {e!r}")
        fehler("Unerwarteter Fehler bei der Planerstellung. Bitte später erneut versuchen.")
        return

    ref.update({
        "status": "fertig",
        "fortschritt": "Fertig",
        "ergebnis": ergebnis,
        "fertig_am": firestore.SERVER_TIMESTAMP,
    })
