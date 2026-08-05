import { expect, it } from 'vitest';

import { resolveRosterToUnits } from '../roster-resolver';
import type { BaseTableEntry, ProfileProtCohEntry } from '../roster-resolver';
import { loadAllRosters } from '../../army/roster-loader';
import tablePage7Raw from '../../../../data/tables/Table_Page_7.json';
import protCohMappingRaw from '../../../../data/profile-protection-cohesion-mapping.json';

const baseTable: readonly BaseTableEntry[] = (tablePage7Raw as { data: { category: string; baseWidthUd: number; baseDepthUd: number }[] }).data;
const protCohMap: readonly ProfileProtCohEntry[] = (protCohMappingRaw as { entries: ProfileProtCohEntry[] }).entries;

function findRoster(id: string) {
  const r = loadAllRosters().find(r => r.rosterId === id);
  if (!r) throw new Error(`Roster not found: ${id}`);
  return r;
}

const assyrian    = findRoster('roster.09-assyrian-empire-sargonid.200');
const bedouin     = findRoster('roster.17-ancient-bedouin.200');
const indusValley = findRoster('roster.34-indus-valley.200');
const phEarly     = findRoster('roster.32-phoenicians-of-cyprus-early.200');
const phMiddle    = findRoster('roster.32-phoenicians-of-cyprus-middle.200');
const phLate      = findRoster('roster.32-phoenicians-of-cyprus-late.200');
const ALL         = [assyrian, bedouin, indusValley, phEarly, phMiddle, phLate];
const COUNTS: Record<string, number> = {
  'roster.09-assyrian-empire-sargonid.200': 27,
  'roster.17-ancient-bedouin.200': 31, 'roster.34-indus-valley.200': 30,
  'roster.32-phoenicians-of-cyprus-early.200': 29, 'roster.32-phoenicians-of-cyprus-middle.200': 29,
  'roster.32-phoenicians-of-cyprus-late.200': 29,
};

it('1. Assyrian → 27 UnitInstances (corps: left 5, centre 10, right 12)', () => {
  const units = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  expect(units).toHaveLength(27);
  const bc = { left: 0, centre: 0, right: 0 };
  for (const u of units) bc[u.corpsId as keyof typeof bc]++;
  expect(bc).toEqual({ left: 5, centre: 10, right: 12 });
});

it('2. IDs: Pattern {corpsId}-{entryName}-{n} (1-indexiert), stabil, Leerzeichen erhalten', () => {
  const a = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  const b = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  for (let i = 0; i < a.length; i++) {
    expect(a[i].id).toBe(b[i].id);
    expect(a[i].id).toMatch(new RegExp(`^${a[i].corpsId}-.+-(\\d+)$`));
  }
  const cHI = a.filter(u => u.corpsId === 'centre' && u.type === 'Heavy swordsmen');
  expect(cHI).toHaveLength(6);
  expect(cHI[0].id).toBe('centre-Line infantry-1');
  expect(cHI[5].id).toBe('centre-Line infantry-6');
  expect(a.find(u => u.type === 'Heavy chariot impact')!.id).toBe('left-Chariots with 4 horses-1');
});

it('3. Protection via protCohMap: Heavy swordsmen→1, Bowmen→0', () => {
  const u = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  expect(u.find(x => x.type === 'Heavy swordsmen')!.protection).toBe(1);
  expect(u.find(x => x.type === 'Bowmen')!.protection).toBe(0);
});

it('4. Cohesion via protCohMap: Heavy swordsmen→4, Light cavalry bow→2', () => {
  const u = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  expect(u.find(x => x.type === 'Heavy swordsmen')!.cohesion).toBe(4);
  expect(u.find(x => x.type === 'Light cavalry bow')!.cohesion).toBe(2);
});

it('5. BaseProfile via Table_Page_7: HI→1.0×0.75 MI→1.0×1.0 LI→1.0×0.5 HCh→1.0×1.0 LH→1.0×0.75 El→1.0×1.0', () => {
  const a = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  expect(a.find(u => u.category === 'HI')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 0.75 });
  expect(a.find(u => u.category === 'MI')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 1.0 });
  expect(a.find(u => u.category === 'LI')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 0.5 });
  expect(a.find(u => u.category === 'HCh')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 1.0 });
  expect(a.find(u => u.category === 'LH')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 0.75 });
  const iv = resolveRosterToUnits(indusValley, baseTable, protCohMap);
  expect(iv.find(u => u.category === 'El')!.baseProfile).toEqual({ widthUd: 1.0, depthUd: 1.0 });
});

it('6. maxCohesion === cohesion für alle UnitInstances', () => {
  for (const u of resolveRosterToUnits(assyrian, baseTable, protCohMap)) expect(u.maxCohesion).toBe(u.cohesion);
});

it('7. Default-Pose = {xUd:0, yUd:0, facingDegrees:0} für alle', () => {
  for (const u of resolveRosterToUnits(assyrian, baseTable, protCohMap))
    expect(u.pose).toEqual({ xUd: 0, yUd: 0, facingDegrees: 0 });
});

it('8. Alle 6 Roster resolven ohne Crash, korrekte Unit-Counts (27/31/30/29/29/29)', () => {
  for (const r of ALL) {
    const units = resolveRosterToUnits(r, baseTable, protCohMap);
    expect(units).toHaveLength(COUNTS[r.rosterId]);
    for (const u of units) expect(u.id).toMatch(new RegExp(`^${u.corpsId}-.+-(\\d+)$`));
  }
});

it('9. Vollständige profileType-Abdeckung — Lookup-Miss wirft Error', () => {
  for (const r of ALL) expect(() => resolveRosterToUnits(r, baseTable, protCohMap)).not.toThrow();
  const badMap: readonly ProfileProtCohEntry[] = [{ typeString: 'Heavy swordsmen', protection: 1, cohesion: 4 }];
  expect(() => resolveRosterToUnits(assyrian, baseTable, badMap))
    .toThrow(/No Protection\/Cohesion mapping for profileType.*Heavy chariot impact.*roster.09/);
});

it('10. count expandiert: centre 6×HI→"centre-Line infantry-1"…"-6", left 2×HCh→"left-Chariots with 4 horses-1","…-2"', () => {
  const u = resolveRosterToUnits(assyrian, baseTable, protCohMap);
  const hi = u.filter(x => x.corpsId === 'centre' && x.category === 'HI');
  expect(hi).toHaveLength(6);
  expect(hi[0].id).toBe('centre-Line infantry-1');
  expect(hi[5].id).toBe('centre-Line infantry-6');
  const hch = u.filter(x => x.corpsId === 'left' && x.category === 'HCh');
  expect(hch).toHaveLength(2);
  expect(hch[0].id).toBe('left-Chariots with 4 horses-1');
  expect(hch[1].id).toBe('left-Chariots with 4 horses-2');
});
