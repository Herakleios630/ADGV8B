// @vitest-environment jsdom
// Unit-Tests für EDIT_ARMY-Dispatch + Toast (G2-E-REWORK-D): Change-Flow via
// activateButton() in main.ts — Change-Button dispatcht EDIT_ARMY, kein SELECT_ARMY.
// Co-located mit main.test.ts nach Test-Split (Post-Build-Rework: 241→185+~70 Z).
// @source SPEC_BRIEF_G2.md §G2-E Z.336–371 | INTERACTION_BRIEF_G2.md §P1-/P2-FLOW UI-FLOW #6
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { dispatch, getAppState } from '../main';

function mountApp(): void {
  document.getElementById('app')?.remove();
  const app = document.createElement('div');
  app.id = 'app';
  document.body.appendChild(app);
}

beforeEach(() => {
  mountApp();
  dispatch({ type: 'NAVIGATE_TO', screen: 'start' });
  document.dispatchEvent(new Event('DOMContentLoaded'));
});

afterEach(() => {
  dispatch({ type: 'DISMISS_TRANSIENT' });
});

describe('EDIT_ARMY (G2-E-REWORK)', () => {
  // Setup: P1 auswählen + bestätigen → dann Change testen
  function setupP1Confirmed(): void {
    dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
    dispatch({ type: 'LOAD_ROSTERS' });
    dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.09-assyrian-empire-sargonid.200' });
    dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' });
  }

  it('EDIT_ARMY("P1") dispatch → confirmedP1=false + selectedRosterP1=null', () => {
    setupP1Confirmed();
    const before = getAppState();
    expect(before.ui.confirmedP1).toBe(true);
    expect(before.ui.selectedRosterP1).not.toBeNull();

    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    const after = getAppState();
    expect(after).not.toBe(before);
    expect(after.ui.confirmedP1).toBe(false);
    expect(after.ui.selectedRosterP1).toBeNull();
    expect(after.players[0].armyId).toBeNull();
  });

  it('EDIT_ARMY("P1") Toast: "Spieler 1 ändert seine Auswahl."', () => {
    setupP1Confirmed();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toContain('Spieler 1 ändert seine Auswahl');
  });

  it('Nach EDIT_ARMY + neuer SELECT_ARMY → P1 kann anderen Roster wählen', () => {
    setupP1Confirmed();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    // Nach EDIT_ARMY: activePlayer = P1 (confirmedP1=false)
    dispatch({ type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.17-ancient-bedouin.200' });
    const state = getAppState();
    expect(state.ui.selectedRosterP1).toBe('roster.17-ancient-bedouin.200');
    expect(state.players[0].armyId).toBe('roster.17-ancient-bedouin.200');
    // P1 kann jetzt neu bestätigen
    dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' });
    expect(getAppState().ui.confirmedP1).toBe(true);
  });

  it('EDIT_ARMY("P1") vor Auswahl (kein Confirm) → Identity, Toast trotzdem', () => {
    dispatch({ type: 'NAVIGATE_TO', screen: 'army-selection' });
    const before = getAppState();
    dispatch({ type: 'EDIT_ARMY', playerId: 'P1' });
    // State unverändert (selectedRosterP1 bereits null, confirmedP1 bereits false)
    expect(getAppState()).toBe(before);
    const toast = document.querySelector('[data-testid="transient-message"]');
    expect(toast).not.toBeNull();
    expect(toast?.textContent).toContain('Spieler 1 ändert seine Auswahl');
  });
});
