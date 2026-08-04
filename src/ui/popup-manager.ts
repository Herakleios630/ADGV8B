// === POPUP-DOM-MANAGER (G2-REWORK-B: Modal-System + Pure-Resolver) ===
// Blockierende Army-Selection-Guidance-Popups. Transienter UI-State (KEIN Canonical State,
// KEIN G3-State). Popup-Zustand wird NUR im Modul gehalten, analog zum Toast-System (main.ts).
// @source SPEC_BRIEF_G2.md §G2-REWORK-B | INTERACTION_BRIEF_G2.md §POPUP-SPEZIFIKATION
import type { AppState } from '../domain/types';
import { restoreFocusAfterPopup } from './popup-focus';
// G2-REWORK-R1: Acknowledged-Guards — bestätigte Guidance-Popups NICHT erneut öffnen. @source temp/subtask-G2-REWORK-R1 §popup-manager.ts
import { isAcknowledged } from './popup-acknowledge';

export type PopupType =
  | 'army-selection-p1'
  | 'army-selection-p2'
  | 'army-selection-summary'
  | 'army-validation-error'
  | 'setup-handoff';

export interface PopupConfig {
  type: PopupType;
  title: string;
  message: string;
  buttons: ('ok' | 'change' | 'confirm')[];
  summaryP1?: string;
  summaryP2?: string;
  diagnostics?: readonly string[];
}

// Transienter Modul-State (NICHT Canonical). @source SPEC_BRIEF_G2.md §Design-Entscheidungen
let currentPopup: { config: PopupConfig; element: HTMLElement; triggerElement: Element | null } | null = null;
let popupIdCounter = 0;

// Styling-Tokens @source specs/04-product/visual-direction.md §1 (Panel #1a1a2e, Text #e0d5c0, Border #c4b599)
// Z-Index-Layer-Konvention: Toast=1000 (src/main.ts Z.94) → Popup-Overlay=1099 → Popup-Wrapper/Panel=1100. Popup liegt IMMER ueber Toast.
const MODAL_WRAPPER_STYLE = 'position:fixed;inset:0;z-index:1100;display:flex;align-items:center;justify-content:center;'; // @source src/main.ts Z.94 Toast z-index:1000 → Popup muss darueber liegen
const OVERLAY_STYLE = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:1099;'; // @source src/main.ts Z.94 → Overlay eine Schicht unter Wrapper/Panel
const PANEL_STYLE =
  'position:relative;z-index:1100;max-width:520px;width:100%;background:#1a1a2e;border:1px solid #c4b599;' + // @source INTERACTION_BRIEF_G2.md §POPUP-GRUNDATTRIBUTE → Panel auf gleicher Ebene wie Wrapper
  'border-radius:6px;padding:24px;color:#e0d5c0;font-family:Georgia,"Times New Roman",serif;';
const BUTTON_ROW_STYLE = 'display:flex;gap:12px;margin-top:16px;justify-content:flex-end;';
const BUTTON_BASE_STYLE =
  'color:#e0d5c0;border:1px solid #c4b599;min-width:120px;padding:8px 20px;border-radius:4px;' +
  'font-family:Georgia,"Times New Roman",serif;cursor:pointer;';
// Button-Farben: OK neutral #2a2a4e, Ändern gelblich, Bestätigen grünlich. @source specs/04-product/visual-semantics.md §1
const BUTTON_BG: Record<'ok' | 'change' | 'confirm', string> = { ok: '#2a2a4e', change: '#4a4a2e', confirm: '#2a4a2e' };
const BUTTON_TESTID: Record<'ok' | 'change' | 'confirm', string> = {
  ok: 'btn-popup-ok', change: 'btn-popup-change', confirm: 'btn-popup-confirm',
};
const BUTTON_LABEL: Record<'ok' | 'change' | 'confirm', string> = { ok: 'OK', change: 'Ändern', confirm: 'Bestätigen' };

/** Reine Funktion: State → PopupConfig | null. Gibt NIE `setup-handoff` zurueck (transient via event-handler nach Summary-Confirm). @source SPEC_BRIEF_G2.md §resolvePopupState */
export function resolvePopupState(state: AppState): PopupConfig | null {
  if (state.ui.currentScreen !== 'army-selection') return null;

  const p1Selected = state.ui.selectedRosterP1 !== null;
  const p2Selected = state.ui.selectedRosterP2 !== null;
  const { confirmedP1, confirmedP2, armyValidation } = state.ui;

  // Zustand 1: Army-Selection frisch geoeffnet → P1-Guidance (nur wenn NICHT acknowledged)
  if (!p1Selected && !confirmedP1 && !isAcknowledged('army-selection-p1')) {
    return { type: 'army-selection-p1', title: 'Armee-Auswahl', message: 'Spieler 1, bitte Armee wählen.', buttons: ['ok'] };
  }

  // Zustand 2: P1 confirmed, P2 noch nicht gewaehlt → P2-Guidance (nur wenn NICHT acknowledged)
  if (confirmedP1 && !confirmedP2 && !p2Selected && !isAcknowledged('army-selection-p2')) {
    return { type: 'army-selection-p2', title: 'Armee-Auswahl', message: 'Spieler 2, bitte Armee wählen.', buttons: ['ok'] };
  }

  // Zustand 3+4: Beide confirmed → Summary (valid) oder Invalid
  if (confirmedP1 && confirmedP2) {
    if (armyValidation.status === 'valid') {
      const p1 = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP1);
      const p2 = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP2);
      // REWORK-C3: Punkte/Corps DYNAMISCH aus echten Roster-Daten (nicht hartcodiert 200/3). @source INTERACTION_BRIEF_G2.md §POPUP-ZUSTAENDE #3 | @game-designer-Blocker #2
      const summarize = (r: { armyName: string; points: number; corps: readonly unknown[] } | undefined) =>
        `${r?.armyName ?? '?'} — ${r?.points ?? 0} Punkte, ${r?.corps.length ?? 0} Corps`;
      const summaryP1 = summarize(p1);
      const summaryP2 = summarize(p2);
      return {
        type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
        message: `${summaryP1} | ${summaryP2}`, // A11y: popup-message = aria-describedby-Kanal, nicht leer. @source INTERACTION_BRIEF_G2.md §POPUP-ZUSTAENDE #3
        buttons: ['change', 'confirm'],
        summaryP1, summaryP2,
      };
    }
    return {
      type: 'army-validation-error', title: 'Ungültige Armee-Auswahl',
      message: armyValidation.diagnostics.join('; ') || 'Unbekannter Validierungsfehler.',
      buttons: ['ok'], diagnostics: armyValidation.diagnostics,
    };
  }

  return null; // Uebergangszustaende. `setup-handoff` wird NIE hier resolved (Option B: event-handler oeffnet es transient nach Summary-Confirm).
}

/** Rendert blockierendes Modal ins DOM (#app oder body), setzt inert auf Screen-Container. @source INTERACTION_BRIEF_G2.md §POPUP-GRUNDATTRIBUTE */
export function showPopup(config: PopupConfig): void {
  if (currentPopup) closePopup(); // Kein Stapeln offener Modals
  const triggerElement = document.activeElement;
  const id = ++popupIdCounter;

  const wrapper = document.createElement('div');
  wrapper.setAttribute('data-testid', 'modal-army-guidance');
  wrapper.setAttribute('role', 'dialog');
  wrapper.setAttribute('aria-modal', 'true');
  wrapper.setAttribute('data-popup-type', config.type);
  wrapper.setAttribute('aria-labelledby', `popup-title-${id}`);
  wrapper.setAttribute('aria-describedby', `popup-message-${id}`);
  wrapper.setAttribute('style', MODAL_WRAPPER_STYLE);

  const overlay = document.createElement('div');
  overlay.setAttribute('style', OVERLAY_STYLE);
  wrapper.appendChild(overlay);

  const panel = document.createElement('div');
  panel.setAttribute('style', PANEL_STYLE);
  wrapper.appendChild(panel);

  const title = document.createElement('h2');
  title.id = `popup-title-${id}`;
  title.textContent = config.title;
  panel.appendChild(title);

  const message = document.createElement('p');
  message.id = `popup-message-${id}`;
  message.textContent = config.message;
  panel.appendChild(message);

  // Summary-Modus: summaryP1/summaryP2 ersetzen message (echte Roster-Namen, 200 Punkte, 3 Corps)
  if (config.summaryP1 !== undefined || config.summaryP2 !== undefined) {
    const summaryP1 = document.createElement('div');
    summaryP1.setAttribute('data-testid', 'army-summary-p1');
    summaryP1.textContent = config.summaryP1 ?? '';
    panel.appendChild(summaryP1);
    const summaryP2 = document.createElement('div');
    summaryP2.setAttribute('data-testid', 'army-summary-p2');
    summaryP2.textContent = config.summaryP2 ?? '';
    panel.appendChild(summaryP2);
  }

  const buttonRow = document.createElement('div');
  buttonRow.setAttribute('style', BUTTON_ROW_STYLE);
  panel.appendChild(buttonRow);

  const buttons: HTMLElement[] = [];
  for (const kind of ['ok', 'change', 'confirm'] as const) {
    if (!config.buttons.includes(kind)) continue;
    const btn = document.createElement('button');
    btn.setAttribute('data-testid', BUTTON_TESTID[kind]);
    btn.textContent = BUTTON_LABEL[kind];
    btn.setAttribute('style', `background:${BUTTON_BG[kind]};${BUTTON_BASE_STYLE}`);
    buttonRow.appendChild(btn);
    buttons.push(btn);
  }

  const host = document.getElementById('app') ?? document.body;
  host.appendChild(wrapper);

  // inert: Screen-Container deaktivieren, solange Popup blockiert (bildschirm-agnostisch via [data-screen])
  document.querySelector('[data-screen]')?.setAttribute('inert', '');

  // Fokus-Rückkehr + Focus-Trapping + Escape (@source specs/04-product/accessibility.md §1.3, §1.6)
  buttons[0]?.focus();
  wrapper.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); closePopup(); return; }
    if (event.key !== 'Tab' || buttons.length === 0) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first) { event.preventDefault(); last.focus(); }
    } else if (document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  currentPopup = { config, element: wrapper, triggerElement };
}

/** Entfernt Modal aus DOM, delegiert Fokus-Rueckkehr an popup-focus.ts (bildschirm-agnostisch). @source SPEC_BRIEF_G2.md §Fokus + Keyboard */
export function closePopup(): void {
  if (!currentPopup) return;
  currentPopup.element.remove();
  // REWORK-C3-FOCUS: Fokus-Rückkehr an popup-focus.ts delegiert.
  // Bildschirm-agnostisch ([data-screen] statt hardcodiertem army-selection).
  // @source specs/04-product/accessibility.md §1.3 | @game-designer-Blocker (setup-handoff)
  restoreFocusAfterPopup();
  currentPopup = null;
}

/** Prüft ob aktuell ein Popup offen ist. */
export function isPopupOpen(): boolean {
  return currentPopup !== null;
}

/** Aktueller Popup-Typ (für Dedup in G2-REWORK-C). */
export function getCurrentPopupType(): PopupType | null {
  return currentPopup?.config.type ?? null;
}

// Test-Export für Playwright (G2-REWORK-D, T24). @source temp/subtask-G2-REWORK-D §POPUP-MANAGER-API-DOKUMENTATION
if (typeof window !== 'undefined') {
  (window as unknown as { __popupManager__: { showPopup: typeof showPopup } }).__popupManager__ = { showPopup };
}
