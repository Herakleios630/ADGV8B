// === GEOMETRIE-KONSTANTEN (ADR-006 §Precision) ===
/**
 * Technische Vergleichstoleranz für alle geometrischen Berechnungen.
 * Keine Spielregel-Distanz — nur Vergleichs-Epsilon.
 * @rule operational.geometry.measurement-ud-scale
 */
export const GEOMETRY_TOLERANCE_UD = 1e-9;

// === VEKTOR-TYP ===
export type Vector = { readonly x: number; readonly y: number };

// === VEKTOR-MATH ===
/**
 * Erstellt einen Vektor aus x/y-Komponenten.
 * @source ADR-006 §Decision
 */
export function createVector(x: number, y: number): Vector {
  return { x, y };
}

/**
 * Komponentenweise Vektor-Addition: a + b.
 * @source ADR-006 §Decision
 */
export function addVectors(a: Vector, b: Vector): Vector {
  return { x: a.x + b.x, y: a.y + b.y };
}

/**
 * Skalarmultiplikation: v * scalar.
 * @source ADR-006 §Decision
 */
export function scaleVector(v: Vector, scalar: number): Vector {
  return { x: v.x * scalar, y: v.y * scalar };
}

/**
 * Euklidische Länge: sqrt(x² + y²).
 * @source ADR-006 §Decision
 */
export function vectorLength(v: Vector): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

// === DISTANZ ===
/**
 * Abstand zwischen zwei Positionen in Unit Distances.
 * Nimmt bewusst `{ xUd, yUd }` (kompatibel mit Position/Pose aus domain/types.ts),
 * implementiert intern über vectorLength.
 * @source ADR-006 §Decision
 */
export function distance(
  a: { xUd: number; yUd: number },
  b: { xUd: number; yUd: number }
): number {
  return vectorLength(createVector(b.xUd - a.xUd, b.yUd - a.yUd));
}
