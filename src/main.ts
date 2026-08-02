// === APP-VERDRAHTUNG (G0-E: Capability-Status-Anzeige & Transiente Events) ===
// Foundation-UI: read-only Capability-Status + App-Verdrahtung.
// KEINE Regel-Logik, KEINE Engine-Imports, KEIN Canvas, KEINE State-Mutation.
// @source specs/02-architektur/data-flow.md §1, §3 — Benutzeraktion → dispatch → Reducer → State → DOM
import {
  CAPABILITY_MANIFEST,
  createInitialState,
  reduceAppState,
  selectCapabilityState,
  selectCurrentScreen,
  selectIsReadOnly,
  selectTransientMessage,
} from './state/game-state';
import type { Action, AppState, CapabilityState } from './domain/types';
// G1: START-SCREEN-Rendering (G1-B). KEINE Engine-Imports, KEIN State-Import ausser Typ.
import { renderStartScreen } from './ui/start-screen';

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
    '  z-index: 1000;',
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

// === TRANSIENT (Toast: HINWEIS, nicht blockend — kein Canonical State) ===
export function handleTransient(action: Action): void {
  switch (action.type) {
    case 'ACTIVATE_CAPABILITY':
      showToast(TOAST_ACTIVATE_MESSAGE);
      break;
    case 'NAVIGATE_TO':
      // Erlaubte Screens (Reducer mutiert State): 'start' (G1), 'foundation-capability-status' (G0).
      // Alle anderen Screens sind placeholder (G2-Handoff) → Identity im Reducer → Toast.
      if (action.screen !== 'start' && action.screen !== 'foundation-capability-status') {
        showToast(TOAST_NAVIGATION_BLOCKED_MESSAGE);
      }
      break;
    case 'DISMISS_TRANSIENT':
      removeActiveToast();
      break;
    default:
      break;
  }
}

// === DISPATCH ===
export function dispatch(action: Action): void {
  const nextState = reduceAppState(appState, action);
  if (nextState !== appState) {
    appState = nextState;
    renderApp(appState);
  }
  // Transiente Nachrichten auch bei Identity (z.B. ACTIVATE_CAPABILITY auf placeholder).
  handleTransient(action);
}

/** Read-only Zugriff für Tests. @source specs/02-architektur/data-flow.md §1 */
export function getAppState(): AppState {
  return appState;
}

// === CLICK-HANDLER (Event-Delegation auf document — robust gegen Re-Render) ===
let clickHandlerAttached = false;

function attachClickHandler(): void {
  if (clickHandlerAttached) return;
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;

    // G1: START-SCREEN Buttons ([data-testid^="btn-"])
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      if (testId === 'btn-new-game') {
        // „Neues Spiel" → Navigation zu army-selection (G2-Handoff, blockiert)
        dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
        return;
      }
      if (testId && testId.startsWith('btn-')) {
        // Alle anderen START-SCREEN Buttons → Capability-Aktivierung (placeholder)
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
        return;
      }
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

function attachKeyHandler(): void {
  if (keyHandlerAttached) return;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;

    // G1: START-SCREEN Buttons (gleiche Dispatch-Logik wie Click-Handler)
    const btn = target?.closest('[data-testid^="btn-"]');
    if (btn) {
      const testId = btn.getAttribute('data-testid');
      event.preventDefault(); // Space: Scrollen verhindern
      if (testId === 'btn-new-game') {
        dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
        return;
      }
      if (testId && testId.startsWith('btn-')) {
        dispatch({ type: 'ACTIVATE_CAPABILITY', capability: testId });
        return;
      }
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

// === START ===
function startApp(): void {
  const app = document.getElementById('app');
  if (app) {
    renderApp(appState);
  }
  attachClickHandler();
  attachKeyHandler();
}

// Immer Listener registrieren (auch fuer Tests, die DOMContentLoaded dispatch-en).
document.addEventListener('DOMContentLoaded', startApp);
if (document.readyState !== 'loading') {
  // DOM ist bereits bereit (z.B. Modul-Import in jsdom-Tests) → sofort rendern.
  startApp();
}
