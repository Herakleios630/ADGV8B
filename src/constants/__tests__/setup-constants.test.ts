// === G3a-C: Setup-Constants — Unit-Tests ===
import { describe, expect, test } from 'vitest';
import {
  BATTLEFIELD, SECTORS, DEPLOYMENT_ZONE_STANDARD, DEPLOYMENT_ZONE_DIMENSIONS,
  COMMAND_RANGE, REGION_COMPULSORY_MAP, REGION_AVAILABILITY_MAP,
  TERRAIN_SELECTION_RULES, SNAP_GRID_UD, SETUP_PHASE_ORDER,
} from '../setup';
import { SETUP_PHASES } from '../../domain/types';

describe('G3a-C Setup-Constants', () => {
  test('T1+T2: BATTLEFIELD + SECTORS (F18/F63)', () => {
    expect(BATTLEFIELD).toEqual({ widthUd: 30, depthUd: 20 });
    expect(SECTORS).toHaveLength(6);
    expect(SECTORS.map((s) => s.id)).toEqual([
      'P1-left', 'P1-center', 'P1-right', 'P2-left', 'P2-center', 'P2-right',
    ]);
    SECTORS.forEach((s) => {
      expect(s.widthUd).toBe(10);
      expect(s.depthUd).toBe(10);
    });
    expect(SECTORS.reduce((n, s) => n + s.widthUd * s.depthUd, 0)).toBe(30 * 20);
    for (let i = 0; i < SECTORS.length; i++) for (let j = i + 1; j < SECTORS.length; j++) {
      const a = SECTORS[i];
      const b = SECTORS[j];
      const ox = Math.max(0, Math.min(a.xUd + a.widthUd, b.xUd + b.widthUd) - Math.max(a.xUd, b.xUd));
      const oy = Math.max(0, Math.min(a.yUd + a.depthUd, b.yUd + b.depthUd) - Math.max(a.yUd, b.yUd));
      expect(ox * oy).toBe(0);
    }
  });

  test('T3+T4: DEPLOYMENT_ZONE (F129/F126)', () => {
    const { light, other } = DEPLOYMENT_ZONE_STANDARD;
    expect(light).toEqual({ minFlankUd: 0, maxBaseEdgeUd: 7 });
    expect(other).toEqual({ minFlankUd: 4, maxBaseEdgeUd: 5 });
    expect(DEPLOYMENT_ZONE_DIMENSIONS).toEqual({ zoneDepthUd: 10, zoneWidthUd: 30 });
  });

  test('T5+T6: COMMAND_RANGE + REGION_COMPULSORY_MAP (F37/F64)', () => {
    expect(COMMAND_RANGE).toEqual({ ordinary: 4, competent: 6, brilliant: 8 });
    expect('strategist' in COMMAND_RANGE).toBe(false);
    expect(REGION_COMPULSORY_MAP).toEqual({
      Plain: 'field', Forest: 'wood', Mountain: 'steep-hill',
      Desert: 'sand-dune', Steppes: 'gentle-hill',
    });
  });

  test('T7: REGION_AVAILABILITY_MAP — Plain-Quota (F65/Table_Page_74)', () => {
    const p = REGION_AVAILABILITY_MAP.Plain;
    expect(p).toMatchObject({
      field: 4, plantation: 2, marsh: 1, gully: 1, road: 1, village: 1,
      'river-coastal': 1, 'gentle-hill': 1,
    });
    expect(Object.keys(p)).toHaveLength(8);
  });

  test('T7b: REGION_AVAILABILITY_MAP — Mountain Hills (F65/Table_Page_74)', () => {
    const m = REGION_AVAILABILITY_MAP.Mountain;
    expect('hills' in m).toBe(true);
    expect(typeof m.hills).toBe('number');
    expect(m.hills).toBe(4);
    expect('steep-hill' in m).toBe(false);
    expect('gentle-hill' in m).toBe(false);
    expect(REGION_COMPULSORY_MAP.Mountain).toBe('steep-hill');
  });

  test('T7c: REGION_AVAILABILITY_MAP — Steppes Hills (F65/Table_Page_74)', () => {
    const s = REGION_AVAILABILITY_MAP.Steppes;
    expect('hills' in s).toBe(true);
    expect(typeof s.hills).toBe('number');
    expect(s.hills).toBe(4);
    expect('steep-hill' in s).toBe(false);
    expect('gentle-hill' in s).toBe(false);
    expect(REGION_COMPULSORY_MAP.Steppes).toBe('gentle-hill');
    // Regression-Checks: Forest/Desert hills + Plain gentle-hill bleiben korrekt
    const forest = REGION_AVAILABILITY_MAP.Forest;
    expect(forest.hills).toBe(2);
    expect('steep-hill' in forest).toBe(false);
    expect('gentle-hill' in forest).toBe(false);
    const desert = REGION_AVAILABILITY_MAP.Desert;
    expect(desert.hills).toBe(2);
    expect('steep-hill' in desert).toBe(false);
    expect('gentle-hill' in desert).toBe(false);
    const plain = REGION_AVAILABILITY_MAP.Plain;
    expect(plain['gentle-hill']).toBe(1);
    expect('hills' in plain).toBe(false);
  });

  test('T8+T9: TERRAIN_SELECTION_RULES + SNAP_GRID_UD (F66/User)', () => {
    expect(TERRAIN_SELECTION_RULES).toEqual({
      minOptional: 2, maxOptional: 4, maxIdentical: 2, minOnField: 2,
    });
    expect(SNAP_GRID_UD).toBe(0.1);
  });

  test('T10: SETUP_PHASE_ORDER — konsistent mit SETUP_PHASES (F48)', () => {
    expect([...SETUP_PHASE_ORDER]).toEqual([...SETUP_PHASES]);
    expect(SETUP_PHASE_ORDER).toEqual([
      'initiative', 'region', 'terrain-selection', 'terrain-placement',
      'terrain-adjustment', 'camps', 'battle-plans', 'ambush',
      'deployment', 'dismounting', 'complete',
    ]);
  });

  test('T11: Alle Exporte gefroren (readonly)', () => {
    const frozen = [
      BATTLEFIELD, SECTORS, DEPLOYMENT_ZONE_STANDARD, DEPLOYMENT_ZONE_DIMENSIONS,
      COMMAND_RANGE, REGION_COMPULSORY_MAP, REGION_AVAILABILITY_MAP,
      TERRAIN_SELECTION_RULES, SETUP_PHASE_ORDER,
    ];
    frozen.forEach((f) => expect(Object.isFrozen(f)).toBe(true));
  });
});
