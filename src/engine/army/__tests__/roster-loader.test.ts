import { describe, expect, it } from 'vitest';

import { loadAllRosters, validateRoster } from '../roster-loader';
import { createInitialState, reduceAppState, selectAvailableRosters } from '../../../state/game-state';

// === loadAllRosters() Tests ===
describe('loadAllRosters', () => {
  it('gibt exakt 6 Roster zurück (Test 1)', () => {
    const rosters = loadAllRosters();
    expect(rosters).toHaveLength(6);
  });

  it('INVALID-Roster ist NICHT in der Liste (Test 2)', () => {
    const rosters = loadAllRosters();
    const invalidIds = rosters.filter(
      (r) => r.rosterId === 'roster.32-phoenicians-of-cyprus.200',
    );
    expect(invalidIds).toHaveLength(0);
  });

  it('Jeder Roster hat points: 200, format: "standard-200", corps.length: 3 (Test 3)', () => {
    const rosters = loadAllRosters();
    for (const r of rosters) {
      expect(r.points).toBe(200);
      expect(r.format).toBe('standard-200');
      expect(r.corps).toHaveLength(3);
    }
  });

  it('Genau 1 Commander mit isCic: true pro Roster (Test 4)', () => {
    const rosters = loadAllRosters();
    for (const r of rosters) {
      const cicCount = r.corps.filter(
        (c) => c.commander.isCic === true,
      ).length;
      expect(cicCount).toBe(1);
    }
  });

  it('pointBreakdown-Konsistenz: units + commanders + camp === total === 200 (Test 5)', () => {
    const rosters = loadAllRosters();
    for (const r of rosters) {
      const { units, commanders, camp, total } = r.pointBreakdown;
      expect(total).toBe(200);
      expect(units + commanders + camp).toBe(total);
    }
  });

  it('effectiveDate.year ist negative Integer, month/day nullable (Test 6)', () => {
    const rosters = loadAllRosters();
    for (const r of rosters) {
      const ed = r.effectiveDate;
      // effectiveDate is optional; all 6 known rosters have it
      if (ed) {
        expect(typeof ed.year).toBe('number');
        expect(ed.year).toBeLessThan(0);
        expect(
          ed.month === null || typeof ed.month === 'number',
        ).toBe(true);
        expect(
          ed.day === null || typeof ed.day === 'number',
        ).toBe(true);
      }
    }
  });

  it('rosterOptions[]-Einträge haben mode, appliedCount, allowedMax (Test 7)', () => {
    const rosters = loadAllRosters();
    for (const r of rosters) {
      const opts = r.rosterOptions;
      if (opts) {
        expect(Array.isArray(opts)).toBe(true);
        for (const opt of opts) {
          expect(typeof opt.mode).toBe('string');
          expect(typeof opt.appliedCount).toBe('number');
          expect(
            opt.allowedMax === null || typeof opt.allowedMax === 'number',
          ).toBe(true);
        }
      }
    }
  });

  it('Loader-Output ist immutable/frozen (Test 10)', () => {
    const rosters = loadAllRosters();
    expect(Object.isFrozen(rosters)).toBe(true);
  });
});

// === validateRoster() Tests (Pure Function) ===
describe('validateRoster', () => {
  it('rejected Roster mit fehlendem schemaVersion → null (Test 8)', () => {
    const withoutVersion = {
      rosterId: 'roster.09-assyrian-empire-sargonid.200',
      armyListId: '09-assyrian-empire-sargonid',
      armyName: 'Assyrian Empire and Sargonid',
      points: 200,
      format: 'standard-200',
      corps: [
        {
          corpsId: 'left',
          name: 'Left Wing',
          commander: { quality: 'ordinary', isCic: false, cost: 0 },
          units: [],
        },
        {
          corpsId: 'centre',
          name: 'Centre',
          commander: { quality: 'competent', isCic: true, cost: 3 },
          units: [],
        },
        {
          corpsId: 'right',
          name: 'Right Wing',
          commander: { quality: 'ordinary', isCic: false, cost: 0 },
          units: [],
        },
      ],
      pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
      camp: { type: 'standard', cost: 0 },
    };
    expect(validateRoster(withoutVersion)).toBeNull();
  });

  it('akzeptiert gültiges Assyrian-Roster → PrebuiltRoster (nicht null) (Test 11)', () => {
    const validRoster = {
      schemaVersion: '1.0',
      rosterId: 'roster.09-assyrian-empire-sargonid.200',
      armyListId: '09-assyrian-empire-sargonid',
      armyName: 'Assyrian Empire and Sargonid',
      dateRange: '745 - 609 BC',
      region: 'Ancient Period',
      commandValue: 6,
      points: 200,
      format: 'standard-200',
      corps: [
        {
          corpsId: 'left',
          name: 'Left Wing',
          commander: { quality: 'ordinary', isCic: false, cost: 0 },
          units: [],
        },
        {
          corpsId: 'centre',
          name: 'Centre',
          commander: { quality: 'competent', isCic: true, cost: 3 },
          units: [],
        },
        {
          corpsId: 'right',
          name: 'Right Wing',
          commander: { quality: 'ordinary', isCic: false, cost: 0 },
          units: [],
        },
      ],
      pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
      camp: { type: 'standard', cost: 0 },
      sources: [],
    };
    const result = validateRoster(validRoster);
    expect(result).not.toBeNull();
    expect(result!.rosterId).toBe('roster.09-assyrian-empire-sargonid.200');
    expect(result!.points).toBe(200);
  });

  it('rejected null/undefined/non-object Input → null', () => {
    expect(validateRoster(null)).toBeNull();
    expect(validateRoster(undefined)).toBeNull();
    expect(validateRoster(42)).toBeNull();
  });
});

// === Reducer-Integration (LOAD_ROSTERS) ===
describe('LOAD_ROSTERS Reducer-Integration', () => {
  it('dispatch LOAD_ROSTERS → selectAvailableRosters.length === 6 (Test 9)', () => {
    const initialState = createInitialState();
    expect(initialState.availableRosters).toHaveLength(0);

    const nextState = reduceAppState(initialState, { type: 'LOAD_ROSTERS' });
    expect(selectAvailableRosters(nextState)).toHaveLength(6);
  });

  it('LOAD_ROSTERS ist idempotent (kein Re-Load bei erneutem Dispatch)', () => {
    const initialState = createInitialState();
    const firstState = reduceAppState(initialState, { type: 'LOAD_ROSTERS' });
    const firstRosters = selectAvailableRosters(firstState);

    // Zweiter Dispatch — muss Identity zurückgeben (gleiche Referenz)
    const secondState = reduceAppState(firstState, { type: 'LOAD_ROSTERS' });
    expect(secondState).toBe(firstState);
    expect(selectAvailableRosters(secondState)).toBe(firstRosters);
  });
});
