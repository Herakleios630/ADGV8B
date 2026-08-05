// === G2-V5-E1: Selector-Tests auf v5-Dreistufen (Named-Periods + SubPeriods) ===
// selectPeriods → Named-Period-Array mit Counts; selectSubPeriods → SubPeriod-Counts;
// selectRostersForSubPeriod → Period+SubPeriod-Filter; selectFilterPeriod/selectFilterSubPeriod → string|null.
// @source INTERACTION_BRIEF_G2.md §PERIOD- UND SUB-PERIOD-MODELL (v4) | §THREE-LEVEL HEADLESS-INTENTS (#1–#4)
import { describe, expect, it } from 'vitest';
import { createInitialState, reduceAppState } from '../../state/game-state';
import {
  selectFilterPeriod,
  selectFilterSubPeriod,
  selectPeriods,
  selectRostersForSubPeriod,
  selectSubPeriods,
} from '../../state/army-selection-state';
import type { AppState } from '../../domain/types';

function stateWithRosters(): AppState {
  return reduceAppState(createInitialState(), { type: 'LOAD_ROSTERS' });
}

describe('G2-V5-E1: selectPeriods (Named-Period-Array)', () => {
  it('liefert 7 Perioden mit Counts — Ancient Period 6, übrige 0', () => {
    const periods = selectPeriods(stateWithRosters());
    expect(periods).toHaveLength(7);
    expect(periods[0]).toEqual({ name: 'Ancient Period', count: 6 });
    expect(periods.slice(1).every(p => p.count === 0)).toBe(true);
    expect(periods.map(p => p.name)).toEqual(['Ancient Period', 'Classical', 'Roman', 'Dark Ages', 'Feudal', 'Late Middle', 'America']);
  });
});

describe('G2-V5-E1: selectSubPeriods (SubPeriod-Counts)', () => {
  it('Ancient Period → 5 SubPeriods mit Counts (1,0,1,3,1)', () => {
    const subs = selectSubPeriods(stateWithRosters(), 'Ancient Period');
    expect(subs).toEqual([
      { name: 'Sumer & Babylon', count: 1 },
      { name: 'Ancient Egypt', count: 0 },
      { name: 'Middle East', count: 1 },
      { name: 'Early Europe', count: 3 },
      { name: 'Early Asia', count: 1 },
    ]);
  });

  it('Classical → leeres Array (keine SubPeriods/Roster)', () => {
    expect(selectSubPeriods(stateWithRosters(), 'Classical')).toEqual([]);
  });
});

describe('G2-V5-E1: selectRostersForSubPeriod (Filter)', () => {
  it('Ancient Period / Early Europe → 3 Phoenician-Roster', () => {
    const rosters = selectRostersForSubPeriod(stateWithRosters(), 'Ancient Period', 'Early Europe');
    expect(rosters).toHaveLength(3);
    expect(rosters.every(r => r.rosterId.startsWith('roster.32-phoenicians-of-cyprus'))).toBe(true);
  });

  it('Ancient Period / Ancient Egypt → leeres Array (leere SubPeriod)', () => {
    expect(selectRostersForSubPeriod(stateWithRosters(), 'Ancient Period', 'Ancient Egypt')).toEqual([]);
  });

  it('Ancient Period / Sumer & Babylon → 1 Assyrian-Roster', () => {
    const rosters = selectRostersForSubPeriod(stateWithRosters(), 'Ancient Period', 'Sumer & Babylon');
    expect(rosters).toHaveLength(1);
    expect(rosters[0].rosterId).toBe('roster.09-assyrian-empire-sargonid.200');
  });
});

describe('G2-V5-E1: selectFilterPeriod / selectFilterSubPeriod', () => {
  it('P1/P2 liefern korrekte string|null-Werte', () => {
    const base = stateWithRosters();
    const withPeriod = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Ancient Period' });
    const withSub = reduceAppState(withPeriod, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' });
    expect(selectFilterPeriod(withSub, 'P1')).toBe('Ancient Period');
    expect(selectFilterSubPeriod(withSub, 'P1')).toBe('Early Europe');
    expect(selectFilterPeriod(withSub, 'P2')).toBeNull();
    expect(selectFilterSubPeriod(withSub, 'P2')).toBeNull();
  });
});
