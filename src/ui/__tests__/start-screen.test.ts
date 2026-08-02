// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createInitialState } from '../../state/game-state';
import type { AppState } from '../../domain/types';
import { createParchmentCanvas, renderStartScreen } from '../start-screen';

// Die 5 Platzhalter-Buttons (deaktiviert). @source screen-flows.md §2
const DISABLED_BUTTON_TEST_IDS = [
  'btn-army-builder',
  'btn-load',
  'btn-replay',
  'btn-ai-match',
  'btn-options',
] as const;

function renderStartScreenDom(): HTMLElement {
  const container = document.createElement('div');
  const state: AppState = createInitialState();
  renderStartScreen(container, state);
  return container;
}

describe('renderStartScreen', () => {
  it('erzeugt den START-SCREEN-Container', () => {
    const container = renderStartScreenDom();
    expect(container.querySelector('[data-testid="start-screen"]')).not.toBeNull();
  });

  it('setzt data-screen auf "start"', () => {
    const container = renderStartScreenDom();
    const screen = container.querySelector('[data-testid="start-screen"]');
    expect(screen?.getAttribute('data-screen')).toBe('start');
  });

  it('setzt data-read-only auf "false"', () => {
    const container = renderStartScreenDom();
    const screen = container.querySelector('[data-testid="start-screen"]');
    expect(screen?.getAttribute('data-read-only')).toBe('false');
  });

  it('zeigt den Titel "ART DE LA GUERRE"', () => {
    const container = renderStartScreenDom();
    const h1 = container.querySelector('[data-testid="start-screen"] h1');
    expect(h1?.textContent).toBe('ART DE LA GUERRE');
  });

  it('zeigt den Untertitel "ONLINE V2"', () => {
    const container = renderStartScreenDom();
    const subtitle = container.querySelector('[data-testid="start-screen"] .subtitle');
    expect(subtitle?.textContent).toBe('ONLINE V2');
  });

  it('btn-new-game existiert und hat KEIN aria-disabled', () => {
    const container = renderStartScreenDom();
    const button = container.querySelector('[data-testid="btn-new-game"]');
    expect(button).not.toBeNull();
    expect(button?.hasAttribute('aria-disabled')).toBe(false);
  });

  it('btn-army-builder hat aria-disabled="true"', () => {
    const container = renderStartScreenDom();
    const button = container.querySelector('[data-testid="btn-army-builder"]');
    expect(button?.getAttribute('aria-disabled')).toBe('true');
  });

  it('alle 5 Platzhalter-Buttons haben aria-disabled="true"', () => {
    const container = renderStartScreenDom();
    for (const testId of DISABLED_BUTTON_TEST_IDS) {
      const button = container.querySelector(`[data-testid="${testId}"]`);
      expect(button?.getAttribute('aria-disabled')).toBe('true');
    }
  });

  it('erzeugt exakt 6 button-Elemente', () => {
    const container = renderStartScreenDom();
    expect(container.querySelectorAll('button').length).toBe(6);
  });

  it('deaktivierte Buttons haben cursor=not-allowed und opacity=0.5', () => {
    const container = renderStartScreenDom();
    for (const testId of DISABLED_BUTTON_TEST_IDS) {
      const button = container.querySelector(`[data-testid="${testId}"]`) as HTMLButtonElement | null;
      expect(button?.style.cursor).toBe('not-allowed');
      expect(button?.style.opacity).toBe('0.5');
    }
  });

  it('btn-new-game hat cursor=pointer und kein opacity-Override', () => {
    const container = renderStartScreenDom();
    const button = container.querySelector('[data-testid="btn-new-game"]') as HTMLButtonElement | null;
    expect(button?.style.cursor).toBe('pointer');
    expect(button?.style.opacity).toBe('');
  });

  it('leert den Container vor jedem Render (Replace-Children)', () => {
    const container = document.createElement('div');
    const state = createInitialState();
    const stale = document.createElement('span');
    stale.textContent = 'stale';
    container.appendChild(stale);
    renderStartScreen(container, state);
    renderStartScreen(container, state);
    expect(container.querySelectorAll('[data-testid="start-screen"]').length).toBe(1);
    expect(container.querySelector('span')).toBeNull();
  });
});

describe('createParchmentCanvas', () => {
  let fakeContext: {
    fillStyle: string;
    fillRect: (x: number, y: number, w: number, h: number) => void;
  };

  beforeEach(() => {
    // jsdom implementiert getContext('2d') nicht (kein canvas-Paket) →
    // Fake-Context, damit die #d4c5a9-Fuellung geprueft werden kann.
    fakeContext = { fillStyle: '', fillRect: () => undefined };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeContext as unknown as RenderingContext,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('gibt ein HTMLCanvasElement mit id "parchment-bg" zurueck', () => {
    const canvas = createParchmentCanvas();
    expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(canvas.id).toBe('parchment-bg');
  });

  it('setzt width und height groesser als 0', () => {
    const canvas = createParchmentCanvas();
    expect(canvas.width).toBeGreaterThan(0);
    expect(canvas.height).toBeGreaterThan(0);
  });

  it('fuellt den Canvas mit der Parchment-Farbe #d4c5a9 (I5)', () => {
    createParchmentCanvas();
    expect(fakeContext.fillStyle).toBe('#d4c5a9');
  });
});

describe('start-screen.ts Quellcode', () => {
  it('verwendet kein innerHTML und kein insertAdjacentHTML', () => {
    const source = readFileSync(resolve(process.cwd(), 'src', 'ui', 'start-screen.ts'), 'utf-8');
    expect(source).not.toContain('innerHTML');
    expect(source).not.toContain('insertAdjacentHTML');
  });
});
