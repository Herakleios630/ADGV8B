// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../state/game-state';
import type { AppState, PrebuiltCorps, PrebuiltRoster, PrebuiltUnit, RosterOption } from '../../domain/types';
import { renderArmySelection } from '../army-selection';
// === v5-Dreistufen: Auswahl über period-select-p1 → subperiod-select-p1 → army-roster-select-p1 ===
// (formatDateCondition ist privat → Tests via optionRow-Rendering in selected-army-card-p1)
function unit(profileType: string, category: PrebuiltUnit['category'], points: number, count: number): PrebuiltUnit { return { entryName: `${profileType} unit`, profileType, category, quality: 'ordinary', points, count }; }
function corps(corpsId: 'left' | 'centre' | 'right', name: string, units: readonly PrebuiltUnit[]): PrebuiltCorps { return { corpsId, name, commander: { quality: 'competent', isCic: true, cost: 3 }, units }; }
function roster(id: string, armyName: string, options: readonly RosterOption[]): PrebuiltRoster {
  return {
    rosterId: `roster.${id}.200`, armyListId: id, armyName, dateRange: '1000 - 330 BC', region: 'Test Region',
    commandValue: 3, points: 200, format: 'standard-200',
    corps: [corps('centre', 'Centre', [unit('Centre swordsmen', 'HI', 6, 3)])],
    camp: { type: 'standard', cost: 0 }, pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: `army-lists/${id}`, sourceType: 'army-list' }], effectiveDate: { year: -800, month: null, day: null }, rosterOptions: options,
  };
}
function option(dateCondition: RosterOption['dateCondition']): RosterOption {
  return { mode: 'profile-choice', sourceProfile: { type: 'Bowmen', quality: 'ordinary', points: 7 }, targetProfile: { type: 'Javelinmen', quality: 'ordinary', points: 7 }, appliedCount: 1, allowedMax: null, pointsDelta: 0, dateCondition, exactSource: 'data/army-lists/test.json troops[0]' };
}
// ECHTE Roster-ID aus ROSTER_PERIOD_MAP → Ancient Period / Sumer & Babylon (Dreistufen-Filter greift).
// SELECT_PERIOD + SELECT_SUBPERIOD + SELECT_ARMY direkt im State gesetzt (Äquivalent zum dispatch-Pfad,
// INTERACTION_BRIEF_G2.md §UI-FLOW #2–#5).
const ROSTER_ID = 'roster.09-assyrian-empire-sargonid.200';
function renderState(options: readonly RosterOption[]): AppState { const base = createInitialState(); return { ...base, availableRosters: [roster('09-assyrian-empire-sargonid', 'DateCondition Army', options)], ui: { ...base.ui, filterPeriodP1: 'Ancient Period', filterSubPeriodP1: 'Sumer & Babylon', selectedRosterP1: ROSTER_ID } }; }
/** Option-Row der P1-Detailkarte. @source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE (selected-army-card-p1) */
function optionRow(container: HTMLElement): Element | null { return container.querySelector('[data-testid="selected-army-card-p1"] [data-roster-option]'); }

describe('formatDateCondition (via optionRow in selected-army-card-p1) — Dreistufen', () => {
  it('1: {from:-800, to:-550} → Text + data-option-date "800–550 BC" (Range, EN-Dash, beide Enden inklusiv)', () => {
    const container = document.createElement('div');
    renderArmySelection(container, renderState([option({ from: -800, to: -550 })]));
    // Dreistufen-Auswahl sichtbar (period-select-p1 → subperiod-select-p1 → army-roster-select-p1)
    expect(container.querySelector('[data-testid="period-select-p1"]')?.getAttribute('data-selected-period')).toBe('Ancient Period');
    expect(container.querySelector('[data-testid="subperiod-select-p1"]')?.getAttribute('data-selected-subperiod')).toBe('Sumer & Babylon');
    expect(container.querySelector('[data-testid="army-roster-select-p1"]')?.getAttribute('data-roster-count')).toBe('1');
    const row = optionRow(container);
    expect(row?.textContent).toContain('800–550 BC');
    expect(row?.getAttribute('data-option-date')).toBe('800–550 BC');
    // Alle data-option-* Attribute erhalten (Task-Card G2-V5-E2)
    expect(row?.getAttribute('data-option-mode')).toBe('profile-choice');
    expect(row?.getAttribute('data-option-source-type')).toBe('Bowmen');
    expect(row?.getAttribute('data-option-target-type')).toBe('Javelinmen');
    expect(row?.getAttribute('data-option-applied')).toBe('1');
    expect(row?.getAttribute('data-option-max')).toBe('');
    expect(row?.getAttribute('data-option-delta')).toBe('0');
  });

  it('2: {after:-1000} → "ab 999 BC" (after exklusiv: Jahr − 1), data-option-date gleich', () => {
    const container = document.createElement('div');
    renderArmySelection(container, renderState([option({ after: -1000 })]));
    const row = optionRow(container);
    expect(row?.textContent).toContain('ab 999 BC');
    expect(row?.getAttribute('data-option-date')).toBe('ab 999 BC');
  });

  it('3: {from:-2500} → "ab 2500 BC" (from allein inklusiv), data-option-date gleich', () => {
    const container = document.createElement('div');
    renderArmySelection(container, renderState([option({ from: -2500 })]));
    const row = optionRow(container);
    expect(row?.textContent).toContain('ab 2500 BC');
    expect(row?.getAttribute('data-option-date')).toBe('ab 2500 BC');
  });

  it('4: dateCondition null → kein Datumstext, kein data-option-date-Attribut', () => {
    const container = document.createElement('div');
    renderArmySelection(container, renderState([option(null)]));
    const row = optionRow(container);
    expect(row?.textContent).not.toContain(' BC');
    expect(row?.hasAttribute('data-option-date')).toBe(false);
  });

  it('5: Edge {from:-1, to:-1} → "1–1 BC"; {from:-1} allein → "ab 1 BC"', () => {
    const c1 = document.createElement('div');
    renderArmySelection(c1, renderState([option({ from: -1, to: -1 })]));
    expect(optionRow(c1)?.textContent).toContain('1–1 BC');
    const c2 = document.createElement('div');
    renderArmySelection(c2, renderState([option({ from: -1 })]));
    expect(optionRow(c2)?.textContent).toContain('ab 1 BC');
  });
});
