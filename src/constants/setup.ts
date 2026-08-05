// === SETUP-KONSTANTEN (G3a-C) — Battlefield, Sektoren, Deployment, Terrain, Phasen ===
import { BATTLEFIELD_DEPTH_UD, BATTLEFIELD_WIDTH_UD } from './standard-200';
import { SETUP_PHASES, type SetupPhase } from '../domain/types';

/** Spielfeld-Dimensionen in UD (abgeleitet aus standard-200.ts, nicht dupliziert).
 * @rule operational.standard-200.battlefield-dimensions
 * @source standard-200.md §project-default; facts standard-200 (F18) */
export const BATTLEFIELD = Object.freeze({
  widthUd: BATTLEFIELD_WIDTH_UD,
  depthUd: BATTLEFIELD_DEPTH_UD,
} as const);

/** Ein Spielfeld-Sektor (10×10 UD). @rule operational.terrain-and-setup.sectors @source terrain-and-setup.md §sectors (F63) */
export type Sector = {
  readonly id: string;
  readonly xUd: number;
  readonly yUd: number;
  readonly widthUd: 10;
  readonly depthUd: 10;
};

/** Sechs Sektoren à 10×10 UD im 30×20-Raster (P1-Hälfte y 0–10, P2-Hälfte y 10–20).
 * @rule operational.terrain-and-setup.sectors
 * @source terrain-and-setup.md §sectors; facts terrain-and-setup (F63) */
export const SECTORS: readonly Sector[] = Object.freeze([
  { id: 'P1-left', xUd: 0, yUd: 0, widthUd: 10, depthUd: 10 },
  { id: 'P1-center', xUd: 10, yUd: 0, widthUd: 10, depthUd: 10 },
  { id: 'P1-right', xUd: 20, yUd: 0, widthUd: 10, depthUd: 10 },
  { id: 'P2-left', xUd: 0, yUd: 10, widthUd: 10, depthUd: 10 },
  { id: 'P2-center', xUd: 10, yUd: 10, widthUd: 10, depthUd: 10 },
  { id: 'P2-right', xUd: 20, yUd: 10, widthUd: 10, depthUd: 10 },
] as const);

/** Deployment-Zone Standardtisch: Light 0 UD Flanke/≤7 UD Base-Edge, andere ≥4 UD Flanke/≤5 UD Base-Edge.
 * @rule operational.terrain-and-setup.deployment-zone-standard
 * @source terrain-and-setup.md §deployment; facts terrain-and-setup (F129) */
export const DEPLOYMENT_ZONE_STANDARD = Object.freeze({
  light: Object.freeze({ minFlankUd: 0, maxBaseEdgeUd: 7 }),
  other: Object.freeze({ minFlankUd: 4, maxBaseEdgeUd: 5 }),
} as const);

/** Deployment-Zonen-Bounding-Box: Spielerhälfte = 10 UD tief × 30 UD breit ab Base-Edge.
 * @rule operational.setup.deployment-zones
 * @source phase-setup.md §deployment-zones; facts setup (F126) */
export const DEPLOYMENT_ZONE_DIMENSIONS = Object.freeze({
  zoneDepthUd: BATTLEFIELD_DEPTH_UD / 2,
  zoneWidthUd: BATTLEFIELD_WIDTH_UD,
} as const);

/** Command-Range nach Qualität. Strategist nutzt Brilliant-Wert (8 UD) — kein eigener Eintrag.
 * @rule operational.command-and-cp.command-range-values
 * @source command-and-cp.md §command-range; facts command-and-cp (F37) */
export const COMMAND_RANGE = Object.freeze({
  ordinary: 4,
  competent: 6,
  brilliant: 8,
} as const);

/** Compulsory-Terrain je Region (zusätzlich vom Defender platziert).
 * @rule operational.terrain-and-setup.region-compulsory
 * @source terrain-and-setup.md §terrain-selection; Table_Page_73.json; facts terrain-and-setup (F64) */
export const REGION_COMPULSORY_MAP = Object.freeze({
  Plain: 'field',
  Forest: 'wood',
  Mountain: 'steep-hill',
  Desert: 'sand-dune',
  Steppes: 'gentle-hill',
} as const);

/** Terrain-Verfügbarkeit je Region (TerrainKey → maxCount). Klammer-Notation "4 (1)" = Compulsory zählt zum Maximum.
 * @rule operational.terrain-and-setup.region-terrain-availability
 * @source terrain-and-setup.md §terrain-selection; Table_Page_74.json; facts terrain-and-setup (F65) */
export const REGION_AVAILABILITY_MAP = Object.freeze({
  Plain: Object.freeze({
    field: 4, // (1) Compulsory-Field zählt zum Maximum
    plantation: 2,
    marsh: 1,
    gully: 1,
    road: 1,
    village: 1,
    'river-coastal': 1,
    'gentle-hill': 1,
  }),
  Forest: Object.freeze({
    wood: 4, // (1) Compulsory-Wood zählt zum Maximum
    brush: 3,
    marsh: 2,
    gully: 1,
    road: 1,
    village: 1,
    'river-coastal': 1,
    impassable: 1,
    hills: 2, // 2 Hügel (G oder S, Spielerwahl)
  }),
  Mountain: Object.freeze({
    hills: 4, // 4 (1 S) = 4 Hills total (gentle + steep), 1 Compulsory Steep Hill zählt zum Maximum
    brush: 2,
    wood: 2,
    marsh: 1,
    gully: 2,
    road: 1,
    village: 1,
    'river-coastal': 1,
    impassable: 1,
  }),
  Desert: Object.freeze({
    'sand-dune': 4, // (1) Compulsory-Sand-Dune zählt zum Maximum
    hills: 2, // 2 Hügel (G oder S, Spielerwahl)
    brush: 2,
    plantation: 1,
    gully: 1,
    road: 1,
    impassable: 1,
  }),
  Steppes: Object.freeze({
    hills: 4, // 4 (1 G) = 4 Hills total (gentle + steep), 1 Compulsory Gentle Hill zählt zum Maximum
    brush: 3,
    marsh: 1,
    gully: 1,
    road: 1,
    'river-coastal': 1, // "1 River only" — keine Coastal Zone in Steppes
  }),
} as const);

/** Terrain-Selektions-Regeln: 2–4 optionale Stücke, max 2 identisch (inkl. Compulsory), min 2 auf dem Feld.
 * @rule operational.terrain-and-setup.selection-rules
 * @source terrain-and-setup.md §terrain-selection; facts terrain-and-setup (F66) */
export const TERRAIN_SELECTION_RULES = Object.freeze({
  minOptional: 2,
  maxOptional: 4,
  maxIdentical: 2,
  minOnField: 2,
} as const);

/** Snapping-Raster für Deployment-Platzierung in UD. KEINE Regelquelle — reine QoL/Testkonstante.
 * @design User-Entscheidung [0.86](8) */
export const SNAP_GRID_UD = 0.1;

/** Setup-Phasen in fester Reihenfolge (Spiegel der SETUP_PHASES aus domain/types.ts).
 * @rule operational.setup.sequence-order
 * @source phase-setup.md §setup-sequence; facts setup (F48) */
export const SETUP_PHASE_ORDER: readonly SetupPhase[] = Object.freeze([...SETUP_PHASES]);
