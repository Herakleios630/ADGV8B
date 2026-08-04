import { describe, expect, it } from 'vitest';

import {
  createInitialState,
  reduceAppState,
  selectArmyValidation,
  selectCanStartSetup,
  selectCurrentScreen,
} from '../game-state';
import type { AppState, PrebuiltCorps, PrebuiltRoster } from '../../domain/types';

// === Test-Helfer: Minimal-Mock-Roster (nur Felder, die validateArmies prüft) ===
function makeMockRoster(
  rosterId: string,
  overrides: { points?: number; corps?: readonly PrebuiltCorps[] } = {},
): PrebuiltRoster {
  const corps: readonly PrebuiltCorps[] = overrides.corps ?? [
    { corpsId: 'left', name: 'Left', commander: { quality: 'ordinary', isCic: false, cost: 0 }, units: [] },
    { corpsId: 'centre', name: 'Centre', commander: { quality: 'competent', isCic: true, cost: 3 }, units: [] },
    { corpsId: 'right', name: 'Right', commander: { quality: 'ordinary', isCic: false, cost: 0 }, units: [] },
  ];
  return {
    rosterId,
    armyListId: rosterId,
    armyName: 'Mock Army',
    dateRange: '-800 to -700',
    region: 'Test',
    commandValue: 3,
    points: overrides.points ?? 200,
    format: 'standard-200',
    corps,
    camp: { type: 'standard', cost: 0 },
    pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: 'mock', sourceType: 'test' }],
  } as PrebuiltRoster;
}

const ROSTER_A = 'roster.mock-a.200';
const ROSTER_B = 'roster.mock-b.200';

const MOCK_ROSTERS: readonly PrebuiltRoster[] = [makeMockRoster(ROSTER_A), makeMockRoster(ROSTER_B)];

/** Army-Selection-Screen mit Mock-Rostern, ohne Auswahl (frischer Start via NAVIGATE_TO). */
function stateWithRosters(rosters: readonly PrebuiltRoster[] = MOCK_ROSTERS): AppState {
  return reduceAppState(
    { ...createInitialState(), availableRosters: rosters },
    { type: 'NAVIGATE_TO', screen: 'army-selection' },
  );
}

function selectP1(state: AppState): AppState {
  return reduceAppState(state, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_A });
}

function selectP2(state: AppState): AppState {
  return reduceAppState(state, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_B });
}

/** P1-Confirm-Helper — nötig, weil SELECT_ARMY/CONFIRM_ARMY für P2 den P1-Confirm voraussetzen (P2-Guard, game-state.ts Z.173/Z.194). */
function confirmP1(state: AppState): AppState {
  return reduceAppState(state, { type: 'CONFIRM_ARMY', playerId: 'P1' });
}

describe('validateArmies (SELECT_ARMY-Integration)', () => {
  it('beide gültige Auswahlen → status valid, diagnostics leer', () => {
    const state = selectP2(confirmP1(selectP1(stateWithRosters())));
    expect(state.ui.armyValidation.status).toBe('valid');
    expect(state.ui.armyValidation.diagnostics).toEqual([]);
  });

  it('SELECT_ARMY("P2") ohne P1-Confirm → Identity, armyValidation zeigt beide fehlen', () => {
    const state = selectP2(stateWithRosters());
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toEqual([
      'P1 hat keine gültige Armee gewählt',
      'P2 hat keine gültige Armee gewählt',
    ]);
  });

  it('nur P1 gewählt → invalid, P2-Diagnostik', () => {
    const state = selectP1(stateWithRosters());
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toContain('P2 hat keine gültige Armee gewählt');
  });

  it('ohne Auswahl → invalid, Diagnostik für beide Spieler', () => {
    const state = stateWithRosters();
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toEqual([
      'P1 hat keine gültige Armee gewählt',
      'P2 hat keine gültige Armee gewählt',
    ]);
  });

  it('gleiche rosterId für P1+P2 (Spiegelmatch) → valid (Hotseat)', () => {
    const withP1 = confirmP1(selectP1(stateWithRosters()));
    const state = reduceAppState(withP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_A });
    expect(state.ui.armyValidation.status).toBe('valid');
    expect(state.ui.selectedRosterP2).toBe(ROSTER_A);
  });

  it('Roster mit falscher Punktzahl → Punkte-Diagnostik', () => {
    const base = stateWithRosters([makeMockRoster(ROSTER_A, { points: 150 }), makeMockRoster(ROSTER_B)]);
    const state = selectP1(base);
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toContain('P1-Armee hat nicht 200 Punkte');
  });

  it('Roster mit nur 2 Corps → Corps-Diagnostik', () => {
    const validCorps = makeMockRoster(ROSTER_A).corps;
    const base = stateWithRosters([
      makeMockRoster(ROSTER_A, { corps: validCorps.slice(0, 2) }),
      makeMockRoster(ROSTER_B),
    ]);
    const state = selectP1(base);
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toContain('P1-Armee hat nicht 3 Corps');
  });

  it('Roster mit 2 CiC → CiC-Diagnostik', () => {
    const twoCic = makeMockRoster(ROSTER_A).corps.map((c, i) =>
      i === 2 ? { ...c, commander: { ...c.commander, isCic: true } } : c
    );
    const base = stateWithRosters([makeMockRoster(ROSTER_A, { corps: twoCic }), makeMockRoster(ROSTER_B)]);
    const state = selectP1(base);
    expect(state.ui.armyValidation.status).toBe('invalid');
    expect(state.ui.armyValidation.diagnostics).toContain('P1-Armee hat 2 CiC (erwartet: 1)');
  });
});

describe('START_SETUP', () => {
  it('bei valid + beide bestätigt → currentScreen setup, readOnly false, lifecycle.phase setup, neue Referenz', () => {
    const base = selectP2(confirmP1(selectP1(stateWithRosters())));
    const confirmedBoth = reduceAppState(
      reduceAppState(base, { type: 'CONFIRM_ARMY', playerId: 'P1' }),
      { type: 'CONFIRM_ARMY', playerId: 'P2' },
    );
    const nextState = reduceAppState(confirmedBoth, { type: 'START_SETUP' });
    expect(nextState).not.toBe(confirmedBoth);
    expect(selectCurrentScreen(nextState)).toBe('setup');
    expect(nextState.ui.readOnly).toBe(false);
    expect(nextState.lifecycle.phase).toBe('setup');
  });

  it('bei valid aber NICHT bestätigt → Identity (confirmed-Pflicht)', () => {
    const base = selectP2(selectP1(stateWithRosters()));
    expect(selectCanStartSetup(base)).toBe(false);
    const nextState = reduceAppState(base, { type: 'START_SETUP' });
    expect(nextState).toBe(base);
  });

  it('bei invalid (nur P1 gewählt) → Identity, selectCanStartSetup false', () => {
    const base = selectP1(stateWithRosters());
    const nextState = reduceAppState(base, { type: 'START_SETUP' });
    expect(nextState).toBe(base);
    expect(selectCanStartSetup(nextState)).toBe(false);
  });

  it('ohne Auswahl → Identity', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'START_SETUP' });
    expect(nextState).toBe(base);
  });
});

describe('selectCanStartSetup', () => {
  it('false bei none/P1-only/P2-only/P1-confirmed-ohne-P2/P2-unbestätigt, true bei beiden bestätigt+valid', () => {
    const none = stateWithRosters();
    expect(selectCanStartSetup(none)).toBe(false);

    const p1Only = selectP1(none);
    expect(selectCanStartSetup(p1Only)).toBe(false); // P1 gewählt, kein Confirm

    expect(selectCanStartSetup(selectP2(none))).toBe(false); // P2-SELECT ohne P1-Confirm → Identity (Guard)

    const p1Confirmed = confirmP1(p1Only);
    expect(selectCanStartSetup(p1Confirmed)).toBe(false); // P1 bestätigt, P2 nicht gewählt

    const p2Selected = selectP2(p1Confirmed);
    expect(selectCanStartSetup(p2Selected)).toBe(false); // P2 gewählt, aber P2 nicht bestätigt

    const confirmedBoth = reduceAppState(p2Selected, { type: 'CONFIRM_ARMY', playerId: 'P2' });
    expect(selectCanStartSetup(confirmedBoth)).toBe(true); // beide bestätigt + valide
  });
});

describe('selectArmyValidation', () => {
  it('ohne Auswahl → status invalid, diagnostics nicht leer', () => {
    const state = stateWithRosters();
    expect(selectArmyValidation(state).status).toBe('invalid');
    expect(selectArmyValidation(state).diagnostics.length).toBeGreaterThan(0);
  });

  it('beide valide → status valid, diagnostics leer', () => {
    const state = selectP2(confirmP1(selectP1(stateWithRosters())));
    expect(selectArmyValidation(state).status).toBe('valid');
    expect(selectArmyValidation(state).diagnostics).toEqual([]);
  });
});
