// === G2-V5-E1: Period-/SubPeriod-Change-Reset-Tests (v5 Named-Periods) ===
// Period-Wechsel → SubPeriod+Roster+confirmed-Reset + Reset-Meldung;
// SubPeriod-Wechsel → Roster+confirmed-Reset + Reset-Meldung; P2-Blockade.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL HEADLESS-INTENTS (#2–#4) | §ZUSTÄNDE (Period-Change)
import { describe, expect, it } from 'vitest';
import { createInitialState, reduceAppState } from '../../state/game-state';
import type { AppState } from '../../domain/types';

const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';

function stateWithRosters(): AppState {
  return reduceAppState(createInitialState(), { type: 'LOAD_ROSTERS' });
}

describe('G2-V5-E1: Period-/SubPeriod-Change-Reset', () => {
  it('Period-Wechsel (Ancient→Classical) → SubPeriod+Roster+confirmed-Reset + Reset-Meldung', () => {
    const base = stateWithRosters();
    const withRoster = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN });
    const next = reduceAppState(withRoster, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Classical' });
    expect(next.ui.filterPeriodP1).toBe('Classical');
    expect(next.ui.filterSubPeriodP1).toBeNull();
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
  });

  it('SubPeriod-Wechsel mit vorherigem Roster → Roster+confirmed-Reset + Sub-Meldung', () => {
    const base = stateWithRosters();
    const withRoster = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN });
    const next = reduceAppState(withRoster, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' });
    expect(next.ui.filterSubPeriodP1).toBe('Early Europe');
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Sub-Periode geändert.');
  });

  it('SubPeriod-Wechsel ohne vorheriges Roster → transientMessage bleibt unberührt', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Middle East' });
    expect(next.ui.filterSubPeriodP1).toBe('Middle East');
    expect(next.ui.transientMessage).toBeNull();
  });

  it('SELECT_PERIOD nach SELECT_SUBPERIOD setzt filterSubPeriod auf null', () => {
    const base = stateWithRosters();
    const withSub = reduceAppState(base, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' });
    const next = reduceAppState(withSub, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Roman' });
    expect(next.ui.filterPeriodP1).toBe('Roman');
    expect(next.ui.filterSubPeriodP1).toBeNull();
  });

  it('P2-Blockade: SELECT_SUBPERIOD für P2 vor P1-Confirm → keine State-Änderung', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_SUBPERIOD', playerId: 'P2', subPeriod: 'Early Europe' });
    expect(next).toBe(base);
    expect(next.ui.filterSubPeriodP2).toBeNull();
  });
});
