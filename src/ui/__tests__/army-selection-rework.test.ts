// @vitest-environment jsdom
// G2-V5-E3: Rework-Tests auf v5-Dreistufen (Period→SubPeriod→Roster) umgestellt.
// Popup-Assertions via resolvePopupState (pure) — renderArmySelection bleibt popup-frei (Entkopplung).
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL | §POPUP-ZUSTÄNDE | SPEC_BRIEF_G2.md §G2-V5-E3
import { describe, expect, it } from 'vitest';
import { createInitialState, reduceAppState } from '../../state/game-state';
import type { AppState, ArmyValidationStatus, PrebuiltCorps, PrebuiltRoster, PrebuiltUnit } from '../../domain/types';
import { renderArmySelection } from '../army-selection';
import { resolvePopupState } from '../popup-manager';

// === Mock-Infrastruktur — rosterIds gem. ROSTER_PERIOD_MAP (period-model.ts) ===
const VALID: ArmyValidationStatus = { status: 'valid', diagnostics: [] };

function unit(profileType: string, category: PrebuiltUnit['category'], points: number, count: number): PrebuiltUnit {
  return { entryName: `${profileType} unit`, profileType, category, quality: 'ordinary', points, count };
}
function corps(corpsId: 'left' | 'centre' | 'right', name: string, isCic: boolean, cost: number, units: readonly PrebuiltUnit[]): PrebuiltCorps {
  return { corpsId, name, commander: { quality: isCic ? 'competent' : 'ordinary', isCic, cost }, units };
}
function roster(id: string, armyName: string): PrebuiltRoster {
  return {
    rosterId: `roster.${id}.200`, armyListId: id, armyName, dateRange: '1000 - 500 BC', region: 'Test Region',
    commandValue: 3, points: 200, format: 'standard-200',
    corps: [corps('left', 'Left', false, 0, [unit('Infantry', 'MI', 4, 2)]), corps('centre', 'Centre', true, 3, [unit('Swordsmen', 'HI', 6, 3)]), corps('right', 'Right', false, 0, [unit('Cavalry', 'Cv', 9, 2)])],
    camp: { type: 'standard', cost: 0 }, pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: `army-lists/${id}`, sourceType: 'army-list' }], effectiveDate: { year: -745, month: null, day: null },
  };
}

// v5-Dreistufen-Mappings (SPEC_BRIEF_G2.md §Datenbasis): Assyrian→Sumer & Babylon; Bedouin→Middle East
const ROSTERS: readonly PrebuiltRoster[] = [roster('09-assyrian-empire-sargonid', 'Assyrian Army'), roster('17-ancient-bedouin', 'Bedouin Army')];
const ASSYRIAN = ROSTERS[0].rosterId;
const BEDOUIN = ROSTERS[1].rosterId;
const PERIOD = 'Ancient Period';
const SUB_SUMER = 'Sumer & Babylon';
const SUB_MIDDLE = 'Middle East';

function uiState(overrides: Partial<AppState['ui']> = {}): AppState {
  const base = createInitialState();
  return { ...base, availableRosters: ROSTERS, ui: { ...base.ui, currentScreen: 'army-selection', ...overrides } };
}
function render(state: AppState): HTMLElement {
  const container = document.createElement('div');
  renderArmySelection(container, state);
  return container;
}

describe('G2-V5-E3 Rework (Dreistufen Period→SubPeriod→Roster)', () => {
  it('T13: Spiegelmatch — P1+P2 wählen Assyrian via Dreistufen → beide Detailkarten + Summary-Popup', () => {
    const s = uiState({ filterPeriodP1: PERIOD, filterSubPeriodP1: SUB_SUMER, selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: PERIOD, filterSubPeriodP2: SUB_SUMER, selectedRosterP2: ASSYRIAN, confirmedP2: true, armyValidation: VALID });
    const c = render(s);
    expect(c.querySelector('[data-testid="selected-army-card-p1"]')?.getAttribute('data-roster-id')).toBe(ASSYRIAN);
    expect(c.querySelector('[data-testid="selected-army-card-p2"]')?.getAttribute('data-roster-id')).toBe(ASSYRIAN);
    expect((c.querySelector('[data-testid="period-select-p1"]') as HTMLSelectElement).value).toBe(PERIOD);
    expect((c.querySelector('[data-testid="subperiod-select-p1"]') as HTMLSelectElement).value).toBe(SUB_SUMER);
    expect(resolvePopupState(s)?.type).toBe('army-selection-summary');
  });

  it('T14: Confirm-Pflicht — nur P1 confirmed → Popup army-selection-p2 (KEIN Summary); P2 muss SubPeriod-Step', () => {
    const s = uiState({ filterPeriodP1: PERIOD, filterSubPeriodP1: SUB_SUMER, selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: PERIOD });
    expect(resolvePopupState(s)?.type).toBe('army-selection-p2');
    const c = render(s);
    expect(c.querySelector('[data-testid="modal-army-guidance"]')).toBeNull(); // UI erzeugt KEINE Popups (Entkopplung)
    expect((c.querySelector('[data-testid="subperiod-select-p2"]') as HTMLSelectElement).disabled).toBe(false); // Dreistufen fortsetzen
    expect((c.querySelector('[data-testid="btn-confirm-p2"]') as HTMLButtonElement).disabled).toBe(true); // erst Roster wählen
    expect(c.querySelector('[data-testid="btn-change-roster-p1"]')).not.toBeNull(); // P1 bleibt confirmed/read-only
  });

  it('T15: Change nach Summary — P1 ändert via Dreistufen → neue Kombination, erneut confirmen', () => {
    const base = uiState({ filterPeriodP1: PERIOD, filterSubPeriodP1: SUB_SUMER, selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: PERIOD, filterSubPeriodP2: SUB_MIDDLE, selectedRosterP2: BEDOUIN, confirmedP2: true, armyValidation: VALID });
    expect(resolvePopupState(base)?.type).toBe('army-selection-summary');
    const edited = reduceAppState(base, { type: 'EDIT_ARMY', playerId: 'P1' });
    const reSub = reduceAppState(edited, { type: 'SELECT_SUBPERIOD', playerId: 'P1', subPeriod: SUB_MIDDLE });
    const reRoster = reduceAppState(reSub, { type: 'SELECT_ARMY', playerId: 'P1', rosterId: BEDOUIN });
    const reConf = reduceAppState(reRoster, { type: 'CONFIRM_ARMY', playerId: 'P1' });
    const c = render(reConf);
    expect(c.querySelector('[data-testid="selected-army-card-p1"]')?.getAttribute('data-roster-id')).toBe(BEDOUIN);
    expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).style.display).toBe('none'); // erneut confirmed
    expect((c.querySelector('[data-testid="btn-change-roster-p1"]') as HTMLButtonElement).disabled).toBe(false);
  });

  it('T16: P1 read-only nach Confirm — P1-Dropdowns disabled, P2-Dropdowns aktiv', () => {
    const c = render(uiState({ filterPeriodP1: PERIOD, filterSubPeriodP1: SUB_SUMER, selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: PERIOD, filterSubPeriodP2: SUB_MIDDLE, selectedRosterP2: BEDOUIN, armyValidation: VALID }));
    const disabled = (id: string) => (c.querySelector(id) as HTMLSelectElement).disabled;
    expect(disabled('[data-testid="period-select-p1"]')).toBe(true);
    expect(disabled('[data-testid="subperiod-select-p1"]')).toBe(true);
    expect(disabled('[data-testid="army-roster-select-p1"]')).toBe(true);
    expect(disabled('[data-testid="period-select-p2"]')).toBe(false);
    expect(disabled('[data-testid="subperiod-select-p2"]')).toBe(false);
    expect(disabled('[data-testid="army-roster-select-p2"]')).toBe(false);
  });
});
