import { describe, expect, it } from 'vitest';

import { createInitialState } from '../../state/game-state';
import {
  PERIODS,
  SUB_PERIODS,
  ROSTER_PERIOD_MAP,
} from '../../constants/period-model';
import type { Action, AppState } from '../types';

// === G2-V5-A2: SELECT_SUBPERIOD Action ===
describe('Action — SELECT_SUBPERIOD (G2-V5-A2)', () => {
  it('erlaubt SELECT_SUBPERIOD mit subPeriod: string', () => {
    const action: Action = { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' };
    expect(action.type).toBe('SELECT_SUBPERIOD');
    expect(action.playerId).toBe('P1');
    expect(action.subPeriod).toBe('Early Europe');
  });
});

// === G2-V5-A2: AppState.ui — SubPeriod-Felder ===
describe('AppState — SubPeriod-Felder (G2-V5-A2)', () => {
  it('createInitialState liefert filterPeriod + filterSubPeriod = null', () => {
    const state = createInitialState();
    // filterPeriod ist jetzt string|null (G2-V5-A2)
    expect(state.ui.filterPeriodP1).toBeNull();
    expect(state.ui.filterPeriodP2).toBeNull();
    // filterSubPeriod ist NEU in G2-V5-A2
    expect(state.ui.filterSubPeriodP1).toBeNull();
    expect(state.ui.filterSubPeriodP2).toBeNull();
    // selectedRoster unverändert
    expect(state.ui.selectedRosterP1).toBeNull();
  });

  it('AppState-Fixture mit SubPeriod-Feldern erfüllt satisfies', () => {
    const fixture = {
      lifecycle: { phase: 'start' as const, subPhase: 0, activePlayerId: null as string | null, turnNumber: 0 },
      manifest: { rulesetReleaseId: 'adg-v4-standard-200-r1', capabilities: { 'start': 'placeholder' as const } },
      ui: {
        currentScreen: 'foundation-capability-status' as const, readOnly: true, transientMessage: null as string | null,
        filterPeriodP1: null as string | null, filterPeriodP2: null as string | null,
        filterSubPeriodP1: null as string | null, filterSubPeriodP2: null as string | null,
        selectedRosterP1: null as string | null, selectedRosterP2: null as string | null,
        confirmedP1: false, confirmedP2: false,
        armyValidation: { status: 'invalid' as const, diagnostics: [] as readonly string[] },
      },
      players: [] as readonly any[], availableRosters: [] as readonly any[], game: null,
    } satisfies AppState;
    expect(fixture.ui.filterSubPeriodP1).toBeNull();
  });
});

// === G2-V5-A1: Period-Modell (Basis-Daten) ===
describe('Period-Modell (G2-V5-A1)', () => {
  it('PERIODS hat 7 Einträge, erster ist Ancient Period', () => {
    expect(PERIODS).toHaveLength(7);
    expect(PERIODS[0]).toBe('Ancient Period');
  });

  it('SUB_PERIODS[Ancient Period] hat 5 SubPeriods', () => {
    expect(SUB_PERIODS['Ancient Period']).toHaveLength(5);
    expect(SUB_PERIODS['Ancient Period']).toContain('Sumer & Babylon');
  });

  it('ROSTER_PERIOD_MAP mappt Assyrian → Ancient Period / Sumer & Babylon', () => {
    const m = ROSTER_PERIOD_MAP['roster.09-assyrian-empire-sargonid.200'];
    expect(m).toBeDefined();
    expect(m!.period).toBe('Ancient Period');
    expect(m!.subPeriod).toBe('Sumer & Babylon');
  });
});
