// Federn wie in iOS (UIKit-Spring-Animationen)
export const federKnopf = { type: "spring", stiffness: 600, damping: 30 } as const;
export const federSeite = { type: "spring", stiffness: 320, damping: 36, mass: 1 } as const;
export const federWeich = { type: "spring", stiffness: 260, damping: 26 } as const;
export const federHuepf = { type: "spring", stiffness: 500, damping: 14 } as const;

/** Kurzes Vibrieren auf Handys (Android/teilweise), ersetzt die iOS-Haptik im Browser. */
export function haptik(stark = false) {
  try { navigator.vibrate?.(stark ? 18 : 8); } catch { /* egal */ }
}
