import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  SETUP_PHASES,
  type SetupPhase,
  type GameSetupState,
  type TerrainPiece,
  type BattlePlan,
  type AmbushMarker,
  type DeploymentState,
  type DismountingState,
  type AppState,
} from '../types';

const MINIMAL_SETUP_STATE: GameSetupState = {
  phase: 'initiative',
  initiative: { initiativeP1: 0, initiativeP2: 0, diceRollP1: null, diceRollP2: null, winner: null, chosenRole: null, locked: false },
  roles: {},
  region: null,
  terrainPieces: [],
  camps: {},
  battlePlans: {},
  ambushMarkers: [],
  deployment: { deployedCorps: [], boundingBox: null },
  dismounting: {},
  confirmed: { P1: false, P2: false },
};

const TERRAIN_PIECE_FIXTURE = {
  terrainKey: 'field', category: 'Rough', position: { xUd: 15, yUd: 10 },
  dimensions: { widthUd: 2, depthUd: 3 }, rotation: 90, placedBy: 'P1',
} as const satisfies TerrainPiece;

const BATTLE_PLAN_FIXTURE = {
  corpsPositions: { 'corps-left': 'left', 'corps-center': 'center', 'corps-right': 'right' },
  flankMarchEdge: null, ambushCorpsMap: { 'marker-1': 'corps-left' },
} as const satisfies BattlePlan;

const FLANK_MARCH_PLAN_FIXTURE = {
  corpsPositions: { 'corps-left': 'left', 'corps-flank': 'flank-march' },
  flankMarchEdge: 'right', ambushCorpsMap: {},
} as const satisfies BattlePlan;

const AMBUSH_MARKER_FIXTURE = {
  owner: 'P1', position: { xUd: 8, yUd: 12 }, corpsId: 'corps-left', isFake: false,
} as const satisfies AmbushMarker;

const DEPLOYMENT_STATE_FIXTURE = { deployedCorps: [], boundingBox: null } as const satisfies DeploymentState;

const DISMOUNTING_STATE_FIXTURE = { dismountedUnits: {}, confirmed: false } as const satisfies DismountingState;

const APP_STATE_BASE = {
  lifecycle: { phase: 'start', subPhase: 0, activePlayerId: null, turnNumber: 0 },
  manifest: { rulesetReleaseId: 'adg-v4-standard-200-r1', capabilities: {} },
  ui: {
    currentScreen: 'setup', readOnly: false, transientMessage: null,
    filterPeriodP1: null, filterPeriodP2: null, filterSubPeriodP1: null, filterSubPeriodP2: null,
    selectedRosterP1: null, selectedRosterP2: null, confirmedP1: false, confirmedP2: false,
    armyValidation: { status: 'invalid', diagnostics: [] },
  },
  players: [], availableRosters: [],
} as const;

describe('SETUP_PHASES', () => {
  it('hat Länge 11', () => { expect(SETUP_PHASES.length).toBe(11); });
  it('enthält initiative und complete', () => { expect(SETUP_PHASES).toEqual(expect.arrayContaining(['initiative', 'complete'])); });
  it('exakte Reihenfolge', () => {
    expect(SETUP_PHASES).toEqual([
      'initiative', 'region', 'terrain-selection', 'terrain-placement',
      'terrain-adjustment', 'camps', 'battle-plans', 'ambush',
      'deployment', 'dismounting', 'complete',
    ]);
  });
});

describe('GameSetupState', () => {
  it('ist mit minimalem Fixture konstruierbar (satisfies)', () => {
    const state = { ...MINIMAL_SETUP_STATE } satisfies GameSetupState;
    expect(state.phase).toBe('initiative');
  });
  it('enthält alle Sub-States', () => {
    expect(MINIMAL_SETUP_STATE.initiative).toBeDefined();
    expect(MINIMAL_SETUP_STATE.roles).toBeDefined();
    expect(MINIMAL_SETUP_STATE.region).toBeNull();
    expect(MINIMAL_SETUP_STATE.terrainPieces).toEqual([]);
    expect(MINIMAL_SETUP_STATE.camps).toEqual({});
    expect(MINIMAL_SETUP_STATE.battlePlans).toEqual({});
    expect(MINIMAL_SETUP_STATE.ambushMarkers).toEqual([]);
    expect(MINIMAL_SETUP_STATE.deployment).toBeDefined();
    expect(MINIMAL_SETUP_STATE.dismounting).toEqual({});
    expect(MINIMAL_SETUP_STATE.confirmed).toBeDefined();
  });
  it('confirmed ist Record<string, boolean>', () => { expect(MINIMAL_SETUP_STATE.confirmed.P1).toBe(false); });
});

describe('TerrainPiece', () => {
  it('ist mit Pflichtfeldern konstruierbar (satisfies)', () => {
    const piece = { ...TERRAIN_PIECE_FIXTURE } satisfies TerrainPiece;
    expect(piece.terrainKey).toBe('field');
    expect(piece.category).toBe('Rough');
    expect(piece.dimensions.widthUd).toBe(2);
    expect(piece.dimensions.depthUd).toBe(3);
    expect(piece.rotation).toBe(90);
    expect(piece.placedBy).toBe('P1');
  });
  it('position ist {xUd, yUd}', () => {
    expect(TERRAIN_PIECE_FIXTURE.position.xUd).toBeGreaterThanOrEqual(0);
    expect(TERRAIN_PIECE_FIXTURE.position.yUd).toBeGreaterThanOrEqual(0);
  });
});

describe('BattlePlan', () => {
  it('corpsPositions ist Record (satisfies)', () => {
    const plan = { ...BATTLE_PLAN_FIXTURE } satisfies BattlePlan;
    expect(plan.corpsPositions['corps-left']).toBe('left');
  });
  it('Flank-March-Exklusivität: corps-flank NUR unter flank-march', () => {
    const plan = { ...FLANK_MARCH_PLAN_FIXTURE } satisfies BattlePlan;
    expect(plan.corpsPositions['corps-flank']).toBe('flank-march');
    const values = Object.values(plan.corpsPositions);
    expect(values).toEqual(expect.arrayContaining(['flank-march']));
    expect(values.filter((v) => v !== 'flank-march')).toEqual(['left']);
  });
  it('ambushCorpsMap ist Record<string, string>', () => {
    const plan = { ...BATTLE_PLAN_FIXTURE } satisfies BattlePlan;
    expect(plan.ambushCorpsMap['marker-1']).toBe('corps-left');
  });
});

describe('AmbushMarker', () => {
  it('ist mit Pflichtfeldern konstruierbar', () => {
    const marker = { ...AMBUSH_MARKER_FIXTURE } satisfies AmbushMarker;
    expect(marker.owner).toBe('P1');
    expect(marker.position).toEqual({ xUd: 8, yUd: 12 });
    expect(marker.corpsId).toBe('corps-left');
  });
  it('isFake Default = false', () => { expect(AMBUSH_MARKER_FIXTURE.isFake).toBe(false); });
  it('corpsId nullable (PASS_2 vorbereitet)', () => {
    const unassigned: AmbushMarker = { ...AMBUSH_MARKER_FIXTURE, corpsId: null };
    expect(unassigned.corpsId).toBeNull();
  });
});

describe('DeploymentState', () => {
  it('ist mit leerem deployedCorps konstruierbar', () => {
    const state = { ...DEPLOYMENT_STATE_FIXTURE } satisfies DeploymentState;
    expect(state.deployedCorps).toEqual([]);
  });
  it('boundingBox nullable', () => {
    const empty: DeploymentState = { deployedCorps: [], boundingBox: null };
    expect(empty.boundingBox).toBeNull();
    const filled: DeploymentState = {
      deployedCorps: ['corps-left'],
      boundingBox: { minX: 0, minY: 0, maxX: 10, maxY: 8 },
    };
    expect(filled.boundingBox?.maxX).toBe(10);
  });
});

describe('DismountingState', () => {
  it('ist mit leerem dismountedUnits konstruierbar', () => {
    const state = { ...DISMOUNTING_STATE_FIXTURE } satisfies DismountingState;
    expect(state.dismountedUnits).toEqual({});
    expect(state.confirmed).toBe(false);
  });
});

describe('AppState.game', () => {
  it('game: null kompiliert (typecheck)', () => {
    const s: AppState = { ...APP_STATE_BASE, game: null };
    expect(s.game).toBeNull();
  });
  it('game: GameSetupState kompiliert (typecheck)', () => {
    const s: AppState = { ...APP_STATE_BASE, game: MINIMAL_SETUP_STATE };
    expect(s.game).not.toBeNull();
    expect(s.game?.phase).toBe('initiative');
  });
});

describe('SetupPhase Type-Level', () => {
  it('SetupPhase akzeptiert jeden Enum-Wert', () => {
    const phase: SetupPhase = 'deployment';
    expect(phase).toBe('deployment');
  });
});

describe('Code-Konvention', () => {
  it('verwendet kein enum-Keyword in types.ts', () => {
    const filePath = new URL('../types.ts', import.meta.url);
    const fileContent = readFileSync(filePath, 'utf8');
    expect(fileContent).not.toMatch(/\benum\b/);
  });
});
