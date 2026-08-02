// === G0-C-K: Regel-Konstanten — Unit-Tests ===
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  BATTLEFIELD_WIDTH_UD,
  BATTLEFIELD_DEPTH_UD,
  UD_IN_CM,
  POINTS_PER_ARMY,
  CORPS_PER_ARMY,
  TROOP_CATEGORY_LABELS,
  CATEGORY_PROTECTION,
  CATEGORY_COHESION,
  GEOMETRY_TOLERANCE_UD,
  FACING_CONVENTION,
} from '../index';
import { TROOP_CATEGORIES } from '../../domain/types';

const constantsDir = join(process.cwd(), 'src', 'constants');

const EXPORTS_BY_FILE: Record<string, string[]> = {
  'standard-200.ts': [
    'BATTLEFIELD_WIDTH_UD',
    'BATTLEFIELD_DEPTH_UD',
    'UD_IN_CM',
    'POINTS_PER_ARMY',
    'CORPS_PER_ARMY',
  ],
  'troop-types.ts': ['TROOP_CATEGORY_LABELS', 'CATEGORY_PROTECTION', 'CATEGORY_COHESION'],
  'geometry.ts': ['GEOMETRY_TOLERANCE_UD', 'FACING_CONVENTION'],
};

/** Prüft, ob ein Export ein @rule-Tag im direkt davorstehenden JSDoc hat. */
function exportHasRule(fileName: string, exportName: string): boolean {
  const content = readFileSync(join(constantsDir, fileName), 'utf-8');
  const escaped = exportName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `/\\*\\*[\\s\\S]*?\\*\\/\\s*export\\s+(?:const\\s+${escaped}\\b|\\{\\s*${escaped}\\s*\\})`,
    'm'
  );
  const match = content.match(pattern);
  return match !== null && /@rule/.test(match[0]);
}

describe('G0-C-K: Regel-Konstanten', () => {
  test('Test 1: Alle Konstanten-Exports haben @rule JSDoc', () => {
    for (const [file, names] of Object.entries(EXPORTS_BY_FILE)) {
      for (const name of names) {
        expect(exportHasRule(file, name), `${file}: ${name} fehlt @rule im JSDoc`).toBe(true);
      }
    }
  });

  test('Test 2: BATTLEFIELD_WIDTH_UD === 30, BATTLEFIELD_DEPTH_UD === 20, UD_IN_CM === 4', () => {
    expect(BATTLEFIELD_WIDTH_UD).toBe(30);
    expect(BATTLEFIELD_DEPTH_UD).toBe(20);
    expect(UD_IN_CM).toBe(4);
  });

  test('Test 3: POINTS_PER_ARMY === 200, CORPS_PER_ARMY === 3', () => {
    expect(POINTS_PER_ARMY).toBe(200);
    expect(CORPS_PER_ARMY).toBe(3);
  });

  test('Test 4: TROOP_CATEGORY_LABELS hat 13 Einträge, Keys entsprechen TROOP_CATEGORIES', () => {
    expect(Object.keys(TROOP_CATEGORY_LABELS)).toHaveLength(13);
    expect([...Object.keys(TROOP_CATEGORY_LABELS)].sort()).toEqual([...TROOP_CATEGORIES].sort());
  });

  test('Test 5: CATEGORY_PROTECTION — 13 Einträge, alle Werte in [0,3]', () => {
    expect(Object.keys(CATEGORY_PROTECTION)).toHaveLength(13);
    const values = Object.values(CATEGORY_PROTECTION);
    expect(values.every((v) => v >= 0 && v <= 3)).toBe(true);
  });

  test('Test 6: CATEGORY_COHESION — 13 Einträge, alle Werte in [1,4]', () => {
    expect(Object.keys(CATEGORY_COHESION)).toHaveLength(13);
    const values = Object.values(CATEGORY_COHESION);
    expect(values.every((v) => v >= 1 && v <= 4)).toBe(true);
  });

  test('Zusatz: GEOMETRY_TOLERANCE_UD re-exportiert Engine-Wert, FACING_CONVENTION ist Konvention', () => {
    expect(GEOMETRY_TOLERANCE_UD).toBe(1e-9);
    expect(FACING_CONVENTION).toBe('clockwise-0-right-90-down');
  });
});
