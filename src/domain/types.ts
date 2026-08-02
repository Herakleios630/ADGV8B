// === KOORDINATEN & GEOMETRIE ===
/** Position in Unit Distances. @rule operational.geometry.measurement-ud-scale */
export type Position = { readonly xUd: number; readonly yUd: number };

/** Pose = Position + Facing. @rule operational.geometry.orientation */
export type Pose = { readonly xUd: number; readonly yUd: number; readonly facingDegrees: number };

/** Base-Dimensionen in UD. @rule operational.units-and-bases.base-profile-schema */
export type BaseProfile = { readonly widthUd: number; readonly depthUd: number };

// === TROOP TYPES ===
/** 13 Troop-Kategorien als String-Literal-Union. @rule operational.troop-types.categories */
export const TROOP_CATEGORIES = [
  'LI', 'LMI', 'MI', 'HI', 'WWg', 'Art',
  'LH', 'Cv', 'HCh', 'Ct', 'Kn', 'SCh', 'El',
] as const;
export type TroopCategory = (typeof TROOP_CATEGORIES)[number];

/** Qualität. @rule operational.troop-types.quality */
export const QUALITY_VALUES = ['mediocre', 'ordinary', 'elite'] as const;
export type Quality = (typeof QUALITY_VALUES)[number];

/** Protection 0–3. @rule operational.troop-types.protection-table */
export type Protection = 0 | 1 | 2 | 3;

/** Cohesion 1–4. @rule operational.troop-types.cohesion-table */
export type Cohesion = 1 | 2 | 3 | 4;

// === EINHEITEN & ARMEEN ===
export type UnitInstance = {
  readonly id: string;
  readonly category: TroopCategory;
  readonly type: string;           // Anzeige-String (z.B. "Heavy swordsmen")
  readonly quality: Quality;
  readonly protection: Protection;
  readonly cohesion: Cohesion;
  readonly maxCohesion: Cohesion;
  readonly pose: Pose;
  readonly baseProfile: BaseProfile;
  readonly corpsId: string;
};

export type Commander = {
  readonly id: string;
  readonly quality: 'competent' | 'ordinary' | 'brilliant' | 'strategist';
  readonly commandValue: number;
};

export type Camp = {
  readonly id: string;
  readonly type: 'standard' | 'fortified' | 'sacred';
  readonly position: Position;
};

export type Corps = {
  readonly id: string;
  readonly name: string; // 'Left', 'Centre', 'Right'
  readonly commander: Commander;
  readonly units: readonly UnitInstance[];
};

export type Roster = {
  readonly armyId: string;
  readonly armyName: string;
  readonly points: number; // 200
  readonly corps: readonly Corps[];
  readonly camp: Camp;
};

export type Battlefield = {
  readonly widthUd: number;  // 30
  readonly depthUd: number;  // 20
};

// === SPIELZUSTAND ===
export const GAME_PHASES = ['start', 'army-selection', 'setup', 'battle', 'victory'] as const;
export type GamePhase = (typeof GAME_PHASES)[number];

export type LifecyclePosition = {
  readonly phase: GamePhase;
  readonly subPhase: number;
  readonly activePlayerId: string | null;
  readonly turnNumber: number;
};

// === CAPABILITY STATES (ADR-005) ===
export const CAPABILITY_STATES = ['placeholder', 'inspectable', 'available', 'playable'] as const;
export type CapabilityState = (typeof CAPABILITY_STATES)[number];

export type CapabilityEntry = {
  readonly capabilityId: string;
  readonly state: CapabilityState;
  readonly label: string;
  readonly targetGate: string;
};

export type CapabilityManifest = {
  readonly rulesetReleaseId: string;
  readonly capabilities: Record<string, CapabilityState>;
};

// === APP-STATE (ADR-007) ===
export type ScreenId = 'foundation-capability-status' | 'start' | 'army-selection' | 'setup' | 'battle' | 'victory';

export type Player = {
  readonly id: string;
  readonly name: string;
  readonly armyId: string | null;
};

export type AppState = {
  readonly lifecycle: LifecyclePosition;
  readonly manifest: CapabilityManifest;
  readonly ui: {
    readonly currentScreen: ScreenId;
    readonly readOnly: boolean;
    readonly transientMessage: string | null;
  };
  readonly players: readonly Player[];
  readonly game: null; // null bis G2 (Setup)
};

// === ACTIONS (Discriminated Union) ===
export type Action =
  | { readonly type: 'VIEW_CAPABILITY_STATUS' }
  | { readonly type: 'ACTIVATE_CAPABILITY'; readonly capability: string }
  | { readonly type: 'NAVIGATE_TO'; readonly screen: ScreenId }
  | { readonly type: 'DISMISS_TRANSIENT' };

// === ZUKUNFTS-INTERFACES ===
/** Phase-Contract (für G2 Setup-Validierung). @see ADR-001 */
export type PhaseContract = {
  readonly phaseId: string;
  readonly requiredCapability: string;
  readonly transitionGuard: string;
};

/** Basis-Intent (für G2 UseCase-Resolve-Pattern). @see data-flow.md */
export type Intent = {
  readonly type: string;
  readonly payload?: unknown;
};
