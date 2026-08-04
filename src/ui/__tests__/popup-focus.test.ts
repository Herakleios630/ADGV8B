// @vitest-environment jsdom
// Tests für popup-focus.ts (G2-REWORK-C3-FOCUS + G2-REWORK-REVIEWER-B): Screen-agnostische Fokus-Helper.
// Fokus-Priorität v3: period-select-p1/p2 > army-roster-select-p1/p2 > btn-select-roster-* > Screen.
// @source specs/04-product/accessibility.md §1.3 | INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #2/#6
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveScreenFocusTarget, restoreFocusAfterPopup, focusCurrentScreen } from '../popup-focus';

function mountScreen(dataScreen = 'army-selection'): HTMLElement {
  document.body.innerHTML = `<div id="app"><div data-screen="${dataScreen}"></div></div>`;
  return document.querySelector('[data-screen]') as HTMLElement;
}

function mountScreenWithDropdowns(): HTMLElement {
  document.body.innerHTML = `
    <div id="app">
      <div data-screen="army-selection">
        <select data-testid="period-select-p1"><option>Periode wählen...</option></select>
        <select data-testid="army-roster-select-p1"><option>Roster wählen...</option></select>
        <select data-testid="period-select-p2" disabled><option>Periode wählen...</option></select>
        <select data-testid="army-roster-select-p2" disabled><option>Roster wählen...</option></select>
      </div>
    </div>`;
  return document.querySelector('[data-screen]') as HTMLElement;
}

function mountScreenWithLegacyButtons(): HTMLElement {
  document.body.innerHTML = `
    <div id="app">
      <div data-screen="army-selection">
        <button data-testid="btn-select-roster-roster.assyrian.200">Assyrian</button>
        <button data-testid="btn-select-roster-roster.bedouin.200" style="display: none">Bedouin</button>
        <button data-testid="btn-select-roster-roster.phoenician.200">Phoenician</button>
      </div>
    </div>`;
  return document.querySelector('[data-screen]') as HTMLElement;
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('G2-REWORK-C3-FOCUS: resolveScreenFocusTarget', () => {
  it('1: null → null', () => {
    expect(resolveScreenFocusTarget(null)).toBeNull();
  });

  it('2: Nicht-HTMLElement → null', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expect(resolveScreenFocusTarget(svg)).toBeNull();
  });

  it('3: Screen mit v3-Dropdowns → period-select-p1 (nicht disabled)', () => {
    const screen = mountScreenWithDropdowns();
    const target = resolveScreenFocusTarget(screen);
    expect(target?.getAttribute('data-testid')).toBe('period-select-p1');
  });

  it('4: period-select-p1 disabled + period-select-p2 enabled → period-select-p2', () => {
    const screen = mountScreenWithDropdowns();
    const p1 = screen.querySelector('[data-testid="period-select-p1"]') as HTMLElement;
    const p2 = screen.querySelector('[data-testid="period-select-p2"]') as HTMLElement;
    p1.setAttribute('disabled', '');
    p2.removeAttribute('disabled');
    const target = resolveScreenFocusTarget(screen);
    expect(target?.getAttribute('data-testid')).toBe('period-select-p2');
  });

  it('5: Beide Period-Selects disabled, Roster enabled → army-roster-select-p1', () => {
    const screen = mountScreenWithDropdowns();
    screen.querySelector('[data-testid="period-select-p1"]')?.setAttribute('disabled', '');
    screen.querySelector('[data-testid="period-select-p2"]')?.setAttribute('disabled', '');
    const target = resolveScreenFocusTarget(screen);
    expect(target?.getAttribute('data-testid')).toBe('army-roster-select-p1');
  });

  it('6: Screen ohne Dropdowns/Buttons → Screen selbst (tabindex=-1 gesetzt)', () => {
    const screen = mountScreen('army-selection');
    expect(screen.hasAttribute('tabindex')).toBe(false);
    const target = resolveScreenFocusTarget(screen);
    expect(target).toBe(screen);
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });

  it('7: tabindex=-1 NICHT überschreiben wenn bereits gesetzt', () => {
    const screen = mountScreen('army-selection');
    screen.setAttribute('tabindex', '0');
    const target = resolveScreenFocusTarget(screen);
    expect(target).toBe(screen); // Screen bleibt Ziel (tabindex unverändert)
    expect(screen.getAttribute('tabindex')).toBe('0'); // unverändert
  });

  it('8: Setup-Screen (keine Dropdowns/Buttons) → Screen selbst', () => {
    const screen = mountScreen('setup');
    const target = resolveScreenFocusTarget(screen);
    expect(target).toBe(screen);
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });

  it('9: v2-Legacy-Buttons (Abwärtskompatibilität) → erster sichtbarer Button', () => {
    const screen = mountScreenWithLegacyButtons();
    const target = resolveScreenFocusTarget(screen);
    expect(target?.getAttribute('data-testid')).toBe('btn-select-roster-roster.assyrian.200');
  });
});

describe('G2-REWORK-C3-FOCUS: restoreFocusAfterPopup', () => {
  it('10: Entfernt inert vom [data-screen]', () => {
    const screen = mountScreen('army-selection');
    screen.setAttribute('inert', '');
    restoreFocusAfterPopup();
    expect(screen.hasAttribute('inert')).toBe(false);
  });

  it('11: Fokussiert period-select-p1 wenn vorhanden', () => {
    const screen = mountScreenWithDropdowns();
    screen.setAttribute('inert', '');
    const p1 = screen.querySelector('[data-testid="period-select-p1"]') as HTMLElement;
    p1.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(p1.focus).toHaveBeenCalled();
    expect(screen.hasAttribute('inert')).toBe(false);
  });

  it('12: Fokussiert period-select-p2 wenn P1 disabled (P2 ist dran)', () => {
    const screen = mountScreenWithDropdowns();
    screen.querySelector('[data-testid="period-select-p1"]')?.setAttribute('disabled', '');
    const p2 = screen.querySelector('[data-testid="period-select-p2"]') as HTMLElement;
    p2.removeAttribute('disabled');
    p2.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(p2.focus).toHaveBeenCalled();
  });

  it('13: Fokussiert Screen wenn keine Dropdowns', () => {
    const screen = mountScreen('army-selection');
    screen.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(screen.focus).toHaveBeenCalled();
  });

  it('14: Kein Fehler wenn kein [data-screen] im DOM', () => {
    expect(() => restoreFocusAfterPopup()).not.toThrow();
  });

  it('15: Funktioniert mit setup-Screen (bildschirm-agnostisch)', () => {
    const screen = mountScreen('setup');
    screen.setAttribute('inert', '');
    screen.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(screen.hasAttribute('inert')).toBe(false);
    expect(screen.focus).toHaveBeenCalled();
  });
});

describe('G2-REWORK-C3-FOCUS: focusCurrentScreen', () => {
  it('16: Fokussiert [data-screen]-Element', () => {
    const screen = mountScreen('setup');
    screen.focus = vi.fn();
    focusCurrentScreen();
    expect(screen.focus).toHaveBeenCalled();
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });

  it('17: tabindex=-1 NICHT überschreiben wenn bereits vorhanden', () => {
    const screen = mountScreen('setup');
    screen.setAttribute('tabindex', '0');
    focusCurrentScreen();
    expect(screen.getAttribute('tabindex')).toBe('0');
  });

  it('18: Kein Fehler wenn kein [data-screen] im DOM', () => {
    expect(() => focusCurrentScreen()).not.toThrow();
  });
});
