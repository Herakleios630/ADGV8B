// @vitest-environment jsdom
// Unit-Tests für die App-Verdrahtung (G0-E): renderApp + dispatch + transiente Toasts.
// @source SPEC_BRIEF_G0.md §G0-E | INTERACTION_BRIEF_G0.md §UI-FLOW/§DOM-ATTRIBUTE/§TRANSIENT-EVENTS
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { CAPABILITY_MANIFEST } from '../state/game-state';
import { dispatch, getAppState } from '../main';

function mountApp(): void {
  document.body.replaceChildren();
  const app = document.createElement('div');
  app.id = 'app';
  document.body.appendChild(app);
}

beforeEach(() => {
  mountApp();
  // Startlogik simulieren (wie im Browser nach DOMContentLoaded).
  document.dispatchEvent(new Event('DOMContentLoaded'));
});

afterEach(() => {
  // Aktiven Toast-Timer entfernen (Stray-Timer vermeiden).
  dispatch({ type: 'DISMISS_TRANSIENT' });
});

describe('Initialer Render (G0-A01/G0-A02/G0-A06)', () => {
  it('rendert Container mit data-testid, read-only und foundation-Screen', () => {
    const container = document.querySelector('[data-testid="foundation-capability-status"]');
    expect(container).not.toBeNull();
    expect(container?.getAttribute('data-read-only')).toBe('true');
    expect(container?.getAttribute('data-screen')).toBe('foundation-capability-status');
  });

  it('rendert eine Zeile pro Capability aus CAPABILITY_MANIFEST (>= 12)', () => {
    const rows = document.querySelectorAll('[data-testid="capability-row"]');
    const expected = Object.keys(CAPABILITY_MANIFEST.capabilities).length;
    expect(expected).toBeGreaterThanOrEqual(12);
    expect(rows.length).toBe(expected);
  });

  it('alle Zeilen sind placeholder mit aria-disabled=true', () => {
    const rows = document.querySelectorAll('[data-testid="capability-row"]');
    rows.forEach((row) => {
      expect(row.getAttribute('data-capability-state')).toBe('placeholder');
      expect(row.getAttribute('aria-disabled')).toBe('true');
    });
  });

  it('mindestens eine td-Zelle zeigt den Text "Coming Soon"', () => {
    const cells = Array.from(document.querySelectorAll('td'));
    expect(cells.some((cell) => cell.textContent === 'Coming Soon')).toBe(true);
  });
});

describe('Dispatch + Transiente Events', () => {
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

  it('DISMISS_TRANSIENT entfernt den aktiven Toast aus dem DOM', () => {
    dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'battle.corps-activation' });
    expect(document.querySelector('[data-testid="transient-message"]')).not.toBeNull();
    dispatch({ type: 'DISMISS_TRANSIENT' });
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });

  it('VIEW_CAPABILITY_STATUS: neue State-Referenz + Screen aktualisiert', () => {
    const before = getAppState();
    dispatch({ type: 'VIEW_CAPABILITY_STATUS' });
    expect(getAppState()).not.toBe(before);
    const container = document.querySelector('[data-testid="foundation-capability-status"]');
    expect(container?.getAttribute('data-screen')).toBe('foundation-capability-status');
  });
});

describe('Code-Conventionen (I13)', () => {
  it('src/main.ts enthält kein innerHTML', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/main.ts'), 'utf8');
    expect(source.includes('innerHTML')).toBe(false);
  });

  it('alle interaktiven Elemente haben data-testid', () => {
    const container = document.querySelector('[data-testid="foundation-capability-status"]');
    expect(container).not.toBeNull();
    const rows = document.querySelectorAll('[data-testid="capability-row"]');
    expect(rows.length).toBeGreaterThan(0);
    dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'start' });
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.getAttribute('data-testid')).toBe('transient-message');
  });
});

describe('Keyboard-Parität (visual-artist-Review)', () => {
  it('jede Capability-Row ist fokussierbar (role=button, tabindex=0) und bleibt aria-disabled', () => {
    const rows = document.querySelectorAll('[data-testid="capability-row"]');
    expect(rows.length).toBeGreaterThanOrEqual(12);
    rows.forEach((row) => {
      expect(row.getAttribute('role')).toBe('button');
      expect(row.getAttribute('tabindex')).toBe('0');
      expect(row.getAttribute('data-capability-state')).toBe('placeholder');
      expect(row.getAttribute('aria-disabled')).toBe('true');
    });
  });

  it('Enter auf fokussierter Row: State-Identität + Toast "Coming Soon"', () => {
    const before = getAppState();
    const row = document.querySelector('[data-testid="capability-row"]') as HTMLElement;
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Coming Soon');
  });

  it('Space auf fokussierter Row: State-Identität + Toast "Coming Soon"', () => {
    const before = getAppState();
    const row = document.querySelector('[data-testid="capability-row"]') as HTMLElement;
    row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toBe('Coming Soon');
  });

  it('beliebige andere Taste auf Row löst keinen Toast aus', () => {
    const row = document.querySelector('[data-testid="capability-row"]') as HTMLElement;
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.querySelector('[data-testid="transient-message"]')).toBeNull();
  });
});
