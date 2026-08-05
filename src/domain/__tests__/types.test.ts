import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CAPABILITY_MANIFEST, createInitialState } from '../../state/game-state';
import {
  TROOP_CATEGORIES,
  QUALITY_VALUES,
  CAPABILITY_STATES,
  GAME_PHASES,
  type UnitInstance,
  type AppState,
  type Action,
  type PrebuiltRoster,
  type RosterOption,
  type EffectiveDate,
} from '../types';

const UNIT_FIXTURE = {
  id: 'u-1',
  category: 'HI',
  type: 'Heavy swordsmen',
  quality: 'ordinary',
  protection: 2,
  cohesion: 4,
  maxCohesion: 4,
  pose: { xUd: 0, yUd: 0, facingDegrees: 0 },
  baseProfile: { widthUd: 1.5, depthUd: 1 },
  corpsId: 'corps-left',
} as const;

const APP_STATE_FIXTURE = {
  lifecycle: {
    phase: 'start',
    subPhase: 0,
    activePlayerId: null,
    turnNumber: 0,
  },
  manifest: {
    rulesetReleaseId: 'adg-v4-standard-200-r1',
    capabilities: { 'start': 'placeholder', 'battle.melee': 'placeholder' } as const,
  },
  ui: {
    currentScreen: 'foundation-capability-status',
    readOnly: true,
    transientMessage: null,
    filterPeriodP1: null,
    filterPeriodP2: null,
    filterSubPeriodP1: null,
    filterSubPeriodP2: null,
    selectedRosterP1: null,
    selectedRosterP2: null,
    confirmedP1: false,
    confirmedP2: false,
    armyValidation: { status: 'invalid', diagnostics: [] },
  },
  players: [],
  availableRosters: [],
  game: null,
} as const;

describe('TROOP_CATEGORIES', () => {
  it('hat Länge 13', () => {
    expect(TROOP_CATEGORIES.length).toBe(13);
  });

  it('enthält alle Foot-Kategorien', () => {
    expect(TROOP_CATEGORIES).toEqual(expect.arrayContaining(['LI', 'LMI', 'MI', 'HI', 'WWg', 'Art']));
  });

  it('enthält alle Mounted-Kategorien', () => {
    expect(TROOP_CATEGORIES).toEqual(expect.arrayContaining(['LH', 'Cv', 'HCh', 'Ct', 'Kn', 'SCh', 'El']));
  });
});

describe('QUALITY_VALUES', () => {
  it('hat Länge 3 und die exakten Werte', () => {
    expect(QUALITY_VALUES).toEqual(['mediocre', 'ordinary', 'elite']);
  });
});

describe('CAPABILITY_STATES', () => {
  it('hat Länge 4', () => {
    expect(CAPABILITY_STATES.length).toBe(4);
  });
});

describe('GAME_PHASES', () => {
  it('hat Länge 5', () => {
    expect(GAME_PHASES.length).toBe(5);
  });
});

describe('UnitInstance', () => {
  it('ist mit allen Pflichtfeldern konstruierbar', () => {
    const unit = { ...UNIT_FIXTURE } satisfies UnitInstance;
    expect(unit.id).toBe('u-1');
    expect(unit.category).toBe('HI');
    expect(unit.pose.facingDegrees).toBe(0);
    expect(unit.baseProfile.widthUd).toBe(1.5);
    expect(unit.corpsId).toBe('corps-left');
  });
});

describe('AppState', () => {
  it('ist mit game:null und readOnly:true konstruierbar', () => {
    const state = { ...APP_STATE_FIXTURE } satisfies AppState;
    expect(state.game).toBeNull();
    expect(state.ui.readOnly).toBe(true);
    expect(state.ui.currentScreen).toBe('foundation-capability-status');
  });
});

describe('Action (Discriminated Union)', () => {
  it('erlaubt VIEW_CAPABILITY_STATUS', () => {
    const action: Action = { type: 'VIEW_CAPABILITY_STATUS' };
    expect(action.type).toBe('VIEW_CAPABILITY_STATUS');
  });

  it('erlaubt ACTIVATE_CAPABILITY mit capability', () => {
    const action: Action = { type: 'ACTIVATE_CAPABILITY', capability: 'battle.melee' };
    expect(action.capability).toBe('battle.melee');
  });

  it('erlaubt NAVIGATE_TO mit screen', () => {
    const action: Action = { type: 'NAVIGATE_TO', screen: 'start' };
    expect(action.screen).toBe('start');
  });

  it('erlaubt DISMISS_TRANSIENT', () => {
    const action: Action = { type: 'DISMISS_TRANSIENT' };
    expect(action.type).toBe('DISMISS_TRANSIENT');
  });
});

describe('Code-Konvention', () => {
  it('verwendet kein enum-Keyword in types.ts', () => {
    const filePath = new URL('../types.ts', import.meta.url);
    const fileContent = readFileSync(filePath, 'utf8');
    expect(fileContent).not.toMatch(/\benum\b/);
  });
});

// === G2-A: Prebuilt-Roster-Typen ===
const ASSYRIAN_ROSTER = {
  rosterId: 'roster.assyrian.200', armyListId: 'assyrian', armyName: 'Assyrian',
  dateRange: '745-600 BC', region: 'Mesopotamia', commandValue: 4,
  points: 200, format: 'standard-200',
  corps: [
    { corpsId: 'left', name: 'Left', commander: { quality: 'ordinary', isCic: false, cost: 0 }, units: [{ entryName: 'Heavy chariots', profileType: 'Chariot', category: 'HCh', quality: 'elite', points: 30, count: 1 }] },
    { corpsId: 'centre', name: 'Centre', commander: { quality: 'brilliant', isCic: true, cost: 6 }, units: [{ entryName: 'Heavy swordsmen', profileType: 'Infantry', category: 'HI', quality: 'ordinary', points: 10, count: 4 }] },
    { corpsId: 'right', name: 'Right', commander: { quality: 'competent', isCic: false, cost: 3 }, units: [{ entryName: 'Skirmishers', profileType: 'LI', category: 'LI', quality: 'mediocre', points: 4, count: 2 }] },
  ],
  camp: { type: 'standard', cost: 0 }, pointBreakdown: { units: 148, commanders: 9, camp: 0, total: 200 }, sources: [{ sourceId: 'data/tables/Table_Page_81_Top.json', sourceType: 'table' }],
} as const satisfies PrebuiltRoster;

describe('PrebuiltRoster', () => {
  it('ist mit Assyrian-Daten konstruierbar (satisfies: alle Pflichtfelder)', () => {
    expect(ASSYRIAN_ROSTER.points).toBe(200);
    expect(ASSYRIAN_ROSTER.corps).toHaveLength(3);
  });
});
describe('RosterOption', () => {
  it('akzeptiert appliedCount 0 und 4 (schema-konform)', () => {
    const unused: RosterOption = { mode: 'upgrade', targetProfile: { type: 'Heavy chariot impact', quality: 'elite', points: 13 }, appliedCount: 0, allowedMax: 4, pointsDelta: 2, dateCondition: null, exclusions: [], exactSource: 'data/army-lists/09-assyrian-empire-sargonid.json troops[0].abilities[0]' };
    const bulk: RosterOption = { mode: 'add-support', targetProfile: { type: 'Medium swordsmen', quality: 'elite', points: 9 }, appliedCount: 4, allowedMax: null, pointsDelta: 1, dateCondition: null, exclusions: [], exactSource: 'data/army-lists/09-assyrian-empire-sargonid.json troops[4].abilities[0]' };
    expect([unused.appliedCount, bulk.appliedCount]).toEqual([0, 4]);
    expect(bulk.allowedMax).toBeNull();
  });
});
describe('EffectiveDate', () => {
  it('akzeptiert BC-Jahr negativ, month/day nullable', () => {
    const date: EffectiveDate = { year: -745, month: null, day: null };
    expect(date.year).toBe(-745);
    expect([date.month, date.day]).toEqual([null, null]);
  });
});
describe('Action G2-Erweiterung', () => {
  it('erlaubt SELECT_ARMY, CONFIRM_ARMY, START_SETUP', () => {
    const select: Action = { type: 'SELECT_ARMY', playerId: 'P1', rosterId: 'roster.assyrian.200' };
    const confirm: Action = { type: 'CONFIRM_ARMY', playerId: 'P1' };
    const setup: Action = { type: 'START_SETUP' };
    expect(select.rosterId).toBe('roster.assyrian.200');
    expect(confirm.playerId).toBe('P1');
    expect(setup.type).toBe('START_SETUP');
  });
});
describe('CAPABILITY_MANIFEST (G2-A)', () => {
  it('army-selection ist playable', () => {
    expect(CAPABILITY_MANIFEST.capabilities['army-selection']).toBe('playable');
  });
});
describe('createInitialState (G2-A)', () => {
  it('gibt 2 Players mit armyId:null, leere Roster-Liste, selectedRosterP1 null', () => {
    const state = createInitialState();
    expect(state.players.map((p) => p.armyId)).toEqual([null, null]);
    expect(state.availableRosters).toEqual([]);
    expect(state.ui.selectedRosterP1).toBeNull();
  });
});
