// === POPUP-ACKNOWLEDGE (G2-REWORK-R1) ===
// Transienter Modul-State: verfolgt, welche Guidance-Popups der Spieler via btn-popup-ok
// bereits bestätigt hat. Kein Canonical State (kein AppState), kein G3-State.
// Reset bei NAVIGATE_TO (Zurück/Neues Spiel) und EDIT_ARMY (Ändern → Guidance erneut).
// @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW (#2, #6 — btn-popup-ok dismiss)
// Dependency-Injection statt require(): getCurrentPopupType/closePopup werden vom Aufrufer
// injiziert — vermeidet zirkulären Import zwischen popup-acknowledge.ts und popup-manager.ts
// (require() ist im Browser/Vite-ESM nicht verfügbar; madge zählt import type als Kante).

let acknowledged = new Set<string>();

/** Fügt den übergebenen Popup-Typ zum acknowledged-Set hinzu und schliesst das Popup.
 *  Wird von event-handlers.ts bei btn-popup-ok aufgerufen (ersetzt closePopup()). */
export function acknowledgeAndClose(type: string | null, closePopup: () => void): void {
  if (type) acknowledged.add(type);
  closePopup();
}

/** Prüft, ob ein Popup-Typ bereits acknowledged wurde (für resolvePopupState-Guards). */
export function isAcknowledged(type: string): boolean {
  return acknowledged.has(type);
}

/** Setzt alle Acknowledgements zurück (bei NAVIGATE_TO / EDIT_ARMY — neue Auswahl). */
export function resetPopupAck(): void {
  acknowledged.clear();
}
