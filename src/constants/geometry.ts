// === GEOMETRIE-KONSTANTEN ===
/**
 * Technische Vergleichstoleranz für alle geometrischen Berechnungen (Re-Export aus Engine).
 * @rule operational.geometry.measurement-ud-scale
 * @source architecture/adrs/ADR-006-geometry-coordinate-system.md §Precision
 */
export { GEOMETRY_TOLERANCE_UD } from '../engine/core/geometry';

// === FACING-KONVENTION (ADR-006) ===
/**
 * Facing-Konvention: 0°=rechts, 90°=unten, 180°=links, 270°=oben; positive Rotation im Uhrzeigersinn.
 * @rule operational.geometry.orientation
 * @source architecture/adrs/ADR-006-geometry-coordinate-system.md §Decision
 */
export const FACING_CONVENTION = 'clockwise-0-right-90-down' as const;
