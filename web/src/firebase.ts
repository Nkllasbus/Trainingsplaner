import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp,
} from "firebase/firestore";
import { firebaseConfig } from "./firebase-config";
import type { GespeicherterPlan, Ergebnis, SpielerProfil } from "./types";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const db = getFirestore(app);

/** Meldet den Nutzer an (vorerst anonym; später einfach E-Mail/Google ergänzen). */
export function beimAnmelden(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) signInAnonymously(auth).catch((e) => console.error(e));
    callback(user);
  });
}

// Pläne liegen unter nutzer/{uid}/plaene/{id}: jeder sieht nur seine eigenen.
const plaeneVon = (uid: string) => collection(db, "nutzer", uid, "plaene");

export async function planSpeichern(uid: string, profil: SpielerProfil, wochen: number, ergebnis: Ergebnis) {
  const ref = await addDoc(plaeneVon(uid), { profil, wochen, ergebnis, erstellt: serverTimestamp() });
  return ref.id;
}

export function meinePlaeneBeobachten(uid: string, callback: (liste: GespeicherterPlan[]) => void) {
  const q = query(plaeneVon(uid), orderBy("erstellt", "desc"), limit(50));
  return onSnapshot(q, (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GespeicherterPlan)));
}

export function planLoeschen(uid: string, id: string) {
  return deleteDoc(doc(db, "nutzer", uid, "plaene", id));
}
