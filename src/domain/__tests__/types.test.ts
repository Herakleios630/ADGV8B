import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TROOP_CATEGORIES,
  QUALITY_VALUES,
  CAPABILITY_STATES,
  GAME_PHASES,
  type UnitInstance,
  type AppState,
  type Action,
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

const MANIFEST_FIXTURE = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'placeholder',
    'battle.melee': 'placeholder',
  } as const,
};

const APP_STATE_FIXTURE = {
  lifecycle: {
    phase: 'start',
    subPhase: 0,
    activePlayerId: null,
    turnNumber: 1,
  },
  manifest: MANIFEST_FIXTURE,
  ui: {
    currentScreen: 'foundation-capability-status',
    readOnly: true,
    transientMessage: null,
  },
  players: [],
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
