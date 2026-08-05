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
    readonly filterPeriodP1: string | null;      // Period-Name (G2-V5-A2, war number = effectiveDate.year)
    readonly filterPeriodP2: string | null;
    readonly filterSubPeriodP1: string | null;   // SubPeriod-Name der gewählten Period
    readonly filterSubPeriodP2: string | null;
    readonly selectedRosterP1: string | null;
    readonly selectedRosterP2: string | null;
    readonly confirmedP1: boolean;
    readonly confirmedP2: boolean;
    readonly armyValidation: ArmyValidationStatus;
  };
  readonly players: readonly Player[];
  readonly availableRosters: readonly PrebuiltRoster[];
  readonly game: GameSetupState | null; // null vor START_SETUP, GameSetupState während Setup
};

// === SETUP (G3) ===
/** 11 Setup-Phasen in fester Reihenfolge. @rule operational.setup.sequence-order (F48) @rule operational.standard-200.setup-sequence (F25) */
export const SETUP_PHASES = [
  'initiative', 'region', 'terrain-selection', 'terrain-placement',
  'terrain-adjustment', 'camps', 'battle-plans', 'ambush',
  'deployment', 'dismounting', 'complete',
] as const;
export type SetupPhase = (typeof SETUP_PHASES)[number];

/** Initiative: berechnete Werte (Summe CV/2 + Scouting), Wurf, Gewinner, Rollenwahl. @rule operational.setup.initiative-calculation (F49) @rule operational.setup.initiative-flow (F50) @rule operational.setup.initiative-actions (F51) @rule operational.setup.attacker-defender-roles (F52) */
export type InitiativeState = {
  readonly initiativeP1: number;        // berechneter Wert (Summe CV/2 + Scouting)
  readonly initiativeP2: number;
  readonly diceRollP1: number | null;   // null vor Wurf
  readonly diceRollP2: number | null;
  readonly winner: string | null;       // playerId des Gewinners
  readonly chosenRole: 'attacker' | 'defender' | null;
  readonly locked: boolean;             // true nach ROLL_INITIATIVE + CHOOSE_ROLE
};

/** Platziertes Terrain-Stück. @rule operational.setup.terrain-selection (F56) @rule operational.terrain-and-setup.selection-rules (F66) */
export type TerrainPiece = {
  readonly terrainKey: string;          // z.B. "field", "hill", "wood" — Key aus terrain-region-model.json
  readonly category: string;            // Terrain-Kategorie (z.B. "open", "broken", "rough", "difficult")
  readonly position: Position;          // {xUd, yUd} Mittelpunkt
  readonly dimensions: { readonly widthUd: number; readonly depthUd: number };
  readonly rotation: number;            // degrees (0–359)
  readonly placedBy: string;            // playerId
};

/** Privater Battle-Plan pro Spieler (canonical state). @rule operational.setup.battle-plans (F110) @rule operational.terrain-and-setup.battle-plan (F111) @rule operational.setup.flank-march (F150) */
export type BattlePlan = {
  readonly corpsPositions: Record<string, 'left' | 'center' | 'right' | 'flank-march'>; // corpsId → field
  readonly flankMarchEdge: 'left' | 'right' | null; // nur gesetzt wenn flank-march existiert
  readonly ambushCorpsMap: Record<string, string>;   // markerId → corpsId (PRIVAT)
};

/** Privater Ambush-Marker (canonical state). @rule operational.setup.ambush-marker-placement (F112) @rule operational.hidden-info.ambush-marker-state-fields (F151) @rule operational.hidden-info.ambush-marker-visibility-model (F152) */
export type AmbushMarker = {
  readonly owner: string;               // playerId (PRIVAT — im canonical state)
  readonly position: Position;          // {xUd, yUd} Marker-Footprint-Mittelpunkt
  readonly corpsId: string | null;      // PRIVAT — corpsId (null = kein Corps zugewiesen)
  readonly isFake: boolean;             // PASS_2 vorbereitet (Default: false)
};

/** Deployment-Fortschritt. @rule operational.setup.deployment-zones (F126) @rule operational.setup.deployment-order (F127) @rule operational.setup.deployment-actions (F128) */
export type DeploymentState = {
  readonly deployedCorps: readonly string[];      // corpsIds die bereits deployt wurden
  readonly boundingBox: {                         // nur aus platzierten Einheiten + öffentlichen Objekten
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
  } | null;                                       // null = keine Einheiten platziert
};

/** Dismounting-Entscheidungen eines Spielers. @rule operational.setup.dismounting-rules (F135) */
export type DismountingState = {
  readonly dismountedUnits: Record<string, boolean>; // unitId → true wenn dismounted
  readonly confirmed: boolean;
};

/** Zentraler Setup-State (G3). @rule operational.setup.sequence-order (F48) @rule operational.setup.end-condition (F54) @rule operational.setup.hidden-info-transition (F55) */
export type GameSetupState = {
  readonly phase: SetupPhase;
  readonly initiative: InitiativeState;
  readonly roles: Record<string, 'attacker' | 'defender'>; // playerId → role
  readonly region: string | null;                // gewählte Gameplay-Region (MVP: "Plain")
  readonly terrainPieces: readonly TerrainPiece[];
  readonly camps: Record<string, Camp>;           // playerId → Camp
  readonly battlePlans: Record<string, BattlePlan>; // playerId → BattlePlan (PRIVAT im canonical state!)
  readonly ambushMarkers: readonly AmbushMarker[];  // (PRIVAT im canonical state!)
  readonly deployment: DeploymentState;
  readonly dismounting: Record<string, DismountingState>; // playerId → DismountingState
  readonly confirmed: Record<string, boolean>;    // playerId → true nach CONFIRM_SETUP
};

// === ACTIONS (Discriminated Union) ===
export type Action =
  | { readonly type: 'VIEW_CAPABILITY_STATUS' }
  | { readonly type: 'ACTIVATE_CAPABILITY'; readonly capability: string }
  | { readonly type: 'NAVIGATE_TO'; readonly screen: ScreenId }
  | { readonly type: 'DISMISS_TRANSIENT' }
  | { readonly type: 'LOAD_ROSTERS' }
  | { readonly type: 'SELECT_PERIOD'; readonly playerId: string; readonly period: string }
  | { readonly type: 'SELECT_SUBPERIOD'; readonly playerId: string; readonly subPeriod: string }
  | { readonly type: 'SELECT_ARMY'; readonly playerId: string; readonly rosterId: string }
  | { readonly type: 'CONFIRM_ARMY'; readonly playerId: string }
  | { readonly type: 'START_SETUP' }
  | { readonly type: 'EDIT_ARMY'; readonly playerId: string };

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

// === PREBUILT-ROSTER (G2 — Datenbasis data/prebuilt-armies) ===
/** Einheit aus einem Prebuilt-Katalog-Roster. @source schemas/prebuilt-roster.schema.json v1.0 */
export type PrebuiltUnit = {
  readonly entryName: string;       // 1:1 Katalog-Eintragsname
  readonly profileType: string;     // 1:1 Katalog-Profiltyp
  readonly category: TroopCategory; // aus data/troop-type-category-mapping.json
  readonly quality: Quality;        // 'mediocre' | 'ordinary' | 'elite'
  readonly points: number;          // per-unit, aus Katalog-Profil
  readonly count: number;           // ≥1
};

/** Kommandant eines Prebuilt-Rosters. @source data/tables/Table_Page_81_Top.json */
export type PrebuiltCommander = {
  readonly quality: 'ordinary' | 'competent' | 'brilliant';
  readonly isCic: boolean;
  readonly cost: number;  // 0/3/6 aus Table_Page_81_Top.json
};

/** Feldlager eines Prebuilt-Rosters. @source schemas/prebuilt-roster.schema.json v1.0 */
export type PrebuiltCamp = {
  readonly type: 'standard' | 'fortified' | 'sacred';
  readonly cost: number;
};

/** Korps eines Prebuilt-Rosters (max. 3: left/centre/right). @source specs/01-regelwerk/army-composition.md §corps-composition */
export type PrebuiltCorps = {
  readonly corpsId: 'left' | 'centre' | 'right';
  readonly name: string;
  readonly commander: PrebuiltCommander;
  readonly units: readonly PrebuiltUnit[];
};

/** Roster-Option (Katalog-Auswahl/Umruestung). @source schemas/prebuilt-roster.schema.json v1.0 §rosterOptions.items */
export type RosterOption = {
  readonly mode: 'replace-all' | 'replace-some' | 'upgrade' | 'downgrade' | 'profile-choice' | 'add-support' | 'add-armour' | 'add-stakes'; // Schema required[0]
  readonly sourceEntry?: string;    // Schema sourceEntry (Bedouin/Phoenician real)
  readonly sourcePool?: {           // Schema sourcePool (Assyrian troops[9], Bedouin troops[0]+troops[5] real)
    readonly sourceId?: string;
    readonly entry?: string;
    readonly min?: number;
    readonly max?: number;
  };
  readonly sourceProfile?: { readonly type: string; readonly quality: Quality; readonly points: number }; // Schema sourceProfile (alle 6 Roster real)
  readonly targetProfile: { readonly type: string; readonly quality: Quality; readonly points: number }; // Schema required[1]
  readonly appliedCount: number;    // Schema required[2], minimum 0
  readonly allowedMax?: number | null; // Schema allowedMax, null = unbeschränkt
  readonly pointsDelta: number;     // Schema required[3]
  readonly dateCondition?: { readonly after?: number; readonly from?: number; readonly to?: number } | null; // Schema dateCondition (Assyrian: null; Bedouin: {"after":-1000})
  readonly exclusions?: readonly string[]; // Schema exclusions (leere Arrays real)
  readonly exactSource: string;     // Schema required[4]
};

/** Effektives Datum (BC-Jahr als negative Integer). @source specs/01-regelwerk/army-composition.md §commander-in-chief */
export type EffectiveDate = {
  readonly year: number;         // negative Integer (BC)
  readonly month: number | null;
  readonly day: number | null;
};

/** Prebuilt-Roster aus data/prebuilt-armies (read-only Datenbasis). @source schemas/prebuilt-roster.schema.json v1.0 */
export type PrebuiltRoster = {
  readonly rosterId: string;                    // Pattern roster.{armyListId}.{points}
  readonly armyListId: string;
  readonly armyName: string;
  readonly dateRange: string;
  readonly region: string;
  readonly commandValue: number;
  readonly points: 200;
  readonly format: 'standard-200';
  readonly corps: readonly PrebuiltCorps[];
  readonly camp: PrebuiltCamp;
  readonly pointBreakdown: {
    readonly units: number;
    readonly commanders: number;
    readonly camp: number;
    readonly total: 200;
  };
  readonly sources: readonly { sourceId: string; location?: string; sourceType: string }[];
  readonly effectiveDate?: EffectiveDate;
  readonly rosterOptions?: readonly RosterOption[];
  readonly contractVersion?: string;
  readonly generatedBy?: 'prebuilt' | 'army-builder';
  readonly generatedAt?: string;
  readonly releaseId?: string;
  readonly isReadOnly?: boolean;
};

/** Validierungs-Ergebnis der Armee-Auswahl (G2-C Reducer). @source specs/04-product/capability-states.md §1 */
export type ArmyValidationStatus = {
  readonly status: 'valid' | 'invalid';
  readonly diagnostics: readonly string[];
};
