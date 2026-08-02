// === TROOP-TYPES-KONSTANTEN (Standard 200) ===
import type { Cohesion, Protection, TroopCategory } from '../domain/types';

// === LABELS (human-readable names) ===
/**
 * Human-readable Kategorienamen für die UI-Anzeige.
 * @rule operational.troop-types.categories
 * @source specs/01-regelwerk/troop-types.md §category
 */
export const TROOP_CATEGORY_LABELS: Record<TroopCategory, string> = {
  LI: 'Light Infantry',
  LMI: 'Light Medium Infantry',
  MI: 'Medium Infantry',
  HI: 'Heavy Infantry',
  WWg: 'War Wagons',
  Art: 'Artillery',
  LH: 'Light Cavalry',
  Cv: 'Cavalry',
  HCh: 'Heavy Chariots',
  Ct: 'Cataphracts',
  Kn: 'Knights',
  SCh: 'Scythed Chariots',
  El: 'Elephants',
};

// === PROTECTION (per category) ===
/**
 * Basis-Protection pro Kategorie (kanonischer Subtyp, OHNE Armour-Ability).
 * Bracketed values [n] in Table_Page_22 inkludieren Armour — G0 nutzt den Basiswert.
 * @rule operational.troop-types.protection-table
 * @source data/tables/Table_Page_22.json
 */
export const CATEGORY_PROTECTION: Record<TroopCategory, Protection> = {
  LI: 1,
  LMI: 1,
  MI: 1,
  HI: 1,
  WWg: 2,
  Art: 1,
  LH: 1,
  Cv: 0,
  HCh: 1,
  Ct: 2,
  Kn: 1,
  SCh: 0,
  El: 0,
};

// === COHESION (per category) ===
/**
 * Max-Cohesion pro Kategorie (kanonischer Subtyp).
 * HI-Levies haben cohesion=3 (Abweichung vom HI-Standard=4). G0 verwendet den
 * Standard-HI-Wert (4). Subtyp-spezifische Abweichungen kommen in späteren Gates.
 * @rule operational.troop-types.cohesion-table
 * @source data/tables/Table_Page_22.json
 */
export const CATEGORY_COHESION: Record<TroopCategory, Cohesion> = {
  LI: 2,
  LMI: 3,
  MI: 3,
  HI: 4,
  WWg: 4,
  Art: 2,
  LH: 2,
  Cv: 3,
  HCh: 3,
  Ct: 3,
  Kn: 3,
  SCh: 1,
  El: 3,
};
