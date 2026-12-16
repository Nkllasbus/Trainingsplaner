import { auth } from "./firebase";
import { KI_URL } from "./config";
import type { Ergebnis, SpielerProfil } from "./types";

/** Schickt das Profil an den KI-Server und meldet den Fortschritt live zurück. */
export async function planAnfordern(profil: SpielerProfil, wochen: number, fortschritt: (t: string) => void): Promise<Ergebnis> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Nicht angemeldet. Bitte Seite neu laden.");

  const res = await fetch(KI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ profil, wochen }),
  });
  if (!res.ok || !res.body) {
    const daten = await res.json().catch(() => ({}));
    throw new Error(daten.fehler ?? `Server-Fehler (${res.status})`);
  }

  // Antwort kommt Zeile für Zeile: {status}, {ping}, am Ende {ergebnis} oder {fehler}
  const leser = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let puffer = "";
  for (;;) {
    const { value, done } = await leser.read();
    if (done) break;
    puffer += value;
    const zeilen = puffer.split("\n");
    puffer = zeilen.pop() ?? "";
    for (const z of zeilen) {
      if (!z.trim()) continue;
      const msg = JSON.parse(z);
      if (msg.status) fortschritt(msg.status);
      if (msg.fehler) throw new Error(msg.fehler);
      if (msg.ergebnis) return msg.ergebnis as Ergebnis;
    }
  }
  throw new Error("Verbindung abgebrochen. Bitte erneut versuchen.");
}
