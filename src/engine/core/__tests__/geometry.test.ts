import { describe, expect, it } from 'vitest';

import {
  GEOMETRY_TOLERANCE_UD,
  addVectors,
  createVector,
  distance,
  scaleVector,
  vectorLength,
} from '../geometry';

describe('GEOMETRY_TOLERANCE_UD', () => {
  it('ist exakt 1e-9 (ADR-006 §Precision)', () => {
    expect(GEOMETRY_TOLERANCE_UD).toBe(1e-9);
  });
});

describe('createVector', () => {
  it('erstellt Vektor aus x/y-Komponenten', () => {
    expect(createVector(2, -3)).toEqual({ x: 2, y: -3 });
  });
});

describe('addVectors', () => {
  it('addiert (1,2) + (3,4) → (4,6)', () => {
    expect(addVectors(createVector(1, 2), createVector(3, 4))).toEqual({ x: 4, y: 6 });
  });

  it('addiert mit negativen Werten', () => {
    expect(addVectors(createVector(-1, 5), createVector(3, -7))).toEqual({ x: 2, y: -2 });
  });

  it('addiert mit Nullvektor (Identität)', () => {
    expect(addVectors(createVector(2.5, -1.5), createVector(0, 0))).toEqual({ x: 2.5, y: -1.5 });
  });
});

describe('scaleVector', () => {
  it('skaliert (2,3) * 2 → (4,6)', () => {
    expect(scaleVector(createVector(2, 3), 2)).toEqual({ x: 4, y: 6 });
  });

  it('skaliert mit 0 → Nullvektor', () => {
    expect(scaleVector(createVector(7, 4), 0)).toEqual({ x: 0, y: 0 });
  });

  it('skaliert mit 0 und negativer Komponente → Nullvektor (-0-tolerant)', () => {
    const result = scaleVector(createVector(7, -4), 0);
    expect(result.x === 0 && result.y === 0).toBe(true);
  });

  it('skaliert mit negativem Skalar (Richtungsumkehr)', () => {
    expect(scaleVector(createVector(1, 2), -1)).toEqual({ x: -1, y: -2 });
  });
});

describe('vectorLength', () => {
  it('Länge von (3,4) ≈ 5.0', () => {
    expect(vectorLength(createVector(3, 4))).toBeCloseTo(5.0, 9);
  });

  it('Länge von Nullvektor = 0', () => {
    expect(vectorLength(createVector(0, 0))).toBe(0);
  });

  it('Länge ist symmetrisch bezüglich Vorzeichen', () => {
    expect(vectorLength(createVector(-3, -4))).toBeCloseTo(5.0, 9);
  });
});

describe('distance', () => {
  it('Abstand (0,0) → (3,4) ≈ 5.0', () => {
    expect(distance({ xUd: 0, yUd: 0 }, { xUd: 3, yUd: 4 })).toBeCloseTo(5.0, 9);
  });

  it('Abstand identischer Punkte = 0', () => {
    expect(distance({ xUd: 0, yUd: 0 }, { xUd: 0, yUd: 0 })).toBe(0);
  });

  it('Abstand identischer Punkte > 0 (nicht-triviale Koordinaten) = 0', () => {
    expect(distance({ xUd: 12.5, yUd: -8.25 }, { xUd: 12.5, yUd: -8.25 })).toBe(0);
  });

  it('akzeptiert Position-Typ (xUd/yUd) aus domain/types.ts', () => {
    const a: { xUd: number; yUd: number } = { xUd: 1, yUd: 1 };
    const b: { xUd: number; yUd: number } = { xUd: 4, yUd: 5 };
    expect(distance(a, b)).toBeCloseTo(5.0, 9);
  });
});
