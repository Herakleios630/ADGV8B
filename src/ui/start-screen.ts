// === UI: START-SCREEN (G1-B) — Rendering-only, DOM via createElement ===
// Baut den START-SCREEN-DOM (Titel, Untertitel, 6 Buttons) und liefert das
// Parchment-Canvas (#d4c5a9) fuer I5. KEINE Regel-Logik, KEIN State-Import
// (nur Typ), UI liest State ausschliesslich via Parameter (I12).
// @source specs/04-product/screen-flows.md §2 — 6 Buttons verbindlich
// @source specs/04-product/visual-direction.md §1, §8 — Design-Tokens + Font
import type { AppState } from '../domain/types';

// === DESIGN-TOKENS (verbindlich) ===
// Panels #1a1a2e, Text #e0d5c0, Grid/Border #c4b599, Parchment #d4c5a9,
// Button-Flaeche #2a2a4e, Font Georgia, "Times New Roman", serif.
// @source specs/04-product/visual-direction.md §1, §8
const PANEL_BG = '#1a1a2e';
const TEXT_COLOR = '#e0d5c0';
const BORDER_COLOR = '#c4b599';
const PARCHMENT_COLOR = '#d4c5a9';
const BUTTON_BG = '#2a2a4e';
const FONT_FAMILY = 'Georgia, "Times New Roman", serif';

// === BUTTON-KONFIGURATION (screen-flows.md §2 — verbindliche Reihenfolge) ===
// I13-DOM-Vertrag: [data-testid="btn-new-game"] (aktiv) + 5 Platzhalter mit
// aria-disabled="true":
//   [data-testid="btn-army-builder"]  → "Army Builder"
//   [data-testid="btn-load"]          → "Szenario laden"
//   [data-testid="btn-replay"]        → "Replay"
//   [data-testid="btn-ai-match"]      → "AI Match"
//   [data-testid="btn-options"]       → "Optionen"
type ButtonSpec = {
  readonly testId: string;
  readonly label: string;
  readonly disabled: boolean;
};

const START_SCREEN_BUTTONS: readonly ButtonSpec[] = [
  { testId: 'btn-new-game', label: 'Neues Spiel', disabled: false },
  { testId: 'btn-army-builder', label: 'Army Builder', disabled: true },
  { testId: 'btn-load', label: 'Szenario laden', disabled: true },
  { testId: 'btn-replay', label: 'Replay', disabled: true },
  { testId: 'btn-ai-match', label: 'AI Match', disabled: true },
  { testId: 'btn-options', label: 'Optionen', disabled: true },
];

/** Baut den START-SCREEN-DOM in den Container (Replace-Children-Pattern). */
export function renderStartScreen(container: HTMLElement, state: AppState): void {
  container.replaceChildren();

  const screen = document.createElement('div');
  screen.setAttribute('data-testid', 'start-screen');
  screen.setAttribute('data-screen', state.ui.currentScreen);
  screen.setAttribute('data-read-only', String(state.ui.readOnly));
  screen.style.backgroundColor = PANEL_BG;
  screen.style.color = TEXT_COLOR;
  screen.style.fontFamily = FONT_FAMILY;
  screen.style.padding = '32px';
  screen.style.maxWidth = '480px';
  screen.style.margin = '60px auto';
  screen.style.border = `1px solid ${BORDER_COLOR}`;
  screen.style.borderRadius = '6px';

  const h1 = document.createElement('h1');
  h1.textContent = 'ART DE LA GUERRE';
  h1.style.color = TEXT_COLOR;
  h1.style.fontSize = '2rem';
  h1.style.textAlign = 'center';
  h1.style.margin = '0 0 8px';
  screen.appendChild(h1);

  const subtitle = document.createElement('div');
  subtitle.className = 'subtitle';
  subtitle.textContent = 'ONLINE V2';
  subtitle.style.color = BORDER_COLOR;
  subtitle.style.fontSize = '1rem';
  subtitle.style.textAlign = 'center';
  subtitle.style.margin = '0 0 32px';
  screen.appendChild(subtitle);

  for (const spec of START_SCREEN_BUTTONS) {
    screen.appendChild(createStartButton(spec));
  }

  container.appendChild(screen);
}

/** Erzeugt einen START-SCREEN-Button (data-testid, role, tabindex, Styles). */
function createStartButton(spec: ButtonSpec): HTMLButtonElement {
  const button = document.createElement('button');
  button.setAttribute('data-testid', spec.testId);
  button.setAttribute('role', 'button');
  button.setAttribute('tabindex', '0');
  button.textContent = spec.label;
  button.style.display = 'block';
  button.style.width = '100%';
  button.style.padding = '12px';
  button.style.margin = '8px 0';
  button.style.background = BUTTON_BG;
  button.style.color = TEXT_COLOR;
  button.style.border = `1px solid ${BORDER_COLOR}`;
  button.style.fontFamily = 'inherit';
  button.style.fontSize = '1rem';
  if (spec.disabled) {
    button.setAttribute('aria-disabled', 'true');
    button.style.cursor = 'not-allowed';
    button.style.opacity = '0.5';
  } else {
    button.style.cursor = 'pointer';
  }
  return button;
}

/**
 * Erzeugt das Parchment-Canvas-Element mit #d4c5a9-Fuellung (I5).
 * Positionierung (fixed, z-index, full-viewport) uebernimmt main.ts in G1-C.
 * @source specs/04-product/visual-direction.md §1 — Parchment #d4c5a9
 */
export function createParchmentCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.id = 'parchment-bg';
  const ctx = canvas.getContext('2d');
  if (ctx) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.fillStyle = PARCHMENT_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}
