// @vitest-environment jsdom
// Unit-Tests für die App-Verdrahtung (G1-C): START-SCREEN-Dispatching, Button-Handler,
// Transiente Toasts und Canvas-Injektion (I5). Foundation-Fallback bleibt (G0-Legacy).
// @source SPEC_BRIEF_G1.md §G1-C | INTERACTION_BRIEF_G1.md §START-SCREEN UI-FLOW/§TRANSIENT-EVENTS
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { dispatch, getAppState } from '../main';

function mountApp(): void {
  // #app neu erzeugen; das einmalig injizierte Parchment-Canvas bleibt erhalten (T8).
  document.getElementById('app')?.remove();
  const app = document.createElement('div');
  app.id = 'app';
  document.body.appendChild(app);
}

beforeEach(() => {
  mountApp();
  // Determinismus: State auf START-SCREEN zuruecksetzen (VIEW_CAPABILITY_STATUS-Test mutiert).
  dispatch({ type: 'NAVIGATE_TO', screen: 'start' });
  // Startlogik simulieren (wie im Browser nach DOMContentLoaded).
  document.dispatchEvent(new Event('DOMContentLoaded'));
});

afterEach(() => {
  // Aktiven Toast-Timer entfernen (Stray-Timer vermeiden).
  dispatch({ type: 'DISMISS_TRANSIENT' });
});

describe('START-SCREEN Initialer Render (G1-C)', () => {
  it('T1: App-Start rendert START-SCREEN mit data-screen=start, read-only=false', () => {
    const screen = document.querySelector('[data-testid="start-screen"]');
    expect(screen).not.toBeNull();
    expect(screen?.getAttribute('data-screen')).toBe('start');
    expect(screen?.getAttribute('data-read-only')).toBe('false');
  });

  it('T2: START-SCREEN zeigt Titel und Untertitel', () => {
    const h1 = document.querySelector('[data-testid="start-screen"] h1');
    const subtitle = document.querySelector('[data-testid="start-screen"] .subtitle');
    expect(h1?.textContent).toBe('ART DE LA GUERRE');
    expect(subtitle?.textContent).toBe('ONLINE V2');
  });

  it('T3: 6 Buttons — btn-new-game aktiv, 5 Platzhalter aria-disabled', () => {
    const buttons = document.querySelectorAll('[data-testid="start-screen"] button');
    expect(buttons.length).toBe(6);
    expect(document.querySelector('[data-testid="btn-new-game"]')?.hasAttribute('aria-disabled')).toBe(false);
    for (const id of ['btn-army-builder', 'btn-load', 'btn-replay', 'btn-ai-match', 'btn-options']) {
      expect(document.querySelector(`[data-testid="${id}"]`)?.getAttribute('aria-disabled')).toBe('true');
    }
  });
});

describe('Dispatch + Transiente Events (G1-C)', () => {
  it('T4: Klick btn-new-game → Screen wechselt zu army-selection, KEIN Toast (G2-E)', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-new-game"]')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    // G2-C-A: NAVIGATE_TO('army-selection') ist KEIN Identity mehr — State mutiert
    expect(getAppState()).not.toBe(before);
    expect(getAppState().ui.currentScreen).toBe('army-selection');
    // G2-E: 'army-selection' ist in handleTransient (main.ts Z.244) als erlaubter
    // Screen geführt → dispatch(NAVIGATE_TO 'army-selection') zeigt KEINEN Toast.
    // (G1 erwartete hier Toast "Capability noch nicht verfügbar"; G2-E stellt um auf kein Toast.)
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });

  it('T5: Klick btn-army-builder → Toast "Coming Soon", State-Identität', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-army-builder"]')!.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Coming Soon');
    expect(document.querySelector('[data-testid="start-screen"]')?.getAttribute('data-screen')).toBe('start');
  });

  it('ACTIVATE_CAPABILITY auf placeholder: State-Identität + Toast "Coming Soon"', () => {
    const before = getAppState();
    dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'battle.corps-activation' });
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Coming Soon');
  });

  it('NAVIGATE_TO("battle"): State-Identität + Toast "Capability noch nicht verfügbar"', () => {
    const before = getAppState();
    dispatch({ type: 'NAVIGATE_TO', screen: 'battle' });
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Capability noch nicht verfügbar');
  });

  it('NAVIGATE_TO("start"): valider Screen — KEIN Toast (Check #16)', () => {
    dispatch({ type: 'NAVIGATE_TO', screen: 'start' });
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });

  it('T7: DISMISS_TRANSIENT entfernt den aktiven Toast aus dem DOM', () => {
    dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'battle.corps-activation' });
    expect(document.querySelector('[data-testid="transient-message"]')).not.toBeNull();
    dispatch({ type: 'DISMISS_TRANSIENT' });
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });

  it('VIEW_CAPABILITY_STATUS: neue State-Referenz + Foundation-Fallback rendert', () => {
    const before = getAppState();
    dispatch({ type: 'VIEW_CAPABILITY_STATUS' });
    expect(getAppState()).not.toBe(before);
    const container = document.querySelector('[data-testid="foundation-capability-status"]');
    expect(container?.getAttribute('data-screen')).toBe('foundation-capability-status');
  });
});

describe('Keyboard-Parität (A06 — START-SCREEN Buttons)', () => {
  it('T6: Enter auf btn-new-game → Screen wechselt zu army-selection, KEIN Toast (G2-E)', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-new-game"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    // G2-C-A: State mutiert, KEIN Identity mehr
    expect(getAppState()).not.toBe(before);
    expect(getAppState().ui.currentScreen).toBe('army-selection');
    // G2-E: 'army-selection' erlaubter Screen → kein Toast
    // (Keyboard Enter verhält sich identisch zum Click — handleTransient-Allowlist Check)
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });

  it('Space auf btn-army-builder → Toast "Coming Soon", State-Identität', () => {
    const before = getAppState();
    document.querySelector('[data-testid="btn-army-builder"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Coming Soon');
  });

  it('beliebige andere Taste auf Button löst keinen Toast aus', () => {
    document.querySelector('[data-testid="btn-new-game"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });
});

describe('Code-Conventionen (I13)', () => {
  it('T9: src/main.ts enthält kein innerHTML', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/main.ts'), 'utf8');
    expect(source.includes('innerHTML')).toBe(false);
  });

  it('T10: data-testid auf allen interaktiven Elementen (I13)', () => {
    expect(document.querySelector('[data-testid="start-screen"]')).not.toBeNull();
    const ids = ['btn-new-game', 'btn-army-builder', 'btn-load', 'btn-replay', 'btn-ai-match', 'btn-options'];
    ids.forEach((id) => expect(document.querySelector(`[data-testid="${id}"]`)).not.toBeNull());
    dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-load' });
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.getAttribute('data-testid')).toBe('transient-message');
  });

  it('T8: Canvas #parchment-bg existiert (I5)', () => {
    const canvas = document.getElementById('parchment-bg');
    expect(canvas).not.toBeNull();
    expect(canvas?.tagName).toBe('CANVAS');
  });

  it('T11: #app liegt über dem Canvas — Stacking-Context (I4, Layering-Fix)', () => {
    // Canvas ist fixed z-index:0; #app braucht position:relative + z-index:1,
    // sonst überdeckt das Parchment das START-SCREEN-Panel.
    const app = document.getElementById('app');
    expect(app?.style.position).toBe('relative');
    expect(app?.style.zIndex).toBe('1');
  });
});
