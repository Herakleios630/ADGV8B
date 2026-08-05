import { describe, expect, it } from 'vitest';
import { type RosterOption } from '../types';

const MODES = ['replace-all', 'replace-some', 'upgrade', 'downgrade', 'profile-choice', 'add-support', 'add-armour', 'add-stakes'] as const;
type Mode = (typeof MODES)[number];

function baseOption(mode: Mode) {
  return {
    mode,
    targetProfile: { type: 'Heavy swordsmen', quality: 'elite', points: 10 },
    appliedCount: 0,
    pointsDelta: 2,
    exactSource: 'data/army-lists/09-assyrian-empire-sargonid.json troops[0].abilities[0]',
  } as const;
}

describe('RosterOption mode-Werte', () => {
  it('akzeptiert alle 8 mode-Werte', () => {
    const accepted = MODES.map((mode) => baseOption(mode)) satisfies readonly RosterOption[];
    expect(accepted.map((o) => o.mode)).toEqual([...MODES]);
  });
});

describe('RosterOption Pflichtfelder', () => {
  it('akzeptiert nur Pflichtfelder (mode, targetProfile, appliedCount, pointsDelta, exactSource)', () => {
    const opt = {
      mode: 'upgrade',
      targetProfile: { type: 'Heavy chariot impact', quality: 'ordinary', points: 13 },
      appliedCount: 0,
      pointsDelta: 2,
      exactSource: 'data/army-lists/09-assyrian-empire-sargonid.json troops[0].abilities[0]',
    } as const satisfies RosterOption;
    expect(opt.mode).toBe('upgrade');
    expect(opt.targetProfile.points).toBe(13);
  });
});

describe('RosterOption optionale Felder', () => {
  it('akzeptiert sourceEntry, sourcePool, sourceProfile und exclusions', () => {
    const opt = {
      mode: 'replace-some',
      sourceEntry: 'Warriors on foot',
      sourcePool: { sourceId: 'data/army-lists/17-ancient-bedouin.json', entry: 'troops[0]', min: 8, max: 32 },
      sourceProfile: { type: 'Javelinmen', quality: 'ordinary', points: 7 },
      targetProfile: { type: 'Medium camelry', quality: 'ordinary', points: 8 },
      appliedCount: 4,
      allowedMax: 16,
      pointsDelta: 1,
      dateCondition: { after: -1000 },
      exclusions: ['Light infantry bow'],
      exactSource: 'data/army-lists/17-ancient-bedouin.json troops[0]+troops[5], options[0]',
    } as const satisfies RosterOption;
    expect(opt.sourceEntry).toBe('Warriors on foot');
    expect(opt.sourcePool?.max).toBe(32);
    expect(opt.sourceProfile?.quality).toBe('ordinary');
    expect(opt.exclusions).toContain('Light infantry bow');
  });
});

describe('RosterOption dateCondition-Varianten', () => {
  it('akzeptiert null, { after: -900 } und { from: -745, to: -609 }', () => {
    const none = { ...baseOption('profile-choice'), dateCondition: null } as const satisfies RosterOption;
    const after = { ...baseOption('profile-choice'), dateCondition: { after: -900 } } as const satisfies RosterOption;
    const range = { ...baseOption('profile-choice'), dateCondition: { from: -745, to: -609 } } as const satisfies RosterOption;
    expect(none.dateCondition).toBeNull();
    expect(after.dateCondition).toEqual({ after: -900 });
    expect(range.dateCondition).toEqual({ from: -745, to: -609 });
  });
});

describe('RosterOption allowedMax-Varianten', () => {
  it('akzeptiert null (unbeschränkt) und 4 (limitiert)', () => {
    const unlimited = { ...baseOption('add-support'), allowedMax: null } as const satisfies RosterOption;
    const limited = { ...baseOption('add-support'), allowedMax: 4 } as const satisfies RosterOption;
    expect(unlimited.allowedMax).toBeNull();
    expect(limited.allowedMax).toBe(4);
  });
});

describe('RosterOption exclusions-Varianten', () => {
  it("akzeptiert leeres Array und benannte Exclusions", () => {
    const empty = { ...baseOption('downgrade'), exclusions: [] } as const satisfies RosterOption;
    const named = { ...baseOption('downgrade'), exclusions: ['Bowmen', 'Javelinmen'] } as const satisfies RosterOption;
    expect(empty.exclusions).toEqual([]);
    expect(named.exclusions).toEqual(['Bowmen', 'Javelinmen']);
  });
});

describe('RosterOption Quality-Literal', () => {
  it('typiert quality als Quality-Literal, nicht als string', () => {
    const opt = {
      ...baseOption('profile-choice'),
      sourceProfile: { type: 'Medium cavalry bow', quality: 'ordinary', points: 9 },
    } as const satisfies RosterOption;
    const srcQuality: 'ordinary' = opt.sourceProfile.quality;
    const tgtQuality: 'elite' = opt.targetProfile.quality;
    expect([srcQuality, tgtQuality]).toEqual(['ordinary', 'elite']);
  });
});

describe('RosterOption reale JSON-Struktur', () => {
  it('bildet Assyrian-JSON ab (sourceProfile, dateCondition null, allowedMax 4)', () => {
    const assyrian = {
      mode: 'upgrade',
      sourceProfile: { type: 'Heavy chariot impact', quality: 'ordinary', points: 11 },
      targetProfile: { type: 'Heavy chariot impact', quality: 'elite', points: 13 },
      appliedCount: 0,
      allowedMax: 4,
      pointsDelta: 2,
      dateCondition: null,
      exclusions: [],
      exactSource: 'data/army-lists/09-assyrian-empire-sargonid.json troops[0].abilities[0]',
    } as const satisfies RosterOption;
    expect(assyrian.allowedMax).toBe(4);
    expect(assyrian.dateCondition).toBeNull();
  });

  it('bildet Bedouin-JSON ab (sourceEntry, sourcePool, dateCondition {after:-1000})', () => {
    const bedouin = {
      mode: 'replace-some',
      sourceEntry: 'Warriors on foot',
      sourcePool: { min: 8, max: 32 },
      sourceProfile: { type: 'Javelinmen', quality: 'ordinary', points: 7 },
      targetProfile: { type: 'Medium camelry', quality: 'ordinary', points: 8 },
      appliedCount: 4,
      allowedMax: 16,
      pointsDelta: 1,
      dateCondition: { after: -1000 },
      exclusions: [],
      exactSource: 'data/army-lists/17-ancient-bedouin.json troops[0]+troops[5], options[0]',
    } as const satisfies RosterOption;
    expect(bedouin.dateCondition).toEqual({ after: -1000 });
  });
});
