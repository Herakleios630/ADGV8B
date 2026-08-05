// === POPUP-FOCUS-HELPER (G2-REWORK-C3-FOCUS + G2-REWORK-REVIEWER-B + G2-V5-B: Screen-agnostische Fokus-Rückkehr) ===
// Extraktion aus popup-manager.ts. Bildschirm-agnostisch via [data-screen].
// @source specs/04-product/accessibility.md §1.3 | INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE
// @game-designer-Blocker: setup-handoff → Screen-Wechsel → Fokus-Verlust

/**
 * Findet den besten Fokus-Zielknoten innerhalb eines [data-screen]-Containers.
 * Priorität (v5-Dreistufen, SPEC_BRIEF_G2.md §G2-V5-B [2.5]-Fokus-Gap):
 *   1. v5 Period-Dropdowns (`period-select-p1`/`p2`, sichtbar, nicht disabled)
 *      — Hauptfall nach Guidance-Popup-OK (INTERACTION_BRIEF §POPUP-UI-FLOW #2/#6)
 *   2. NEU v5 SubPeriod-Dropdowns (`subperiod-select-p1`/`p2`, sichtbar, nicht disabled)
 *      — Period gewählt, SubPeriod noch nicht — G2-V5-B-Fix
 *   3. v5 Roster-Dropdowns (`army-roster-select-p1`/`p2`, sichtbar, nicht disabled)
 *      — nach SubPeriod-Auswahl, vor Confirm
 *   4. v2 Legacy-Buttons (`btn-select-roster-*`) — Abwärtskompatibilität (setup-Screen)
 *   5. Container selbst (mit tabindex=-1) — generischer Fallback
 * `querySelector` wählt das ERSTE passende Element in Dokument-Reihenfolge —
 * P1-Spalte kommt vor P2-Spalte, daher wird `period-select-p1` zuerst gefunden.
 * Bildschirm-agnostisch — army-selection, setup, und zukünftige Screens.
 * @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #2/#6 | §THREE-LEVEL DOM-ATTRIBUTE | SPEC_BRIEF_G2.md §G2-V5-B
 */
export function resolveScreenFocusTarget(screen: Element | null): HTMLElement | null {
  if (!(screen instanceof HTMLElement)) return null;
  const visibleEnabled = ':not([disabled]):not([style*="display: none"])';
  // Fall 1: v5 Period-Dropdowns (P1 zuerst, dann P2) — nach Guidance-Popup-OK
  const periodSelect = screen.querySelector(
    `[data-testid="period-select-p1"]${visibleEnabled}, ` +
      `[data-testid="period-select-p2"]${visibleEnabled}`
  ) as HTMLElement | null;
  if (periodSelect) return periodSelect;
  // Fall 2: v5 SubPeriod-Dropdowns — Period gewählt, SubPeriod noch nicht (G2-V5-B-Fix)
  const subPeriodSelect = screen.querySelector(
    `[data-testid="subperiod-select-p1"]${visibleEnabled}, ` +
      `[data-testid="subperiod-select-p2"]${visibleEnabled}`
  ) as HTMLElement | null;
  if (subPeriodSelect) return subPeriodSelect;
  // Fall 3: v5 Roster-Dropdowns — nach SubPeriod-Auswahl, vor Confirm
  const rosterSelect = screen.querySelector(
    `[data-testid="army-roster-select-p1"]${visibleEnabled}, ` +
      `[data-testid="army-roster-select-p2"]${visibleEnabled}`
  ) as HTMLElement | null;
  if (rosterSelect) return rosterSelect;
  // Fall 4: v2 Legacy-Buttons (Abwärtskompatibilität — setup-Screen, andere Screens)
  const activeBtn = screen.querySelector(
    '[data-testid^="btn-select-roster-"]:not([style*="display: none"])'
  ) as HTMLElement | null;
  if (activeBtn) return activeBtn;
  // Fall 5: Screen-Container generisch fokussierbar machen
  if (!screen.hasAttribute('tabindex')) screen.setAttribute('tabindex', '-1');
  return screen;
}

/**
 * Stellt Fokus nach Popup-Schließung wieder her.
 * Sucht [data-screen]-Container (beliebiger Screen), entfernt inert,
 * fokussiert besten Zielknoten via resolveScreenFocusTarget.
 * Wird von popup-manager.closePopup() aufgerufen.
 */
export function restoreFocusAfterPopup(): void {
  const screen = document.querySelector('[data-screen]');
  screen?.removeAttribute('inert');
  const target = resolveScreenFocusTarget(screen);
  target?.focus();
}

/**
 * Fokussiert den aktuellen [data-screen]-Container (generischer Fallback).
 * Verwendung: NACH Screen-Transition (setup-handoff → setup), wenn der alte
 * Screen-Container bereits aus dem DOM entfernt wurde und closePopup() den
 * neuen Screen nicht kennen konnte.
 * @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #13 — Fokus nach Screen-Wechsel
 */
export function focusCurrentScreen(): void {
  const screen = document.querySelector('[data-screen]');
  if (screen instanceof HTMLElement) {
    if (!screen.hasAttribute('tabindex')) screen.setAttribute('tabindex', '-1');
    screen.focus();
  }
}
