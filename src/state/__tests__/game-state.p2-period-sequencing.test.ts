import { describe, expect, it } from 'vitest';

import { createInitialState, reduceAppState } from '../game-state';
import type { AppState } from '../../domain/types';

// === Test-Helfer: State mit geladenen Prebuilt-Rostern ===
// @source SPEC_BRIEF_G2.md §G2-V3-A (State-Layer, Period/Roster-Felder)
function stateWithRosters(): AppState {
  return reduceAppState(createInitialState(), { type: 'LOAD_ROSTERS' });
}

const ROSTER_ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const ROSTER_BEDOUIN = 'roster.17-ancient-bedouin.200';

describe('P2 Reducer Guard (vor P1-Confirm → Identity)', () => {
  it('SELECT_PERIOD("P2") vor P1-Confirm → Identity', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
    expect(next).toBe(base); // Identity — P2 darf nicht vor P1
    expect(next.ui.filterPeriodP2).toBeNull();
    expect(next.ui.filterSubPeriodP2).toBeNull();    // NEU G2-V5-A2
  });

  it('SELECT_ARMY("P2") vor P1-Confirm → Identity', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(next).toBe(base);
    expect(next.ui.selectedRosterP2).toBeNull();
  });

  it('CONFIRM_ARMY("P2") vor P1-Confirm → Identity', () => {
    const base = stateWithRosters();
    const withP2Roster = { ...base, ui: { ...base.ui, filterPeriodP2: 'Classical', selectedRosterP2: ROSTER_BEDOUIN } };
    const next = reduceAppState(withP2Roster, { type: 'CONFIRM_ARMY', playerId: 'P2' });
    expect(next.ui.confirmedP2).toBe(false); // Darf nicht confirmen
  });
});

describe('P2 nach P1-Confirm → erfolgreich', () => {
  it('SELECT_PERIOD("P2") NACH P1-Confirm → erfolgreich', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const next = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
    expect(next).not.toBe(confP1);
    expect(next.ui.filterPeriodP2).toBe('Ancient Period');
  });

  it('SELECT_ARMY("P2") NACH P1-Confirm + Period-Wahl → erfolgreich (Spiegelmatch)', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const withP2Period = reduceAppState(confP1, { type: 'SELECT_PERIOD', playerId: 'P2', period: 'Ancient Period' });
    const next = reduceAppState(withP2Period, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_ASSYRIAN });
    expect(next.ui.selectedRosterP2).toBe(ROSTER_ASSYRIAN); // Spiegelmatch erlaubt
    expect(next.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN); // P1 unverändert
  });
});

describe('Period-Change Reset Signal', () => {
  it('SELECT_PERIOD nach vorheriger Roster-Wahl → setzt transientMessage auf Reset-Text', () => {
    const base = stateWithRosters();
    const withRoster = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(withRoster.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    // Period-Wechsel — vorherige Auswahl wird zurückgesetzt
    const next = reduceAppState(withRoster, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Classical' });
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.filterSubPeriodP1).toBeNull();    // NEU — Period-Wechsel setzt SubPeriod zurück
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
  });

  it('SELECT_PERIOD bei Erstauswahl (kein vorheriger Roster) → transientMessage bleibt null', () => {
    const base = stateWithRosters();
    expect(base.ui.selectedRosterP1).toBeNull();
    const next = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Ancient Period' });
    expect(next.ui.filterPeriodP1).toBe('Ancient Period');
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.transientMessage).toBeNull(); // Kein Reset, keine Meldung
  });

  it('SELECT_PERIOD nach P2 bestätigt → P1 kann Periode wechseln, Reset-Signal korrekt', () => {
    const base = stateWithRosters();
    const p1sel = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const p1conf = reduceAppState(p1sel, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const p2sel = reduceAppState(p1conf, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    // P1 wechselt Periode NACH P2-Bestätigung → P1-Auswahl wird zurückgesetzt (Change-Flow)
    const next = reduceAppState(p2sel, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Classical' });
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.filterPeriodP1).toBe('Classical');
    expect(next.ui.filterSubPeriodP1).toBeNull();    // NEU — Period-Wechsel setzt SubPeriod zurück
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
  });
});

describe('SELECT_SUBPERIOD — P2 Guard + Reset (G2-V5-A2)', () => {
  it('SELECT_SUBPERIOD("P2") vor P1-Confirm → Identity', () => {
    const base = stateWithRosters();
    const next = reduceAppState(base, { type: 'SELECT_SUBPERIOD', playerId: 'P2', subPeriod: 'Early Europe' });
    expect(next).toBe(base); // Identity
    expect(next.ui.filterSubPeriodP2).toBeNull();
  });

  it('SELECT_SUBPERIOD NACH Period-Wahl → filterSubPeriod gesetzt, Roster+confirmed gelöscht', () => {
    const base = stateWithRosters();
    const withPeriod = reduceAppState(base, { type: 'SELECT_PERIOD', playerId: 'P1', period: 'Ancient Period' });
    const withRoster = reduceAppState(withPeriod, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(withRoster.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    // SubPeriod-Wechsel — Roster wird zurückgesetzt
    const next = reduceAppState(withRoster, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: 'Early Europe' });
    expect(next.ui.filterSubPeriodP1).toBe('Early Europe');
    expect(next.ui.selectedRosterP1).toBeNull();
    expect(next.ui.confirmedP1).toBe(false);
    expect(next.ui.transientMessage).toBe('Auswahl zurückgesetzt — Sub-Periode geändert.');
  });
});
