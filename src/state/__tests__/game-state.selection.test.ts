import { describe, expect, it } from 'vitest';

import {
  createInitialState,
  reduceAppState,
  selectActivePlayer,
  selectCanStartSetup,
  selectCurrentScreen,
} from '../game-state';
import type { AppState } from '../../domain/types';

// === Test-Helfer: State mit geladenen Prebuilt-Rostern ===
function stateWithRosters(): AppState {
  return reduceAppState(createInitialState(), { type: 'LOAD_ROSTERS' });
}

const ROSTER_ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const ROSTER_BEDOUIN = 'roster.17-ancient-bedouin.200';
const ROSTER_INDUS = 'roster.34-indus-valley.200';

describe('NAVIGATE_TO army-selection', () => {
  it('NAVIGATE_TO("army-selection") wechselt Screen, readOnly false, neue Referenz (kein Identity)', () => {
    const initialState = createInitialState();
    const nextState = reduceAppState(initialState, { type: 'NAVIGATE_TO', screen: 'army-selection' });
    expect(nextState).not.toBe(initialState);
    expect(selectCurrentScreen(nextState)).toBe('army-selection');
    expect(nextState.ui.readOnly).toBe(false);
  });

  it('NAVIGATE_TO("army-selection") setzt bestehende Auswahl zurück (frischer Start)', () => {
    const base = stateWithRosters();
    const withSelection = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(withSelection.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);

    const nextState = reduceAppState(withSelection, { type: 'NAVIGATE_TO', screen: 'army-selection' });
    expect(nextState.ui.selectedRosterP1).toBeNull();
    expect(nextState.ui.selectedRosterP2).toBeNull();
    expect(nextState.ui.confirmedP1).toBe(false);
    expect(nextState.ui.confirmedP2).toBe(false);
  });
});

describe('SELECT_ARMY', () => {
  it('SELECT_ARMY("P1", valid) setzt selectedRosterP1 + players[0].armyId, neue Referenz', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(nextState).not.toBe(base);
    expect(nextState.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    expect(nextState.players[0].armyId).toBe(ROSTER_ASSYRIAN);
  });

  it('SELECT_ARMY("P2", valid) ohne P1-Confirm → Identity (P2-Guard)', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(nextState).toBe(base);
    expect(nextState.ui.selectedRosterP2).toBeNull();
    expect(nextState.players[1].armyId).toBeNull();
  });

  it('SELECT_ARMY("P3", valid) → Identity (ungültiger playerId)', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P3', rosterId: ROSTER_ASSYRIAN });
    expect(nextState).toBe(base);
  });

  it('SELECT_ARMY("P1", nonExistentRosterId) → Identity (rosterId nicht in availableRosters)', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.does-not-exist.200' });
    expect(nextState).toBe(base);
  });

  it('SELECT_ARMY("P2", gleiche rosterId wie P1) NACH P1-Confirm → Spiegelmatch erlaubt', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const nextState = reduceAppState(confP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_ASSYRIAN });
    expect(nextState).not.toBe(confP1);
    expect(nextState.ui.selectedRosterP2).toBe(ROSTER_ASSYRIAN);
    expect(nextState.players[1].armyId).toBe(ROSTER_ASSYRIAN);
    expect(nextState.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);
    expect(nextState.players[0].armyId).toBe(ROSTER_ASSYRIAN);
  });
});

describe('CONFIRM_ARMY', () => {
  it('CONFIRM_ARMY("P1") nach Auswahl → confirmedP1 true, aktiver Spieler P2', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const nextState = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(nextState.ui.confirmedP1).toBe(true);
    expect(selectActivePlayer(nextState)).toBe('P2');
  });

  it('CONFIRM_ARMY("P1") ohne vorherige Auswahl → Identity', () => {
    const base = stateWithRosters();
    const nextState = reduceAppState(base, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(nextState).toBe(base);
  });
});

describe('Change-Flow', () => {
  it('P1 confirmed + SELECT_ARMY("P1", otherRosterId) ändert Auswahl (Change-Flow)', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confirmed = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(confirmed.ui.confirmedP1).toBe(true);

    const changed = reduceAppState(confirmed, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_INDUS });
    expect(changed.ui.selectedRosterP1).toBe(ROSTER_INDUS);
    expect(changed.players[0].armyId).toBe(ROSTER_INDUS);
  });
});

describe('EDIT_ARMY', () => {
  it('EDIT_ARMY("P1") nach Confirm setzt confirmedP1=false + selectedRosterP1=null + armyId=null', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confirmed = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(confirmed.ui.confirmedP1).toBe(true);
    expect(confirmed.ui.selectedRosterP1).toBe(ROSTER_ASSYRIAN);

    const edited = reduceAppState(confirmed, { type: 'EDIT_ARMY', playerId: 'P1' });
    expect(edited.ui.confirmedP1).toBe(false);
    expect(edited.ui.selectedRosterP1).toBeNull();
    expect(edited.players[0].armyId).toBeNull();
    // Nach EDIT_ARMY kann P1 neu wählen — activePlayer ist wieder P1 (da confirmedP1=false)
    expect(selectActivePlayer(edited)).toBe('P1');
  });

  it('EDIT_ARMY("P1") vor Confirm (ohne Auswahl) → Identity', () => {
    const base = stateWithRosters();
    const edited = reduceAppState(base, { type: 'EDIT_ARMY', playerId: 'P1' });
    expect(edited).toBe(base); // selectedRosterP1 bereits null, confirmedP1 bereits false
  });

  it('EDIT_ARMY("P2") nach Confirm + Neu-Auswahl → P2 kann anderen Roster wählen', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const withP2 = reduceAppState(confP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    expect(withP2.ui.selectedRosterP2).toBe(ROSTER_BEDOUIN);

    const edited = reduceAppState(withP2, { type: 'EDIT_ARMY', playerId: 'P2' });
    expect(edited.ui.selectedRosterP2).toBeNull();
    // P2 kann jetzt neu wählen
    const reSelect = reduceAppState(edited, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_INDUS });
    expect(reSelect.ui.selectedRosterP2).toBe(ROSTER_INDUS);
  });

  it('EDIT_ARMY("P3") → Identity (ungültiger playerId)', () => {
    const base = stateWithRosters();
    expect(reduceAppState(base, { type: 'EDIT_ARMY', playerId: 'P3' })).toBe(base);
  });
});

describe('selectActivePlayer', () => {
  it('Vor Confirm → P1, nach P1-Confirm → P2, nach P2-Confirm → P1', () => {
    const base = stateWithRosters();
    expect(selectActivePlayer(base)).toBe('P1');

    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confirmP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(selectActivePlayer(confirmP1)).toBe('P2');

    const withP2 = reduceAppState(confirmP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    const confirmP2 = reduceAppState(withP2, { type: 'CONFIRM_ARMY', playerId: 'P2' });
    expect(selectActivePlayer(confirmP2)).toBe('P1');
  });
});

describe('selectCanStartSetup + Confirmed-Pflicht', () => {
  it('false wenn P1 ausgewählt aber nicht bestätigt', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    expect(withP1.ui.confirmedP1).toBe(false);
    expect(withP1.ui.armyValidation.status).toBe('invalid'); // P2 noch nicht gewählt
    expect(selectCanStartSetup(withP1)).toBe(false); // confirmed-Pflicht fehlt
  });

  it('true nur wenn P1+P2 bestätigt UND strukturell valide', () => {
    const base = stateWithRosters();
    const withP1 = reduceAppState(base, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ROSTER_ASSYRIAN });
    const confP1 = reduceAppState(withP1, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const withP2 = reduceAppState(confP1, { type: 'SELECT_ARMY', playerId: 'P2', rosterId: ROSTER_BEDOUIN });
    const confP2 = reduceAppState(withP2, { type: 'CONFIRM_ARMY', playerId: 'P2' });
    expect(confP2.ui.confirmedP1).toBe(true);
    expect(confP2.ui.confirmedP2).toBe(true);
    expect(confP2.ui.armyValidation.status).toBe('valid');
    expect(selectCanStartSetup(confP2)).toBe(true);
  });
});
