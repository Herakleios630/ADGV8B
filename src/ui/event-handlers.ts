// === EVENT-HANDLER (G2-REWORK-A: Extraktion aus main.ts) ===
// Event-Delegation auf document — robust gegen Re-Render. Idempotent via Modul-Flag.
// KEINE Regel-Logik, KEINE State-Mutation, KEINE Canvas-DOM-Logik.
// @source specs/02-architektur/data-flow.md §1, §3 — Benutzeraktion → dispatch → Reducer → State → UI
import type { Action, AppState } from '../domain/types';
// Forward-Import: popup-manager.ts wird in G2-REWORK-B erstellt (stellt showPopup/closePopup/getCurrentPopupType bereit).
// tsc-Check wird nach Abschluss von B erwartet.
import { showPopup, closePopup, getCurrentPopupType } from './popup-manager';
import { focusCurrentScreen } from './popup-focus';
// G2-REWORK-R1: btn-popup-ok acknowledged + close (ersetzt closePopup für Guidance-Popups).
// @source temp/subtask-G2-REWORK-R1-popup-acknowledge.md §event-handlers.ts
import { acknowledgeAndClose } from './popup-acknowledge';
// G2-V5-C: Dreistufen-Change-Handler extrahiert (Period/SubPeriod/Roster-Dropdowns).
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-C
import { attachChangeHandler } from './change-handlers';

type DispatchFn = (action: Action) => void;
type GetAppStateFn = () => AppState;
// Aktiver Spieler der Armee-Auswahl (P1 bis bestätigt, danach P2). @source src/state/game-state.ts selectActivePlayer
type SelectActivePlayerFn = (state: AppState) => 'P1' | 'P2';

// Modul-Idempotenz: verhindert doppelte Registrierung bei Hot-Reload.
let attached = false;

/** Gemeinsame Button-Aktivierung für Klick UND Keyboard (Enter/Space) — EIN Source of Truth. @source INTERACTION_BRIEF_G2.md §ROSTER-LISTE/§P1-P2-FLOW */
function activateButton(
  testId: string,
  dispatch: DispatchFn,
  getAppState: GetAppStateFn,
  selectActivePlayer: SelectActivePlayerFn
): void {
  if (testId === 'btn-new-game') { dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' }); return; }
  if (testId.startsWith('btn-select-roster-')) {
    // rosterId aus Testid parsen; aktiver Spieler entscheidet P1/P2
    const rosterId = testId.slice('btn-select-roster-'.length);
    dispatch({ type: 'SELECT_ARMY', playerId: selectActivePlayer(getAppState()), rosterId });
    return;
  }
  if (testId.startsWith('btn-roster-details-')) { return; } // UI-Only-Toggle (G2-D: DOM-Listener) — KEIN State-Dispatch
  if (testId === 'btn-confirm-p1') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' }); return; }
  if (testId === 'btn-confirm-p2') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P2' }); return; }
  // G2-REWORK-C2: btn-start-setup-Dispatch ENTFERNT — Summary-Popup ist primärer Weg zu START_SETUP.
  // btn-start-setup ist disabled (G2-REWORK-C1); Defense-in-Depth: kein Dispatch-Pfad.
  // @source INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #3–#5
  // G2-E-REWORK-D: Change → EDIT_ARMY (Reducer setzt confirmedX=false, selectedRosterX=null,
  // armyId=null; eigener Identity-Guard für bereits leere Auswahl). Kein SELECT_ARMY mehr —
  // Change-Button mutiert keine State-Details selbst, nur noch Dispatch.
  // @source GATE_PLAN_G2.md §G2-E | INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6
  // G2-V3-C: btn-change-roster-p1/p2 Aliase (One-Page-Layout) — Ändern = EDIT_ARMY (wie btn-change-p1/p2).
  // @source INTERACTION_BRIEF_G2.md §ONE-PAGE PERIOD/ROSTER SELECTION §DOM-ATTRIBUTE (btn-change-roster)
  if (testId === 'btn-change-p1' || testId === 'btn-change-roster-p1') { dispatch({ type: 'EDIT_ARMY', playerId: 'P1' }); return; }
  if (testId === 'btn-change-p2' || testId === 'btn-change-roster-p2') { dispatch({ type: 'EDIT_ARMY', playerId: 'P2' }); return; }
  if (testId === 'btn-back-army-selection') { dispatch({ type: 'NAVIGATE_TO', screen: 'start' }); return; }
  // Popup-Buttons (G2-REWORK-B/C — Option B) — VOR Catch-all, damit sie nicht als Capability gewertet werden.
  // @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW
  if (testId === 'btn-popup-ok') {
    const t = getCurrentPopupType();
    acknowledgeAndClose(t, closePopup);  // ← G2-REWORK-R1: guidance-Typ zum acknowledged-Set + close (ersetzt closePopup)
    if (t === 'setup-handoff') {
      dispatch({ type: 'START_SETUP' });
      // REWORK-C3-FOCUS: Nach Screen-Transition (setup-handoff → setup)
      // ist closePopup()s Fokus auf dem alten army-selection-Screen veraltet.
      // dispatch hat renderApp synchron ausgeführt → [data-screen="setup"] ist im DOM.
      // @source @game-designer-Blocker (setup-handoff-Fokus-Verlust)
      focusCurrentScreen();
    }
    return;
  }
  if (testId === 'btn-popup-change') {
    closePopup(); // Aendern = Popup schliessen, Edit ueber re-render nach close
    return;
  }
  if (testId === 'btn-popup-confirm') {
    closePopup();
    showPopup({
      type: 'setup-handoff',
      title: 'Setup',
      message: 'Armeen bestätigt. Setup beginnt.',
      buttons: ['ok'],
    });
    return;
  }
  // G1-Start-Screen-Platzhalter (btn-army-builder, btn-load, ...) → Capability-Aktivierung
  dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
}

// === CLICK-HANDLER (Event-Delegation auf document — robust gegen Re-Render) ===
let clickHandlerAttached = false;

function attachClickHandler(
  dispatch: DispatchFn,
  getAppState: GetAppStateFn,
  selectActivePlayer: SelectActivePlayerFn
): void {
  if (clickHandlerAttached) return;
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;

    // Buttons ([data-testid^="btn-"]): G1-Start-Screen + G2-Army-Selection
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      if (testId) activateButton(testId, dispatch, getAppState, selectActivePlayer);
      return;
    }

    // G0-Legacy: Capability-Row
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  clickHandlerAttached = true;
}

// === KEYBOARD-HANDLER (Keyboard-Parität: Enter/Space auf fokussierbarer Row → Aktivierung) ===
let keyHandlerAttached = false;

function attachKeyHandler(
  dispatch: DispatchFn,
  getAppState: GetAppStateFn,
  selectActivePlayer: SelectActivePlayerFn
): void {
  if (keyHandlerAttached) return;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;

    // Buttons: gleiche Dispatch-Logik wie Click-Handler (A06-Konformität)
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      event.preventDefault(); // Space: Scrollen verhindern
      if (testId) activateButton(testId, dispatch, getAppState, selectActivePlayer);
      return;
    }

    // G0-Legacy: Capability-Row
    const row = target?.closest('[data-testid="capability-row"]');
    if (row) {
      const capabilityId = row.getAttribute('data-capability-id');
      if (capabilityId) {
        event.preventDefault(); // Space: Scrollen verhindern
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: capabilityId });
      }
    }
  });
  keyHandlerAttached = true;
}

// === CHANGE-HANDLER (G2-V5-C) — extrahiert nach change-handlers.ts (Dreistufen: Period/SubPeriod/Roster) ===
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL UI-FLOW | SPEC_BRIEF_G2.md §G2-V5-C
// attachChangeHandler (idempotent, Modul-Flag) wird im Import oben aus './change-handlers' geladen.

/** Idempotente Registrierung aller Event-Listener (Click + Keyboard + Change). @source specs/02-architektur/data-flow.md §1, §3 */
export function attachAllEventHandlers(
  dispatch: DispatchFn,
  getAppState: GetAppStateFn,
  selectActivePlayer: SelectActivePlayerFn
): void {
  if (attached) return;
  attachClickHandler(dispatch, getAppState, selectActivePlayer);
  attachKeyHandler(dispatch, getAppState, selectActivePlayer);
  attachChangeHandler(dispatch); // G2-V5-C: importiert aus './change-handlers' (Dreistufen-Dropdowns)
  attached = true;
}
