// === BATTLEFIELD (ADR-006, Standard 200) ===
/**
 * Spielfeldbreite in Unit Distances (UD).
 * @rule operational.standard-200.battlefield-dimensions
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export const BATTLEFIELD_WIDTH_UD = 30;

/**
 * Spielfeldtiefe in Unit Distances (UD).
 * @rule operational.standard-200.battlefield-dimensions
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export const BATTLEFIELD_DEPTH_UD = 20;

/**
 * Umrechnung: 1 UD = 4 cm.
 * @rule operational.standard-200.battlefield-dimensions
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export const UD_IN_CM = 4;

// === ARMY BUDGET (Standard 200) ===
/**
 * Punkt-Budget einer Standard-200-Armee.
 * @rule operational.standard-200.points-per-army
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export const POINTS_PER_ARMY = 200;

/**
 * Anzahl Corps pro Armee.
 * @rule operational.standard-200.corps-per-army
 * @source specs/01-regelwerk/standard-200.md §project-default
 */
export const CORPS_PER_ARMY = 3;
