// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createInitialState } from '../../state/game-state';
import type { AppState, ArmyValidationStatus, PrebuiltCorps, PrebuiltRoster, PrebuiltUnit } from '../../domain/types';
import { renderArmySelection } from '../army-selection';
// === Mock-Roster: ECHTE rosterIds aus ROSTER_PERIOD_MAP (constants/period-model.ts) —
//     drei Ebenen (Period→SubPeriod→Roster) funktionieren nur mit gemappten IDs. ===
const INVALID: ArmyValidationStatus = { status: 'invalid', diagnostics: ['P2 hat keine gültige Armee gewählt'] };
const VALID: ArmyValidationStatus = { status: 'valid', diagnostics: [] };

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

// Sechs echte Prebuilt-Roster (INTERACTION_BRIEF_G2.md §ECHTE ROSTER): Sumer & Babylon, Middle East, Early Europe ×3, Early Asia.
const ROSTERS: readonly PrebuiltRoster[] = [
  roster('09-assyrian-empire-sargonid', 'Assyrian Army', -745),
  roster('17-ancient-bedouin', 'Bedouin Army', -999),
  roster('32-phoenicians-of-cyprus-early', 'Phoenician Early', -935),
  roster('32-phoenicians-of-cyprus-late', 'Phoenician Late', -600),
  roster('32-phoenicians-of-cyprus-middle', 'Phoenician Middle', -334),
  roster('34-indus-valley', 'Indus Valley', -2700),
];
const ASSYRIAN = ROSTERS[0].rosterId;
const BEDOUIN = ROSTERS[1].rosterId;

function uiState(overrides: Partial<AppState['ui']> = {}, rosterList: readonly PrebuiltRoster[] = ROSTERS): AppState { const base = createInitialState(); return { ...base, availableRosters: rosterList, ui: { ...base.ui, ...overrides } }; }
function render(state: AppState): HTMLElement { const container = document.createElement('div'); renderArmySelection(container, state); return container; }

describe('G2-V5-E2 One-Page Army-Selection (Dreistufen)', () => {
  it('T1: Layout one-page-period-roster; beide Period-Dropdowns; SubPeriod/Roster disabled; keine Detailkarten; Confirm disabled', () => {
    const c = render(uiState());
    expect(c.querySelector('[data-testid="screen-army-selection"]')?.getAttribute('data-selection-layout')).toBe('one-page-period-roster');
    expect(c.querySelector('[data-testid="period-select-p1"]')).not.toBeNull();
    expect(c.querySelector('[data-testid="period-select-p2"]')).not.toBeNull();
    expect((c.querySelector('[data-testid="subperiod-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
    expect((c.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
    expect(c.querySelector('[data-testid="selected-army-card-p1"]')).toBeNull();
    expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('T2: Period-Dropdown 7 Named-Optionen mit dynamischen Counts (Ancient Period 6, übrige 0)', () => {
    const select = render(uiState()).querySelector('[data-testid="period-select-p1"]') as HTMLSelectElement;
    const labels = Array.from(select.options).map(o => o.textContent).filter(t => t !== 'Periode wählen...');
    expect(labels).toEqual(['Ancient Period (6)', 'Classical (0)', 'Roman (0)', 'Dark Ages (0)', 'Feudal (0)', 'Late Middle (0)', 'America (0)']);
  });

  it('T3: Period wählen → data-selected-period + data-period-roster-count=6; SubPeriod 5 Optionen; Roster weiter disabled', () => {
    const c = render(uiState({ filterPeriodP1: 'Ancient Period' }));
    expect(c.querySelector('[data-testid="period-select-p1"]')?.getAttribute('data-selected-period')).toBe('Ancient Period');
    expect(c.querySelector('[data-testid="period-select-p1"]')?.getAttribute('data-period-roster-count')).toBe('6');
    const sub = c.querySelector('[data-testid="subperiod-select-p1"]') as HTMLSelectElement;
    expect(sub.disabled).toBe(false);
    expect(Array.from(sub.options).map(o => o.textContent).filter(t => t !== 'Sub-Periode wählen...'))
      .toEqual(['Sumer & Babylon (1)', 'Ancient Egypt (0)', 'Middle East (1)', 'Early Europe (3)', 'Early Asia (1)']);
    expect((c.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
    expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('T4: SubPeriod wählen → data-selected-subperiod + data-subperiod-roster-count=3; Roster 3 Phoenician, enabled', () => {
    const c = render(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Early Europe' }));
    expect(c.querySelector('[data-testid="subperiod-select-p1"]')?.getAttribute('data-selected-subperiod')).toBe('Early Europe');
    expect(c.querySelector('[data-testid="subperiod-select-p1"]')?.getAttribute('data-subperiod-roster-count')).toBe('3');
    const rosterSelect = c.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement;
    expect(rosterSelect.disabled).toBe(false);
    expect(rosterSelect.getAttribute('data-roster-count')).toBe('3');
    expect(Array.from(rosterSelect.options).map(o => o.value).filter(v => v !== ''))
      .toEqual([ROSTERS[2].rosterId, ROSTERS[3].rosterId, ROSTERS[4].rosterId]);
  });

  it('T5: Roster wählen → Detailkarte selected-army-card-p1 gefüllt, alle data-Attribute, Confirm enabled', () => {
    const c = render(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Sumer & Babylon', selectedRosterP1: ASSYRIAN, armyValidation: INVALID }));
    const card = c.querySelector('[data-testid="selected-army-card-p1"]');
    expect(card?.getAttribute('data-roster-id')).toBe(ASSYRIAN);
    expect(card?.getAttribute('data-points')).toBe('200');
    expect(card?.getAttribute('data-effective-year')).toBe('-745');
    expect(card?.getAttribute('data-region')).toBe('Test Region');
    expect(card?.getAttribute('data-command-value')).toBe('3');
    expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).disabled).toBe(false);
  });

  it('T6: SubPeriod-Empty-State Ancient Egypt → „Keine fertigen Roster für diese Sub-Periode."; Roster leer; Confirm disabled', () => {
    const c = render(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Ancient Egypt' }));
    expect(c.querySelector('[data-testid="army-empty-state"]')?.textContent).toBe('Keine fertigen Roster für diese Sub-Periode.');
    expect((c.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement).getAttribute('data-roster-count')).toBe('0');
    expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('T7: Leer-Zustands-Texte (ZUSTÄNDE-Tabelle) — Keine Period / Keine SubPeriod / Leere SubPeriod / Kein Roster / Change', () => {
    const cases: Array<[Partial<AppState['ui']>, string]> = [
      [{}, 'Bitte zuerst eine Periode wählen.'],
      [{ filterPeriodP1: 'Ancient Period' }, 'Bitte zuerst eine Sub-Periode wählen.'],
      [{ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Ancient Egypt' }, 'Keine fertigen Roster für diese Sub-Periode.'],
      [{ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Early Europe' }, 'Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen.'],
      [{ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Early Europe', transientMessage: 'Auswahl zurückgesetzt — Sub-Periode geändert.' }, 'Auswahl zurückgesetzt — Periode/Sub-Periode geändert.'],
    ];
    for (const [ui, expected] of cases) {
      const c = render(uiState(ui));
      expect(c.querySelector('[data-testid="army-empty-state"]')?.textContent).toBe(expected);
      expect((c.querySelector('[data-testid="btn-confirm-p1"]') as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('T8: P2-Dropdowns disabled bis P1 confirmed; nach P1-Confirm P2 enabled, P1 read-only', () => {
    const c1 = render(uiState({ filterPeriodP1: 'Ancient Period', selectedRosterP1: ASSYRIAN, confirmedP1: false, armyValidation: INVALID }));
    expect((c1.querySelector('[data-testid="period-select-p2"]') as HTMLSelectElement).disabled).toBe(true);
    expect((c1.querySelector('[data-testid="army-roster-select-p2"]') as HTMLSelectElement).disabled).toBe(true);
    const c2 = render(uiState({ filterPeriodP1: 'Ancient Period', selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: 'Ancient Period', filterSubPeriodP2: 'Middle East', selectedRosterP2: BEDOUIN, armyValidation: INVALID }));
    expect((c2.querySelector('[data-testid="period-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
    expect((c2.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
    expect((c2.querySelector('[data-testid="period-select-p2"]') as HTMLSelectElement).disabled).toBe(false);
    expect((c2.querySelector('[data-testid="subperiod-select-p2"]') as HTMLSelectElement).disabled).toBe(false);
    expect((c2.querySelector('[data-testid="army-roster-select-p2"]') as HTMLSelectElement).disabled).toBe(false);
  });

  it('T9: Gleiche-Roster-Szenario — P1+P2 beide Assyrian → beide Detailkarten sichtbar', () => {
    const c = render(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Sumer & Babylon', selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: 'Ancient Period', filterSubPeriodP2: 'Sumer & Babylon', selectedRosterP2: ASSYRIAN, confirmedP2: true, armyValidation: VALID }));
    expect(c.querySelector('[data-testid="selected-army-card-p1"]')?.getAttribute('data-roster-id')).toBe(ASSYRIAN);
    expect(c.querySelector('[data-testid="selected-army-card-p2"]')?.getAttribute('data-roster-id')).toBe(ASSYRIAN);
  });

  it('T10: btn-start-setup IMMER disabled (auch bei valid+confirmed)', () => {
    const start = render(uiState({ selectedRosterP1: ASSYRIAN, armyValidation: INVALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start.hasAttribute('disabled')).toBe(true);
    expect(start.getAttribute('aria-disabled')).toBe('true');
    expect(start.getAttribute('data-validation-status')).toBe('invalid');
    const start2 = render(uiState({ selectedRosterP1: ASSYRIAN, selectedRosterP2: BEDOUIN, confirmedP1: true, confirmedP2: true, armyValidation: VALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start2.hasAttribute('disabled')).toBe(true);
    expect(start2.getAttribute('data-validation-status')).toBe('valid');
    expect(start2.style.opacity).toBe('0.5');
  });

  it('T11: Statuszeile meldet „Roster gewählt — Bestätigen zum Fortfahren." und „Beide Armeen bestätigt. Setup beginnt."', () => {
    const statusOf = (state: AppState): string | null | undefined => render(state).querySelector('[data-testid="army-selection-status"]')?.textContent;
    expect(statusOf(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Sumer & Babylon', selectedRosterP1: ASSYRIAN, armyValidation: INVALID }))).toBe('Spieler 1: Roster gewählt — Bestätigen zum Fortfahren.');
    expect(statusOf(uiState({ filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Sumer & Babylon', selectedRosterP1: ASSYRIAN, confirmedP1: true, filterPeriodP2: 'Ancient Period', filterSubPeriodP2: 'Middle East', selectedRosterP2: BEDOUIN, confirmedP2: true, armyValidation: VALID }))).toBe('Beide Armeen bestätigt. Setup beginnt.');
  });
});

describe('army-selection.ts Quellcode', () => {
  it('verwendet kein innerHTML und kein insertAdjacentHTML', () => {
    const source = readFileSync(process.cwd() + '/src/ui/army-selection.ts', 'utf-8');
    expect(source).not.toContain('innerHTML');
    expect(source).not.toContain('insertAdjacentHTML');
  });

  it('F6: KEINE Keyboard-Handler und KEIN dispatch() im UI-Modul', () => {
    const source = readFileSync(process.cwd() + '/src/ui/army-selection.ts', 'utf-8');
    expect(source).not.toMatch(/addEventListener\(\s*'keydown'/);
    expect(source).not.toMatch(/dispatch\s*\(/);
    expect(source).not.toMatch(/import\s*\{[^}]*dispatch/);
  });
});
