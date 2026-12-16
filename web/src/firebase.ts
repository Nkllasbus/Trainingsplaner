import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import {
  addDoc, collection, doc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, where,
} from "firebase/firestore";
import { firebaseConfig } from "./firebase-config";
import type { Anfrage, SpielerProfil } from "./types";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const db = getFirestore(app);

/** Meldet den Nutzer an (vorerst anonym, später z. B. E-Mail/Google). */
export function beimAnmelden(callback: (user: User | null) => void) {
  const stop = onAuthStateChanged(auth, (user) => {
    if (!user) signInAnonymously(auth).catch((e) => console.error(e));
    callback(user);
  });
  return stop;
}

/** Legt eine neue Anfrage an. Die Cloud Function startet dann automatisch. */
export async function anfrageSenden(uid: string, profil: SpielerProfil, wochen: number) {
  const ref = await addDoc(collection(db, "anfragen"), {
    uid, profil, wochen, status: "neu", erstellt: serverTimestamp(),
  });
  return ref.id;
}

/** Live-Updates einer einzelnen Anfrage (Fortschritt, Ergebnis). */
export function anfrageBeobachten(id: string, callback: (a: Anfrage | null) => void) {
  return onSnapshot(doc(db, "anfragen", id), (snap) =>
    callback(snap.exists() ? ({ id: snap.id, ...snap.data() } as Anfrage) : null));
}

/** Live-Liste aller Anfragen des Nutzers. */
export function meineAnfragenBeobachten(uid: string, callback: (liste: Anfrage[]) => void) {
  const q = query(collection(db, "anfragen"), where("uid", "==", uid), orderBy("erstellt", "desc"), limit(30));
  return onSnapshot(q, (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Anfrage)));
}
