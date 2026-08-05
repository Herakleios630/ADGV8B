// @vitest-environment jsdom
// Unit-Tests für popup-manager.ts (G2-REWORK-B): DOM-Rendering, Pure-Resolver, transienter Popup-State.
// @source SPEC_BRIEF_G2.md §G2-REWORK-B | INTERACTION_BRIEF_G2.md §POPUP-SPEZIFIKATION
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppState, PrebuiltRoster } from '../../domain/types';
import { createInitialState } from '../../state/game-state';
import { closePopup, getCurrentPopupType, isPopupOpen, resolvePopupState, showPopup } from '../popup-manager';
import type { PopupConfig } from '../popup-manager';
import * as popupManagerModule from '../popup-manager';
// G2-REWORK-D: Entkopplungs-Tests — renderArmySelection darf KEINE Popups erzeugen (Trigger ausschliesslich in main.ts)
// G2-V3-E: renderArmySelection = renderOnePageLayout (One-Page-Layout) — weiterhin popup-frei (kein resolvePopupState-Aufruf).
import { renderArmySelection } from '../army-selection';

const ROSTER_1 = 'roster.assyrian.200';
const ROSTER_2 = 'roster.bedouin.200';

function roster(id: string, armyName: string): PrebuiltRoster {
  return {
    rosterId: `roster.${id}.200`, armyListId: id, armyName, dateRange: '', region: '',
    commandValue: 3, points: 200, format: 'standard-200', corps: [],
    camp: { type: 'standard', cost: 0 },
    pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 }, sources: [],
  };
}

function stateWith(overrides: Partial<AppState['ui']> = {}): AppState {
  const base = createInitialState();
  return {
    ...base,
    availableRosters: [roster('assyrian', 'Assyrian Army'), roster('bedouin', 'Bedouin Army')],
    ui: { ...base.ui, currentScreen: 'army-selection', ...overrides },
  };
}

function mountScreen(): void {
  document.body.innerHTML = '<div id="app"><div data-screen="army-selection"></div></div>';
}

const P1_POPUP: PopupConfig = {
  type: 'army-selection-p1', title: 'Armee-Auswahl', message: 'Spieler 1, bitte Armee wählen.', buttons: ['ok'],
};

beforeEach(() => {
  document.body.innerHTML = '';
  closePopup();
});

describe('G2-REWORK-B: Popup-DOM-Manager', () => {
  it('1: showPopup erzeugt Modal mit data-testid, role=dialog, aria-modal=true', () => {
    mountScreen();
    showPopup(P1_POPUP);
    const modal = document.querySelector('[data-testid="modal-army-guidance"]');
    expect(modal).not.toBeNull();
    expect(modal?.getAttribute('role')).toBe('dialog');
    expect(modal?.getAttribute('aria-modal')).toBe('true');
  });

  it('2: Modal hat data-popup-type korrekt gesetzt', () => {
    mountScreen();
    showPopup(P1_POPUP);
    expect(document.querySelector('[data-testid="modal-army-guidance"]')?.getAttribute('data-popup-type')).toBe('army-selection-p1');
  });

  it('3: popup-title und popup-message mit korrektem Text', () => {
    mountScreen();
    showPopup(P1_POPUP);
    expect(document.querySelector('[id^="popup-title-"]')?.textContent).toBe('Armee-Auswahl');
    expect(document.querySelector('[id^="popup-message-"]')?.textContent).toBe('Spieler 1, bitte Armee wählen.');
  });

  it('4: closePopup entfernt Modal aus DOM; isPopupOpen() false', () => {
    mountScreen();
    showPopup(P1_POPUP);
    closePopup();
    expect(document.querySelector('[data-testid="modal-army-guidance"]')).toBeNull();
    expect(isPopupOpen()).toBe(false);
  });

  it('5: isPopupOpen() true nach showPopup, false nach closePopup', () => {
    mountScreen();
    expect(isPopupOpen()).toBe(false);
    showPopup(P1_POPUP);
    expect(isPopupOpen()).toBe(true);
    closePopup();
    expect(isPopupOpen()).toBe(false);
  });

  it('6: resolvePopupState — Army-Selection ohne P1 → army-selection-p1', () => {
    const config = resolvePopupState(stateWith());
    expect(config?.type).toBe('army-selection-p1');
    expect(config?.message).toBe('Spieler 1, bitte Armee wählen.');
  });

  it('7: resolvePopupState — P1 confirmed, P2 nicht → army-selection-p2', () => {
    const config = resolvePopupState(stateWith({ selectedRosterP1: ROSTER_1, confirmedP1: true }));
    expect(config?.type).toBe('army-selection-p2');
    expect(config?.message).toBe('Spieler 2, bitte Armee wählen.');
  });

  it('8: resolvePopupState — beide confirmed + valid → summary mit dynamischen Punkten/Corps (REWORK-C3)', () => {
    const config = resolvePopupState(stateWith({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true,
      armyValidation: { status: 'valid', diagnostics: [] },
    }));
    expect(config?.type).toBe('army-selection-summary');
    // REWORK-C3: Punkte und Corps aus echten Roster-Daten (mock: points=200, corps=[])
    expect(config?.message).not.toBe('');
    expect(config?.message).toContain('Assyrian Army — 200 Punkte, 0 Corps');
    expect(config?.message).toContain('Bedouin Army — 200 Punkte, 0 Corps');
    expect(config?.message).toContain(' | ');
    expect(config?.summaryP1).toBe('Assyrian Army — 200 Punkte, 0 Corps');
    expect(config?.summaryP2).toBe('Bedouin Army — 200 Punkte, 0 Corps');
  });

  it('9: resolvePopupState — beide confirmed + invalid → validation-error mit Diagnostics', () => {
    const config = resolvePopupState(stateWith({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true,
      armyValidation: { status: 'invalid', diagnostics: ['P1: zu wenig Corps'] },
    }));
    expect(config?.type).toBe('army-validation-error');
    expect(config?.diagnostics?.join('; ')).toContain('P1: zu wenig Corps');
  });

  it('10: resolvePopupState — currentScreen=start → null', () => {
    const state = stateWith();
    expect(resolvePopupState({ ...state, ui: { ...state.ui, currentScreen: 'start' } })).toBeNull();
  });

  it('11: Summary-Popup rendert army-summary-p1/p2 + nicht-leere popup-message (A11y, REWORK-C3)', () => {
    mountScreen();
    // REWORK-C3: Dynamische Werte aus echten Roster-Daten. Mock-Parameter für diesen Test
    // sind explizit gesetzt (nicht aus resolvePopupState), daher Werte hier unverändert test-bar.
    showPopup({
      type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
      message: 'Assyrian Army — 200 Punkte, 0 Corps | Bedouin Army — 200 Punkte, 0 Corps',
      buttons: ['change', 'confirm'],
      summaryP1: 'Assyrian Army — 200 Punkte, 0 Corps', summaryP2: 'Bedouin Army — 200 Punkte, 0 Corps',
    });
    expect(document.querySelector('[data-testid="army-summary-p1"]')?.textContent).toBe('Assyrian Army — 200 Punkte, 0 Corps');
    expect(document.querySelector('[data-testid="army-summary-p2"]')?.textContent).toBe('Bedouin Army — 200 Punkte, 0 Corps');
    const msg = document.querySelector('[id^="popup-message-"]')?.textContent ?? '';
    expect(msg).toContain('Assyrian Army');
    expect(msg).toContain('Bedouin Army');
    expect(msg).toContain('200 Punkte');
    expect(msg).toContain('0 Corps');
  });

  it('12: getCurrentPopupType() korrekt nach show/close', () => {
    mountScreen();
    expect(getCurrentPopupType()).toBeNull();
    showPopup(P1_POPUP);
    expect(getCurrentPopupType()).toBe('army-selection-p1');
    closePopup();
    expect(getCurrentPopupType()).toBeNull();
  });

  it('13: inert auf Screen-Container nach showPopup, entfernt nach closePopup', () => {
    // G2-REWORK-C3-FOCUS: closePopup delegiert an restoreFocusAfterPopup (screen-agnostisch).
    // querySelector("[data-screen]") matched weiterhin [data-screen="army-selection"] — Assert unverändert.
    mountScreen();
    const screen = document.querySelector('[data-screen="army-selection"]');
    expect(screen).not.toBeNull();
    expect(screen?.hasAttribute('inert')).toBe(false);
    showPopup(P1_POPUP);
    expect(screen?.hasAttribute('inert')).toBe(true);
    closePopup();
    expect(screen?.hasAttribute('inert')).toBe(false);
  });

  it('14: Z-Index-Layer — Wrapper/Panel 1100, Overlay 1099 (Popup ueber Toast 1000)', () => {
    mountScreen();
    showPopup(P1_POPUP);
    const wrapper = document.querySelector('[data-testid="modal-army-guidance"]') as HTMLElement | null;
    expect(wrapper).not.toBeNull();
    expect(wrapper?.style.zIndex).toBe('1100');
    const overlay = wrapper?.children[0] as HTMLElement | undefined;
    const panel = wrapper?.children[1] as HTMLElement | undefined;
    expect(overlay?.style.zIndex).toBe('1099');
    expect(panel?.style.zIndex).toBe('1100');
  });

  // G2-REWORK-D: Entkopplungs-Tests — resolvePopupState greift NICHT in renderArmySelection ein.
  // Popup-Trigger sind ausschliesslich in main.ts (SPEC_BRIEF_G2.md §G2-REWORK-D | GATE_PLAN_G2.md §G2-REWORK-D).
  // G2-V3-E: Spy auf Modul ../popup-manager — One-Page-Renderer ruft resolvePopupState NICHT auf.
  it('15: Entkopplung — renderArmySelection ruft resolvePopupState NICHT auf und erzeugt kein Popup', () => {
    const state = stateWith();
    const container = document.createElement('div');
    const spy = vi.spyOn(popupManagerModule, 'resolvePopupState');
    renderArmySelection(container, state);
    expect(container.querySelector('[data-testid="modal-army-guidance"]')).toBeNull();
    expect(document.querySelector('[data-testid="modal-army-guidance"]')).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('16: Entkopplung — renderArmySelection-Output enthaelt KEIN data-testid="modal-army-guidance"', () => {
    const container = document.createElement('div');
    renderArmySelection(container, stateWith());
    expect(container.querySelector('[data-testid="modal-army-guidance"]')).toBeNull();
  });
});
