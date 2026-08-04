// @vitest-environment jsdom
// === G2-V5-E2: aria-live="polite" Statuszeile meldet Dreistufen-Zustände ===
// Statuszeile (army-selection-status) statt Empty-State: aria-live hängt an der Statuszeile.
// @source INTERACTION_BRIEF_G2.md §THREE-LEVEL ZUSTÄNDE Z.270–271 | §DESIGN/ACCESSIBILITY
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../state/game-state';
import type { AppState, PrebuiltCorps, PrebuiltRoster, PrebuiltUnit } from '../../domain/types';
import { renderArmySelection } from '../army-selection';

function unit(profileType: string, category: PrebuiltUnit['category'], points: number, count: number): PrebuiltUnit { return { entryName: `${profileType} unit`, profileType, category, quality: 'ordinary', points, count }; }
function corps(corpsId: 'left' | 'centre' | 'right', name: string, isCic: boolean, cost: number, units: readonly PrebuiltUnit[]): PrebuiltCorps { return { corpsId, name, commander: { quality: isCic ? 'competent' : 'ordinary', isCic, cost }, units }; }
function roster(id: string, armyName: string, year: number): PrebuiltRoster {
  return {
    rosterId: `roster.${id}.200`, armyListId: id, armyName, dateRange: '1000 - 500 BC', region: 'Test Region',
    commandValue: 3, points: 200, format: 'standard-200',
    corps: [corps('left', 'Left', false, 0, [unit('Left infantry', 'MI', 4, 2)]), corps('centre', 'Centre', true, 3, [unit('Centre swordsmen', 'HI', 6, 3)]), corps('right', 'Right', false, 0, [unit('Right cavalry', 'Cv', 9, 2)])],
    camp: { type: 'standard', cost: 0 }, pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: `army-lists/${id}`, sourceType: 'army-list' }], effectiveDate: { year, month: null, day: null }, rosterOptions: [],
  };
}

// Echte Roster-IDs (ROSTER_PERIOD_MAP): Ancient Egypt hat 0 Roster (leere SubPeriod).
const ROSTERS: readonly PrebuiltRoster[] = [
  roster('09-assyrian-empire-sargonid', 'Assyrian Army', -745),
  roster('32-phoenicians-of-cyprus-early', 'Phoenician Early', -935),
];

function uiState(overrides: Partial<AppState['ui']> = {}): AppState { const base = createInitialState(); return { ...base, availableRosters: ROSTERS, ui: { ...base.ui, ...overrides } }; }
function render(state: AppState): HTMLElement { const container = document.createElement('div'); renderArmySelection(container, state); return container; }
function statusLine(state: AppState): HTMLElement { return render(state).querySelector('[data-testid="army-selection-status"]') as HTMLElement; }

describe('G2-V5-E2: aria-live meldet Dreistufen-Zustände', () => {
  it('1: Statuszeile hat aria-live="polite"; keine Period → „Spieler 1: Bitte zuerst eine Periode wählen."', () => {
    const line = statusLine(uiState());
    expect(line.getAttribute('aria-live')).toBe('polite');
    expect(line.textContent).toBe('Spieler 1: Bitte zuerst eine Periode wählen.');
  });

  it('2: Period gewählt, keine Sub-Periode → „Spieler 1: Bitte zuerst eine Sub-Periode wählen."', () => {
    expect(statusLine(uiState({ filterPeriodP1: 'Ancient Period' })).textContent).toBe('Spieler 1: Bitte zuerst eine Sub-Periode wählen.');
  });

  it('3: leere SubPeriod (Ancient Egypt) → „Keine fertigen Roster..."; SubPeriod gewählt ohne Roster → „Bitte Roster aus der Sub-Periode wählen."', () => {
    expect(statusLine(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Ancient Egypt' })).textContent).toBe('Spieler 1: Keine fertigen Roster für diese Sub-Periode.');
    expect(statusLine(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Early Europe' })).textContent).toBe('Spieler 1: Bitte Roster aus der Sub-Periode wählen.');
  });
});
