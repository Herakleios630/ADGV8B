import type { PrebuiltRoster, UnitInstance, TroopCategory, Pose, Protection, Cohesion } from '../../domain/types';

// === LOOKUP-TYPES ===

export type BaseTableEntry = {
  readonly category: string;
  readonly baseWidthUd: number;
  readonly baseDepthUd: number;
};

export type ProfileProtCohEntry = {
  readonly typeString: string;
  readonly protection: number;
  readonly cohesion: number;
};

// === CATEGORY → TABLE_PAGE_7 MAPPING ===

/**
 * TroopCategory → Table_Page_7-Category-Name-Mapping.
 * @rule operational.troop-types.type-to-category-mapping
 * @source data/tables/Table_Page_7.json
 */
export const CATEGORY_TO_BASE_MAP: Record<TroopCategory, string> = {
  'LI': 'Light Infantry',
  'LMI': 'Medium Infantry',
  'MI': 'Medium Infantry',
  'HI': 'Heavy Infantry',
  'WWg': 'War Wagons',
  'Art': 'Elephants and Artillery',
  'LH': 'Light Cavalry',
  'Cv': 'Cavalry and Knights',
  'HCh': 'Light and Heavy Chariots',
  'Ct': 'Cataphracts',
  'Kn': 'Cavalry and Knights',
  'SCh': 'Light and Heavy Chariots',
  'El': 'Elephants and Artillery',
};

// === DEFAULT POSE ===

const DEFAULT_POSE: Pose = Object.freeze({ xUd: 0, yUd: 0, facingDegrees: 0 });

// === HELPER ===

function assertProtection(value: number): Protection {
  if (value < 0 || value > 3 || !Number.isInteger(value)) {
    throw new Error(`[roster-resolver] Invalid protection value: ${value}`);
  }
  return value as Protection;
}

function assertCohesion(value: number): Cohesion {
  if (value < 1 || value > 4 || !Number.isInteger(value)) {
    throw new Error(`[roster-resolver] Invalid cohesion value: ${value}`);
  }
  return value as Cohesion;
}

// === RESOLVER ===

/**
 * Expandiert ein PrebuiltRoster in UnitInstance[].
 * Pro unit-Record: `count` → N Instanzen mit stabilen IDs,
 * Protection/Cohesion aus protCohMap, BaseProfile aus baseTable,
 * Default-Pose, maxCohesion === cohesion.
 *
 * Pure function: keine Seiteneffekte, keine DOM-/State-Mutation.
 *
 * @param roster - Das PrebuiltRoster (immutable input)
 * @param baseTable - Table_Page_7-Einträge (readonly)
 * @param protCohMap - Protection/Cohesion-Mapping (readonly)
 * @returns Immutable Array von UnitInstance-Objekten
 *
 * @rule operational.prebuilt-armies.roster-schema
 * @rule operational.troop-types.type-to-category-mapping
 * @source data/profile-protection-cohesion-mapping.json
 * @source data/tables/Table_Page_7.json
 */
export function resolveRosterToUnits(
  roster: PrebuiltRoster,
  baseTable: readonly BaseTableEntry[],
  protCohMap: readonly ProfileProtCohEntry[],
): readonly UnitInstance[] {
  const result: UnitInstance[] = [];

  for (const corps of roster.corps) {
    for (const unit of corps.units) {
      // Protection/Cohesion-Lookup
      const protCoh = protCohMap.find(e => e.typeString === unit.profileType);
      if (!protCoh) {
        throw new Error(
          `[roster-resolver] No Protection/Cohesion mapping for profileType "${unit.profileType}" in roster "${roster.rosterId}"`,
        );
      }

      const protection = assertProtection(protCoh.protection);
      const cohesion = assertCohesion(protCoh.cohesion);

      // BaseTable-Lookup
      const baseCategory = CATEGORY_TO_BASE_MAP[unit.category];
      const baseEntry = baseTable.find(e => e.category === baseCategory);
      if (!baseEntry) {
        throw new Error(
          `[roster-resolver] No BaseProfile mapping for category "${unit.category}" (→ "${baseCategory}") in roster "${roster.rosterId}"`,
        );
      }

      // Expand count → N UnitInstances (1-indexiert, stabile IDs)
      for (let n = 1; n <= unit.count; n++) {
        const instance: UnitInstance = Object.freeze({
          id: `${corps.corpsId}-${unit.entryName}-${n}`,
          category: unit.category,
          type: unit.profileType,
          quality: unit.quality,
          protection,
          cohesion,
          maxCohesion: cohesion,
          pose: DEFAULT_POSE,
          baseProfile: Object.freeze({
            widthUd: baseEntry.baseWidthUd,
            depthUd: baseEntry.baseDepthUd,
          }),
          corpsId: corps.corpsId,
        });
        result.push(instance);
      }
    }
  }

  return Object.freeze(result) as readonly UnitInstance[];
}
