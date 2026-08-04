// === APP-VERDRAHTUNG (G0-E: Capability-Status-Anzeige & Transiente Events) ===
// Foundation-UI: read-only Capability-Status + App-Verdrahtung.
// KEINE Regel-Logik, KEINE Engine-Imports, KEIN Canvas, KEINE State-Mutation.
// @source specs/02-architektur/data-flow.md §1, §3 — Benutzeraktion → dispatch → Reducer → State → DOM
import {
  CAPABILITY_MANIFEST,
  createInitialState,
  reduceAppState,
  selectActivePlayer,
  selectArmyValidation,
  selectCapabilityState,
  selectCurrentScreen,
  selectIsReadOnly,
  selectTransientMessage,
} from './state/game-state';
import type { Action, AppState, CapabilityState } from './domain/types';
// G1: START-SCREEN-Rendering (G1-B). KEINE Engine-Imports, KEIN State-Import ausser Typ.
import { renderStartScreen } from './ui/start-screen';
// G2-E: ARMY-SELECTION-Rendering (G2-D). Routing + Event-Delegation in main.ts (G2-E).
// @source specs/02-architektur/data-flow.md §1, §3 — dispatch → Reducer → State → UI
import { renderArmySelection } from './ui/army-selection';
// G2-REWORK-A: Event-Handler-Extraktion (Event-Delegation auf document, idempotent).
import { attachAllEventHandlers } from './ui/event-handlers';
// G2-REWORK-C: Popup-Trigger in Dispatch-Pipeline (BLOCKENDE Guidance-Popups, transienter UI-State).
// setup-handoff wird NIE von resolvePopupState returned (Option B: event-handler-gesteuert).
// @source SPEC_BRIEF_G2.md §G2-REWORK-C | INTERACTION_BRIEF_G2.md §POPUP-SPEZIFIKATION
import { showPopup, closePopup, resolvePopupState, getCurrentPopupType, isPopupOpen } from './ui/popup-manager';
// G2-REWORK-R1: Ack-Reset bei neuer Auswahl (Zurück/Neues Spiel + Ändern). Transienter UI-State, kein Canonical State.
// @source temp/subtask-G2-REWORK-R1-popup-acknowledge.md §main.ts
import { resetPopupAck } from './ui/popup-acknowledge';

// === STATE (einzige Mutation via reduceAppState) ===
let appState: AppState = createInitialState();

// === UI-KONSTANTEN ===
/** Auto-Dismiss der Toast-Nachricht in ms. @source INTERACTION_BRIEF_G0.md §TRANSIENT-EVENTS */
const TOAST_AUTO_DISMISS_MS = 3000;
/** Label für placeholder-Capabilities. @source specs/04-product/capability-states.md §2 */
const PLACEHOLDER_LABEL = 'Coming Soon';
/** Toast bei Aktivierungsversuch einer placeholder-Capability. @source specs/04-product/capability-states.md §§38–43 */
const TOAST_ACTIVATE_MESSAGE = 'Coming Soon';
/** Toast bei blockierter Navigation. @source architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29 */
const TOAST_NAVIGATION_BLOCKED_MESSAGE = 'Capability noch nicht verfügbar';

// === MINIMALES FOUNDATION-STYLING (kein separates Stylesheet — Task Card erlaubt <style>-Tag) ===
// Farben = verbindliche Design-System-Tokens.
// @source specs/04-product/visual-direction.md §1 — Panels #1a1a2e (dark), Text #e0d5c0 (light parchment),
// Grid #c4b599, Parchment #d4c5a9; Font-Fallback serif @source visual-direction.md §8
const FOUNDATION_STYLE_ID = 'foundation-styles';

/** Injiziert ein einmaliges <style>-Element für die sichtbare Foundation-Ansicht + Toast. */
function injectFoundationStyles(): void {
  if (document.getElementById(FOUNDATION_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = FOUNDATION_STYLE_ID;
  style.textContent = [
    // @source visual-direction.md §1 — Panels #1a1a2e (dark), Text #e0d5c0 (light parchment)
    '[data-testid="foundation-capability-status"] {',
    '  background-color: #1a1a2e;',
    '  color: #e0d5c0;',
    '  font-family: Georgia, "Times New Roman", serif;',
    '  padding: 16px 20px;',
    '  border: 1px solid #c4b599;',
    '  border-radius: 6px;',
    '  max-width: 680px;',
    '}',
    '[data-testid="foundation-capability-status"] h1 {',
    '  color: #e0d5c0;',
    '  font-size: 1.3rem;',
    '  margin: 0 0 12px;',
    '}',
    '[data-testid="foundation-capability-status"] table {',
    '  border-collapse: collapse;',
    '  width: 100%;',
    '}',
    '[data-testid="foundation-capability-status"] td {',
    '  border: 1px solid #c4b599;',
    '  padding: 6px 10px;',
    '}',
    // Deaktivierte Zeilen abgeblendet (Grid-Token), Fokus sichtbar (Keyboard-Parität)
    '[data-testid="foundation-capability-status"] tr[aria-disabled="true"] {',
    '  color: #c4b599;',
    '  cursor: not-allowed;',
    '}',
    '[data-testid="capability-row"]:focus-visible {',
    '  outline: 2px solid #e0d5c0;',
    '  outline-offset: -2px;',
    '}',
    // Toast (HINWEIS, transient, unten zentriert) — Panels + light parchment Tokens
    '.toast-hint {',
    '  position: fixed;',
    '  bottom: 24px;',
    '  left: 50%;',
    '  transform: translateX(-50%);',
    '  background-color: #1a1a2e;',
    '  color: #e0d5c0;',
    '  border: 1px solid #c4b599;',
    '  border-radius: 4px;',
    '  padding: 10px 18px;',
    '  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);',
    // REWORK-C: Toast z-index 50 — UNTER Popup-Overlay (1099) / Dialog (1100),
    // sichtbar NACH Popup-Schliessung. @source SPEC_BRIEF_G2.md §G2-REWORK-C Z.260–261
    '  z-index: 50;',
    '}',
  ].join('\n');
  document.head.appendChild(style);
}

// === TOAST-ZUSTAND (rein DOM-basiert, KEIN Canonical State) ===
let activeToast: { element: HTMLDivElement; timeoutId: number } | null = null;

function removeActiveToast(): void {
  if (activeToast) {
    window.clearTimeout(activeToast.timeoutId);
    activeToast.element.remove();
    activeToast = null;
  }
}

function showToast(message: string): void {
  // Concurrency: alten Toast entfernen, bevor der neue erscheint.
  removeActiveToast();
  const app = document.getElementById('app');
  if (!app) return;
  const toast = document.createElement('div');
  toast.setAttribute('data-testid', 'transient-message');
  toast.className = 'toast-hint';
  toast.textContent = message;
  app.appendChild(toast);
  const timeoutId = window.setTimeout(removeActiveToast, TOAST_AUTO_DISMISS_MS);
  activeToast = { element: toast, timeoutId };
}

// === CANVAS-HINTERGRUND (I5: Parchment #d4c5a9, hinter dem START-SCREEN-DOM) ===
// Idempotent: wird nur beim ersten START-SCREEN-Render erzeugt.
// @source specs/04-product/visual-direction.md §1 — Board background #d4c5a9 (parchment)
let parchmentCanvasInjected = false;

function ensureParchmentCanvas(): void {
  if (parchmentCanvasInjected) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'parchment-bg';
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
  const ctx = canvas.getContext('2d');
  if (ctx) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.fillStyle = '#d4c5a9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  document.body.insertBefore(canvas, document.body.firstChild);
  parchmentCanvasInjected = true;
}

// === RENDER ===
export function renderApp(state: AppState): void {
  const app = document.getElementById('app');
  if (!app) return;
  injectFoundationStyles();
  // Layering-Fix (Visual-Review G1-C): #app als eigener Stacking-Context ÜBER dem
  // fixed Parchment-Canvas (z-index:0). OHNE position/z-index würde das Canvas das
  // START-SCREEN-Panel überdecken (positionierte Elemente malen über statischen).
  // @source GATE_PLAN_G1.md §I4 — Canvas = Parchment-Hintergrund (#d4c5a9) hinter
  // START-SCREEN-DOM (Minimum-Deckung); INTERACTION_BRIEF_G1.md §I4
  app.style.position = 'relative';
  app.style.zIndex = '1';
  app.replaceChildren();

  const currentScreen = selectCurrentScreen(state);

  // G1: START-SCREEN (playable) — renderStartScreen setzt data-testid="start-screen"
  // etc.; KEIN foundation-capability-status-Container mehr.
  if (currentScreen === 'start') {
    ensureParchmentCanvas();
    renderStartScreen(app, state);
    return;
  }

  // G2-E: ARMY-SELECTION (G2-D playable) — Routing, Parchment-Hintergrund bleibt (G1).
  // @source specs/02-architektur/ui-layout.md §Programm-Flow | specs/04-product/screen-flows.md §1
  if (currentScreen === 'army-selection') {
    ensureParchmentCanvas();
    renderArmySelection(app, state);
    triggerPopupIfNeeded(state);   // ← REWORK: Popup nach Screen-Render
    return;
  }

  // G0-Legacy: Foundation-Capability-Status (unverändert — Fallback)
  const container = document.createElement('div');
  container.setAttribute('data-testid', 'foundation-capability-status');
  container.setAttribute('data-read-only', String(selectIsReadOnly(state)));
  container.setAttribute('data-screen', selectCurrentScreen(state));

  const h1 = document.createElement('h1');
  h1.textContent = 'ADG V5 — Foundation';
  container.appendChild(h1);

  const table = document.createElement('table');
  const entries = Object.entries(CAPABILITY_MANIFEST.capabilities);
  for (const [capabilityId] of entries) {
    const capabilityState: CapabilityState = selectCapabilityState(state, capabilityId);
    const row = document.createElement('tr');
    row.setAttribute('data-testid', 'capability-row');
    row.setAttribute('data-capability-id', capabilityId);
    row.setAttribute('data-capability-state', capabilityState);
    // Keyboard-Parität: Rows sind fokussierbar (tabindex) und verhalten sich wie Buttons (role).
    // aria-disabled bleibt SEMANTISCH (Task Card Z.151): blockiert weder Click noch Enter/Space.
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    if (capabilityState === 'placeholder') {
      row.setAttribute('aria-disabled', 'true');
    }

    const nameCell = document.createElement('td');
    nameCell.textContent = capabilityId;
    const stateCell = document.createElement('td');
    stateCell.textContent = capabilityState === 'placeholder' ? PLACEHOLDER_LABEL : capabilityState;

    row.appendChild(nameCell);
    row.appendChild(stateCell);
    table.appendChild(row);
  }
  container.appendChild(table);

  const transientMessage = selectTransientMessage(state);
  if (transientMessage !== null) {
    const toast = document.createElement('div');
    toast.setAttribute('data-testid', 'transient-message');
    toast.className = 'toast-hint';
    toast.textContent = transientMessage;
    container.appendChild(toast);
  }

  app.appendChild(container);
}

/** Armee-Name für Toast-Texte: via availableRosters + players[].armyId (State nach Reducer). @source INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS */
function getSelectedArmyName(playerId: string): string | null {
  const state = getAppState();
  const player = state.players.find((p) => p.id === playerId);
  return player && player.armyId !== null
    ? state.availableRosters.find((r) => r.rosterId === player.armyId)?.armyName ?? null
    : null;
}

// === POPUP-TRIGGER (G2-REWORK-C: BLOCKENDE Guidance-Popups nach State-Wechsel/Screen-Render) ===
/** Popup-Trigger nach jedem State-Wechsel und Screen-Render.
 *  Dedupliziert: gleichen Popup-Typ nicht erneut oeffnen.
 *  setup-handoff wird NIE von resolvePopupState returned (Option B: transient via event-handler).
 *  @source SPEC_BRIEF_G2.md §G2-REWORK-C Z.208–219 */
function triggerPopupIfNeeded(state: AppState): void {
  const config = resolvePopupState(state);
  if (!config) {
    if (isPopupOpen()) closePopup();
    return;
  }
  // Dedup: gleichen Typ nicht erneut oeffnen
  if (getCurrentPopupType() === config.type) return;
  showPopup(config);
}

// === TRANSIENT (Toast: HINWEIS, nicht blockend — kein Canonical State) ===
export function handleTransient(action: Action): void {
  switch (action.type) {
    case 'ACTIVATE_CAPABILITY':
      showToast(TOAST_ACTIVATE_MESSAGE);
      break;
    case 'NAVIGATE_TO':
      // Erlaubte Screens: 'start' (G1), 'foundation-capability-status' (G0), 'army-selection' (G2).
      // Alle anderen Screens sind placeholder (G3+-Handoff) → Identity im Reducer → Toast.
      if (action.screen !== 'start' && action.screen !== 'foundation-capability-status' && action.screen !== 'army-selection') {
        showToast(TOAST_NAVIGATION_BLOCKED_MESSAGE);
      }
      break;
    case 'SELECT_ARMY': {
      const playerName = getAppState().players.find((p) => p.id === action.playerId)?.name ?? action.playerId;
      const armyName = getSelectedArmyName(action.playerId);
      if (armyName) showToast(`${playerName} wählt ${armyName}`);
      break;
    }
    // G2-V5-C: Period-Wechsel → Toast mit Period-Name (string statt Year, kein Math.abs mehr).
    // Period-Change-Reset (Reducer setzt transientMessage) → Reset-Toast statt generischer Meldung.
    // @source INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS | SPEC_BRIEF_G2.md §G2-V5-C
    case 'SELECT_PERIOD': {
      const resetMsg = getAppState().ui.transientMessage;
      if (resetMsg === 'Auswahl zurückgesetzt — Periode geändert.') {
        showToast(resetMsg);
        break;
      }
      const p = getAppState().players.find(p => p.id === action.playerId);
      const playerName = p?.name ?? action.playerId;
      showToast(`${playerName}: Periode „${action.period}" gewählt.`);
      break;
    }
    // G2-V5-C: SubPeriod-Wechsel → Toast (HINWEIS, nicht blockend).
    // SubPeriod-Change-Reset (Reducer setzt transientMessage) → Reset-Toast statt generischer Meldung.
    // @source INTERACTION_BRIEF_G2.md §TRANSIENT-EVENTS | SPEC_BRIEF_G2.md §G2-V5-C
    case 'SELECT_SUBPERIOD': {
      const resetMsg = getAppState().ui.transientMessage;
      if (resetMsg === 'Auswahl zurückgesetzt — Sub-Periode geändert.') {
        showToast(resetMsg);
        break;
      }
      const p = getAppState().players.find(p => p.id === action.playerId);
      const playerName = p?.name ?? action.playerId;
      showToast(`${playerName}: Sub-Periode „${action.subPeriod}" gewählt.`);
      break;
    }
    case 'CONFIRM_ARMY': {
      const armyName = getSelectedArmyName(action.playerId);
      if (!armyName) break;
      showToast(action.playerId === 'P1'
        ? `Spieler 1 hat ${armyName} gewählt. Spieler 2 ist dran.`
        : `Spieler 2 hat ${armyName} gewählt.`);
      break;
    }
    case 'EDIT_ARMY': {
      // G2-E-REWORK-D: Change-Flow-Feedback — Toast nach Dispatch, kein State-Detail im UI.
      // @source INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6, §TRANSIENT-EVENTS (HINWEIS)
      const playerName = getAppState().players.find((p) => p.id === action.playerId)?.name ?? action.playerId;
      showToast(`${playerName} ändert seine Auswahl.`);
      break;
    }
    case 'START_SETUP': {
      const validation = selectArmyValidation(getAppState());
      if (validation.status === 'valid') showToast('Beide Armeen bestätigt. Setup beginnt.');
      else if (validation.diagnostics.length > 0) showToast(validation.diagnostics.join('; '));
      break;
    }
    case 'DISMISS_TRANSIENT':
      removeActiveToast();
      break;
    default:
      break;
  }
}

// === DISPATCH ===
export function dispatch(action: Action): void {
  // G2-REWORK-R1: Ack-Reset VOR reduceAppState/triggerPopupIfNeeded — Zurück/Neues Spiel (NAVIGATE_TO)
  // + Ändern (EDIT_ARMY) = neue Auswahl → Guidance-Popup erneut zeigen.
  // @source temp/subtask-G2-REWORK-R1-popup-acknowledge.md | tests/visual/army-selection-rework.spec.ts T16
  if (action.type === 'NAVIGATE_TO' || action.type === 'EDIT_ARMY') resetPopupAck();
  const nextState = reduceAppState(appState, action);
  if (nextState !== appState) {
    appState = nextState;
    renderApp(appState);
    triggerPopupIfNeeded(appState);  // ← REWORK: Popup nach State-Wechsel
  }
  // Transiente Nachrichten auch bei Identity (z.B. ACTIVATE_CAPABILITY auf placeholder).
  handleTransient(action);
}

/** Read-only Zugriff für Tests. @source specs/02-architektur/data-flow.md §1 */
export function getAppState(): AppState {
  return appState;
}

// === START ===
function startApp(): void {
  const app = document.getElementById('app');
  if (app) {
    renderApp(appState);
  }
  attachAllEventHandlers(dispatch, getAppState, selectActivePlayer);
  // G2-E: Roster beim App-Start laden (idempotent — LOAD_ROSTERS Reducer macht Identity wenn bereits geladen)
  dispatch({ type: 'LOAD_ROSTERS' });
}

// Immer Listener registrieren (auch fuer Tests, die DOMContentLoaded dispatch-en).
document.addEventListener('DOMContentLoaded', startApp);
if (document.readyState !== 'loading') {
  // DOM ist bereits bereit (z.B. Modul-Import in jsdom-Tests) → sofort rendern.
  startApp();
}
