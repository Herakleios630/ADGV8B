import { describe, expect, it } from 'vitest';

import {
  CAPABILITY_MANIFEST,
  createInitialState,
  reduceAppState,
  selectCapabilityState,
  selectCurrentScreen,
  selectIsReadOnly,
  selectTransientMessage,
} from '../game-state';
import type { Action, AppState } from '../../domain/types';

describe('createInitialState', () => {
  it('setzt currentScreen auf start (G1: START playable)', () => {
    expect(createInitialState().ui.currentScreen).toBe('start');
  });

  it('setzt readOnly auf false (START ist playable)', () => {
    expect(createInitialState().ui.readOnly).toBe(false);
  });

  it('setzt game auf null', () => {
    expect(createInitialState().game).toBeNull();
  });

  it('setzt lifecycle, manifest, players und transientMessage korrekt', () => {
    const state = createInitialState();
    expect(state.lifecycle).toEqual({
      phase: 'start',
      subPhase: 0,
      activePlayerId: null,
      turnNumber: 0,
    });
    expect(state.manifest).toBe(CAPABILITY_MANIFEST);
    expect(state.players).toEqual([
      { id: 'P1', name: 'Spieler 1', armyId: null },
      { id: 'P2', name: 'Spieler 2', armyId: null },
    ]);
    expect(state.ui.transientMessage).toBeNull();
  });
});

describe('reduceAppState', () => {
  it('VIEW_CAPABILITY_STATUS setzt Screen und readOnly, Rest unveraendert', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'VIEW_CAPABILITY_STATUS' });
    expect(nextState.ui.currentScreen).toBe('foundation-capability-status');
    expect(nextState.ui.readOnly).toBe(true);
    expect(nextState.lifecycle).toBe(initialState.lifecycle);
    expect(nextState.manifest).toBe(initialState.manifest);
    expect(nextState.players).toBe(initialState.players);
  });

  it('VIEW_CAPABILITY_STATUS setzt Screen zurueck, wenn ein anderer Screen aktiv war', () => {
    const stateWithOtherScreen: AppState = {
      ...createInitialState(),
      ui: { ...createInitialState().ui, currentScreen: 'battle' },
    };
    const nextState = reduceAppState(stateWithOtherScreen, { type: 'VIEW_CAPABILITY_STATUS' });
    expect(nextState.ui.currentScreen).toBe('foundation-capability-status');
  });

  it('ACTIVATE_CAPABILITY auf placeholder (battle.corps-activation) -> Identity', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, {
      type: 'ACTIVATE_CAPABILITY',
      capability: 'battle.corps-activation',
    });
    expect(nextState).toBe(initialState);
  });

  it('ACTIVATE_CAPABILITY mit unbekannter Capability -> Identity', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, {
      type: 'ACTIVATE_CAPABILITY',
      capability: 'unknown-capability',
    });
    expect(nextState).toBe(initialState);
  });

  it('NAVIGATE_TO("battle") -> Identity (Screen ist placeholder, G2-Handoff)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'battle' });
    expect(nextState).toBe(initialState);
  });

  it('NAVIGATE_TO("army-selection") -> neue State-Referenz, currentScreen army-selection, readOnly false (G2-C-A)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'army-selection' });
    // G2-C-A: KEIN Identity mehr — State mutiert
    expect(nextState).not.toBe(initialState);
    expect(nextState.ui.currentScreen).toBe('army-selection');
    expect(nextState.ui.readOnly).toBe(false);
  });

  it('NAVIGATE_TO("setup") -> Identity (G2-Handoff)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'setup' });
    expect(nextState).toBe(initialState);
  });

  it('NAVIGATE_TO("start") -> neue State-Referenz, currentScreen start, readOnly false', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'start' });
    expect(nextState).not.toBe(initialState);
    expect(nextState.ui.currentScreen).toBe('start');
    expect(nextState.ui.readOnly).toBe(false);
  });

  it('NAVIGATE_TO("foundation-capability-status") ist erlaubt (Legacy)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, {
      type: 'NAVIGATE_TO',
      screen: 'foundation-capability-status',
    });
    expect(nextState.ui.currentScreen).toBe('foundation-capability-status');
    expect(nextState.ui.readOnly).toBe(true);
  });

  it('DISMISS_TRANSIENT setzt transientMessage auf null', () => {
    const stateWithMessage: AppState = {
      ...createInitialState(),
      ui: { ...createInitialState().ui, transientMessage: 'Coming Soon' },
    };
    const nextState = reduceAppState(stateWithMessage, { type: 'DISMISS_TRANSIENT' });
    expect(selectTransientMessage(nextState)).toBeNull();
  });

  it('Unbekannte Action -> Identity', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'UNKNOWN' } as unknown as Action);
    expect(nextState).toBe(initialState);
  });
});

describe('selectCapabilityState', () => {
  it('liefert placeholder fuer battle.corps-activation', () => {
    expect(selectCapabilityState(createInitialState(), 'battle.corps-activation')).toBe('placeholder');
  });

  it('liefert playable fuer start', () => {
    expect(selectCapabilityState(createInitialState(), 'start')).toBe('playable');
  });

  it('faellt fuer unbekannte IDs auf placeholder zurueck', () => {
    expect(selectCapabilityState(createInitialState(), 'does-not-exist')).toBe('placeholder');
  });
});

describe('Weitere Selectors', () => {
  it('selectIsReadOnly(initialState) ist false (START playable)', () => {
    expect(selectIsReadOnly(createInitialState())).toBe(false);
  });

  it('selectIsReadOnly nach NAVIGATE_TO("start") ist false', () => {
    const nextState = reduceAppState(createInitialState(), { type: 'NAVIGATE_TO', screen: 'start' });
    expect(selectIsReadOnly(nextState)).toBe(false);
  });

  it('selectCurrentScreen(initialState) ist start', () => {
    expect(selectCurrentScreen(createInitialState())).toBe('start');
  });

  it('selectTransientMessage(initialState) ist null', () => {
    expect(selectTransientMessage(createInitialState())).toBeNull();
  });
});

describe('CAPABILITY_MANIFEST', () => {
  it('enthaelt exakt 13 Capabilities: start + army-selection playable, 11 placeholder', () => {
    const capabilities = CAPABILITY_MANIFEST.capabilities;
    expect(Object.keys(capabilities)).toHaveLength(13);
    expect(capabilities['start']).toBe('playable');
    expect(capabilities['army-selection']).toBe('playable');
    const placeholderEntries = Object.entries(capabilities).filter(
      ([id]) => id !== 'start' && id !== 'army-selection'
    );
    expect(placeholderEntries).toHaveLength(11);
    for (const [, state] of placeholderEntries) {
      expect(state).toBe('placeholder');
    }
  });

  it('rulesetReleaseId ist adg-v4-standard-200-r1', () => {
    expect(CAPABILITY_MANIFEST.rulesetReleaseId).toBe('adg-v4-standard-200-r1');
  });
});
