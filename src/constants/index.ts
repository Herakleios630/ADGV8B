// === BARREL: Regel-Konstanten (Standard 200) ===
// Re-exportiert alle Konstanten aus den Submodulen. Keine eigenen Deklarationen.
export {
  BATTLEFIELD_WIDTH_UD,
  BATTLEFIELD_DEPTH_UD,
  UD_IN_CM,
  POINTS_PER_ARMY,
  CORPS_PER_ARMY,
} from './standard-200';

export {
  TROOP_CATEGORY_LABELS,
  CATEGORY_PROTECTION,
  CATEGORY_COHESION,
} from './troop-types';

export {
  GEOMETRY_TOLERANCE_UD,
  FACING_CONVENTION,
} from './geometry';
// Re-Export Period/SubPeriod-Modell (G2-V5-A1)
export { PERIODS, SUB_PERIODS, ROSTER_PERIOD_MAP, type PeriodName } from './period-model';
