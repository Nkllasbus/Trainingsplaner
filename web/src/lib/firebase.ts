import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider, OAuthProvider, createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type User,
} from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc,
} from "firebase/firestore";
import { firebaseConfig } from "../firebase-config";
import type { Ergebnis, Favorit, GespeicherterPlan, SpielerProfil, Uebung } from "../types";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
auth.languageCode = "de";
const db = getFirestore(app);

// ---------- Anmeldung ----------
export const beiAnmeldung = (cb: (u: User | null) => void) => onAuthStateChanged(auth, cb);

export function mitGoogle() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export function mitApple() {
  const provider = new OAuthProvider("apple.com");
  provider.addScope("email");
  provider.addScope("name");
  provider.setCustomParameters({ locale: "de_DE" });
  return signInWithPopup(auth, provider);
}

export const mitEmail = (email: string, passwort: string) => signInWithEmailAndPassword(auth, email, passwort);

export async function registrieren(name: string, email: string, passwort: string) {
  const { user } = await createUserWithEmailAndPassword(auth, email, passwort);
  if (name) await updateProfile(user, { displayName: name });
  return user;
}

export const passwortVergessen = (email: string) => sendPasswordResetEmail(auth, email);
export const abmelden = () => signOut(auth);

/** Verständliche deutsche Fehlermeldungen für Firebase-Fehler. */
export function fehlerText(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  const texte: Record<string, string> = {
    "auth/invalid-email": "Diese E-Mail-Adresse ist ungültig.",
    "auth/invalid-credential": "E-Mail oder Passwort ist falsch.",
    "auth/wrong-password": "E-Mail oder Passwort ist falsch.",
    "auth/user-not-found": "Zu dieser E-Mail gibt es kein Konto.",
    "auth/email-already-in-use": "Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.",
    "auth/weak-password": "Das Passwort braucht mindestens 6 Zeichen.",
    "auth/too-many-requests": "Zu viele Versuche. Bitte warte kurz.",
    "auth/network-request-failed": "Keine Internetverbindung.",
    "auth/popup-blocked": "Das Anmeldefenster wurde blockiert. Bitte Pop-ups erlauben.",
    "auth/operation-not-allowed": "Diese Anmeldeart ist noch nicht freigeschaltet.",
    "auth/unauthorized-domain": "Diese Webseite ist in Firebase noch nicht freigegeben.",
    "auth/account-exists-with-different-credential": "Diese E-Mail ist schon mit einer anderen Anmeldeart verknüpft.",
  };
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  return texte[code] ?? (e instanceof Error ? e.message : "Etwas ist schiefgelaufen.");
}

// ---------- Pläne: nutzer/{uid}/plaene ----------
const plaene = (uid: string) => collection(db, "nutzer", uid, "plaene");

export async function planSpeichern(uid: string, profil: SpielerProfil, wochen: number, ergebnis: Ergebnis) {
  return (await addDoc(plaene(uid), { profil, wochen, ergebnis, erstellt: serverTimestamp() })).id;
}

export function plaeneBeobachten(uid: string, cb: (l: GespeicherterPlan[]) => void) {
  return onSnapshot(query(plaene(uid), orderBy("erstellt", "desc"), limit(50)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }) as GespeicherterPlan)));
}

export const planLoeschen = (uid: string, id: string) => deleteDoc(doc(db, "nutzer", uid, "plaene", id));

// ---------- Lieblingsübungen: nutzer/{uid}/favoriten ----------
const favoriten = (uid: string) => collection(db, "nutzer", uid, "favoriten");
export const favoritId = (u: Pick<Uebung, "name">) =>
  u.name.toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "").slice(0, 100) || "uebung";

export function favoritenBeobachten(uid: string, cb: (l: Favorit[]) => void) {
  return onSnapshot(query(favoriten(uid), orderBy("gespeichert", "desc"), limit(200)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Favorit)));
}

export function favoritSetzen(uid: string, u: Uebung, an: boolean) {
  const ref = doc(db, "nutzer", uid, "favoriten", favoritId(u));
  return an
    ? setDoc(ref, { uebung: u, gespeichert: serverTimestamp() })
    : deleteDoc(ref);
}
