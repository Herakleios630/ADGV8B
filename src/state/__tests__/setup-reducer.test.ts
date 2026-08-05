import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createInitialState, reduceAppState, selectCanStartSetup, selectCurrentScreen } from '../game-state';
import {
  createInitialSetupState,
  getPlayerIndex,
  isSetupAction,
  reduceSetupState,
  validateSetupArmies,
} from '../setup-reducer';
import type { SetupAction } from '../setup-reducer';
import type { AppState, PrebuiltCorps, PrebuiltRoster } from '../../domain/types';

// === Helpers ===
function mockRoster(id: string, overrides: { points?: number; corps?: readonly PrebuiltCorps[] } = {}): PrebuiltRoster {
  const corps: readonly PrebuiltCorps[] = overrides.corps ?? [
    { corpsId: 'left', name: 'Left', commander: { quality: 'ordinary', isCic: false, cost: 0 }, units: [] },
    { corpsId: 'centre', name: 'Centre', commander: { quality: 'competent', isCic: true, cost: 3 }, units: [] },
    { corpsId: 'right', name: 'Right', commander: { quality: 'ordinary', isCic: false, cost: 0 }, units: [] },
  ];
  return {
    rosterId: id, armyListId: id, armyName: 'Mock', dateRange: '-800..-700', region: 'Test',
    commandValue: 3, points: overrides.points ?? 200, format: 'standard-200', corps,
    camp: { type: 'standard', cost: 0 },
    pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: 'mock', sourceType: 'test' }],
  } as PrebuiltRoster;
}
const RA = 'roster.mock-a.200'; const RB = 'roster.mock-b.200';
const RS: readonly PrebuiltRoster[] = [mockRoster(RA), mockRoster(RB)];

function seedState(): AppState {
  const s0 = { ...createInitialState(), availableRosters: RS };
  return reduceAppState(s0, { type: 'NAVIGATE_TO', screen: 'army-selection' });
}
function bothReady(): AppState {
  let s = seedState();
  s = reduceAppState(s, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: RA });
  s = reduceAppState(s, { type: 'CONFIRM_ARMY', playerId: 'P1' });
  s = reduceAppState(s, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: RB });
  s = reduceAppState(s, { type: 'CONFIRM_ARMY', playerId: 'P2' });
  return s;
}

// ============================================================================

describe('START_SETUP initialisiert game', () => {
  it('bei beiden confirmed+valid → game nicht null, phase initiative', () => {
    const before = bothReady();
    expect(selectCanStartSetup(before)).toBe(true);
    expect(before.game).toBeNull();
    const after = reduceAppState(before, { type: 'START_SETUP' });
    expect(after.game).not.toBeNull();
    expect(after.game!.phase).toBe('initiative');
    expect(selectCurrentScreen(after)).toBe('setup');
    expect(after.lifecycle.phase).toBe('setup');
    expect(after.ui.readOnly).toBe(false);
  });

  it('bei invalid (nicht confirmed) → Identity, game bleibt null', () => {
    const s = seedState();
    const after = reduceAppState(s, { type: 'START_SETUP' });
    expect(after).toBe(s);
    expect(after.game).toBeNull();
  });
});

describe('createInitialSetupState', () => {
  it('erzeugt GameSetupState mit allen Feldern korrekt initialisiert', () => {
    const gs = createInitialSetupState(mockRoster(RA), mockRoster(RB));
    expect(gs.phase).toBe('initiative');
    expect(gs.initiative).toEqual({
      initiativeP1: 0, initiativeP2: 0, diceRollP1: null, diceRollP2: null,
      winner: null, chosenRole: null, locked: false,
    });
    expect(gs.roles).toEqual({});
    expect(gs.region).toBeNull();
    expect(gs.terrainPieces).toEqual([]);
    expect(gs.camps).toEqual({});
    expect(gs.battlePlans).toEqual({});
    expect(gs.ambushMarkers).toEqual([]);
    expect(gs.deployment).toEqual({ deployedCorps: [], boundingBox: null });
    expect(gs.dismounting).toEqual({});
    expect(gs.confirmed).toEqual({});
  });
});

describe('Immutability', () => {
  it('SETUP_NOOP → selbe Referenz (Identity)', () => {
    const state = createInitialSetupState(mockRoster(RA), mockRoster(RB));
    const next = reduceSetupState(state, { type: 'SETUP_NOOP' });
    expect(next).toBe(state);
  });
});

describe('Delegation an reduceSetupState', () => {
  it('isSetupAction erkennt SETUP_NOOP', () => {
    expect(isSetupAction({ type: 'SETUP_NOOP' })).toBe(true);
    expect(isSetupAction({ type: 'START_SETUP' })).toBe(false);
    expect(isSetupAction({ type: 'UNKNOWN' })).toBe(false);
  });

  it('reduceAppState delegiert SETUP_NOOP an reduceSetupState wenn game existiert', () => {
    const ready = bothReady();
    const withGame = reduceAppState(ready, { type: 'START_SETUP' });
    expect(withGame.game).not.toBeNull();
    // SETUP_NOOP via default-Delegation
    const after = reduceAppState(withGame, { type: 'SETUP_NOOP' } as unknown as Parameters<typeof reduceAppState>[1]);
    // game-Referenz sollte identisch sein (Identity in reduceSetupState)
    expect(after.game).toBe(withGame.game);
  });
});

describe('game-state.ts Zeilenlimit', () => {
  it('game-state.ts hat maximal 200 Zeilen', () => {
    const p = resolve(__dirname, '..', 'game-state.ts');
    const lines = readFileSync(p, 'utf-8').split('\n').length;
    expect(lines).toBeLessThanOrEqual(200);
  });
});

describe('setup-reducer.ts Exporte', () => {
  it('alle Exports sind importierbar', () => {
    expect(typeof createInitialSetupState).toBe('function');
    expect(typeof reduceSetupState).toBe('function');
    expect(typeof isSetupAction).toBe('function');
    expect(typeof validateSetupArmies).toBe('function');
    expect(typeof getPlayerIndex).toBe('function');
    // SetupAction-Type existiert (compile-time check via Type-Annotation)
    const _sa: SetupAction = { type: 'SETUP_NOOP' };
    expect(_sa.type).toBe('SETUP_NOOP');
  });
});
