import { describe, expect, it } from 'vitest';

import { GEOMETRY_TOLERANCE_UD } from '../geometry';
import {
  calculatePoseCorners,
  forwardVector,
  normalizeAngle,
  rightVector,
} from '../facing';

describe('normalizeAngle', () => {
  it('normalisiert Winkel über 360°: normalizeAngle(370) → 10', () => {
    expect(normalizeAngle(370)).toBe(10);
  });

  it('normalisiert negative Winkel: normalizeAngle(-90) → 270', () => {
    expect(normalizeAngle(-90)).toBe(270);
  });

  it('lässt 0° unverändert (Identity)', () => {
    expect(normalizeAngle(0)).toBe(0);
  });

  it('normalisiert exakt 360° → 0', () => {
    expect(normalizeAngle(360)).toBe(0);
  });

  it('normalisiert Mehrfach-Umdrehung: normalizeAngle(720) → 0', () => {
    expect(normalizeAngle(720)).toBe(0);
  });

  it('Ergebnis liegt immer im halboffenen Intervall [0, 360)', () => {
    const results = [normalizeAngle(-540), normalizeAngle(359.9), normalizeAngle(1080)];
    for (const angle of results) {
      expect(angle).toBeGreaterThanOrEqual(0);
      expect(angle).toBeLessThan(360);
    }
  });
});

describe('forwardVector', () => {
  it('0° → (1, 0) — rechts (ADR-006)', () => {
    expect(forwardVector(0).x).toBeCloseTo(1, 9);
    expect(forwardVector(0).y).toBeCloseTo(0, 9);
  });

  it('90° → (0, 1) — unten (ADR-006)', () => {
    expect(forwardVector(90).x).toBeCloseTo(0, 9);
    expect(forwardVector(90).y).toBeCloseTo(1, 9);
  });

  it('180° → (-1, 0) — links', () => {
    expect(forwardVector(180).x).toBeCloseTo(-1, 9);
    expect(forwardVector(180).y).toBeCloseTo(0, 9);
  });

  it('270° → (0, -1) — oben', () => {
    expect(forwardVector(270).x).toBeCloseTo(0, 9);
    expect(forwardVector(270).y).toBeCloseTo(-1, 9);
  });

  it('liefert einen Einheitsvektor (Länge ≈ 1) für beliebige Winkel', () => {
    for (const degrees of [15, 47, 123, 300, 361]) {
      const v = forwardVector(degrees);
      const length = Math.sqrt(v.x * v.x + v.y * v.y);
      expect(Math.abs(length - 1)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
    }
  });
});

describe('rightVector', () => {
  it('0° → (0, 1) — Right-Flanke einer nach rechts blickenden Einheit (ADR-006)', () => {
    expect(rightVector(0).x).toBeCloseTo(0, 9);
    expect(rightVector(0).y).toBeCloseTo(1, 9);
  });

  it('90° → (-1, 0) — Right-Flanke einer nach unten blickenden Einheit (ADR-006)', () => {
    expect(rightVector(90).x).toBeCloseTo(-1, 9);
    expect(rightVector(90).y).toBeCloseTo(0, 9);
  });

  it('180° → (0, -1)', () => {
    expect(rightVector(180).x).toBeCloseTo(0, 9);
    expect(rightVector(180).y).toBeCloseTo(-1, 9);
  });

  it('270° → (1, 0)', () => {
    expect(rightVector(270).x).toBeCloseTo(1, 9);
    expect(rightVector(270).y).toBeCloseTo(0, 9);
  });

  it('steht senkrecht auf forwardVector (Skalarprodukt ≈ 0)', () => {
    for (const degrees of [0, 45, 90, 180, 270]) {
      const f = forwardVector(degrees);
      const r = rightVector(degrees);
      const dot = f.x * r.x + f.y * r.y;
      expect(Math.abs(dot)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
    }
  });

  it('liefert einen Einheitsvektor (Länge ≈ 1)', () => {
    const v = rightVector(123);
    const length = Math.sqrt(v.x * v.x + v.y * v.y);
    expect(Math.abs(length - 1)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
  });
});

describe('calculatePoseCorners', () => {
  it('einfacher Fall: ((0,0), 0°, width 2, depth 1) → 4 korrekte Ecken', () => {
    const corners = calculatePoseCorners(
      { xUd: 0, yUd: 0, facingDegrees: 0 },
      { widthUd: 2, depthUd: 1 }
    );
    expect(corners.frontLeft).toEqual({ x: 0.5, y: -1 });
    expect(corners.frontRight).toEqual({ x: 0.5, y: 1 });
    expect(corners.rearRight).toEqual({ x: -0.5, y: 1 });
    expect(corners.rearLeft).toEqual({ x: -0.5, y: -1 });
  });

  it('versetzt + gedreht: ((5,5), 90°, width 4, depth 2) → 4 korrekte Ecken', () => {
    const corners = calculatePoseCorners(
      { xUd: 5, yUd: 5, facingDegrees: 90 },
      { widthUd: 4, depthUd: 2 }
    );
    expect(corners.frontLeft.x).toBeCloseTo(7, 9);
    expect(corners.frontLeft.y).toBeCloseTo(6, 9);
    expect(corners.frontRight.x).toBeCloseTo(3, 9);
    expect(corners.frontRight.y).toBeCloseTo(6, 9);
    expect(corners.rearRight.x).toBeCloseTo(3, 9);
    expect(corners.rearRight.y).toBeCloseTo(4, 9);
    expect(corners.rearLeft.x).toBeCloseTo(7, 9);
    expect(corners.rearLeft.y).toBeCloseTo(4, 9);
  });

  it('Ecken bilden ein Rechteck: Front-Breite = widthUd, Seiten-Tiefe = depthUd', () => {
    const corners = calculatePoseCorners(
      { xUd: 5, yUd: 5, facingDegrees: 90 },
      { widthUd: 4, depthUd: 2 }
    );
    const frontWidth = Math.hypot(
      corners.frontRight.x - corners.frontLeft.x,
      corners.frontRight.y - corners.frontLeft.y
    );
    const sideDepth = Math.hypot(
      corners.rearLeft.x - corners.frontLeft.x,
      corners.rearLeft.y - corners.frontLeft.y
    );
    expect(Math.abs(frontWidth - 4)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
    expect(Math.abs(sideDepth - 2)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
  });

  it('Ecken bilden ein Rechteck: beide Diagonalen sind gleich lang', () => {
    const corners = calculatePoseCorners(
      { xUd: 5, yUd: 5, facingDegrees: 90 },
      { widthUd: 4, depthUd: 2 }
    );
    const diagonal1 = Math.hypot(
      corners.rearRight.x - corners.frontLeft.x,
      corners.rearRight.y - corners.frontLeft.y
    );
    const diagonal2 = Math.hypot(
      corners.rearLeft.x - corners.frontRight.x,
      corners.rearLeft.y - corners.frontRight.y
    );
    expect(Math.abs(diagonal1 - diagonal2)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
  });

  it('Ecken sind um das Pose-Zentrum zentriert (Mittelpunkt der Diagonalen = Pose)', () => {
    const pose = { xUd: 12.5, yUd: -8.25, facingDegrees: 33 };
    const corners = calculatePoseCorners(pose, { widthUd: 3, depthUd: 4 });
    const centerX = (corners.frontLeft.x + corners.rearRight.x) / 2;
    const centerY = (corners.frontLeft.y + corners.rearRight.y) / 2;
    expect(Math.abs(centerX - pose.xUd)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
    expect(Math.abs(centerY - pose.yUd)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE_UD);
  });

  it('mutiert keine Eingaben (immutable, neue Vektoren)', () => {
    const pose = { xUd: 1, yUd: 2, facingDegrees: 45 };
    const baseProfile = { widthUd: 2, depthUd: 1 };
    const poseBefore = { ...pose };
    const profileBefore = { ...baseProfile };
    calculatePoseCorners(pose, baseProfile);
    expect(pose).toEqual(poseBefore);
    expect(baseProfile).toEqual(profileBefore);
  });
});
