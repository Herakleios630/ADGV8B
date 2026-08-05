/// <reference types="vite/client" />

import type { PrebuiltRoster } from '../../domain/types';
import { POINTS_PER_ARMY, CORPS_PER_ARMY } from '../../constants/standard-200';

// === ROSTER-VALIDIERUNG (Pure Function) ===
/**
 * Validiert ein einzelnes JSON-Objekt gegen die PrebuiltRoster-Regeln.
 * Pure function — kein I/O, kein console.warn, deterministisch.
 * Gibt das validierte PrebuiltRoster zurück oder null bei Fehler.
 *
 * Prüfungen (Reihenfolge = Task-Card-Vorgabe):
 * 1. `schemaVersion === "1.0"`
 * 2. `rosterId` matcht Pattern `roster.{armyListId}.{points}`
 * 3. `points === POINTS_PER_ARMY` (200)
 * 4. `format === "standard-200"`
 * 5. `corps.length === CORPS_PER_ARMY` (3)
 * 6. Genau 1 Commander mit `isCic === true` über alle Corps
 * 7. `pointBreakdown.units + commanders + camp === total` (total validiert gegen `POINTS_PER_ARMY`)
 * 8. Grundlegende Struktur-Prüfung: rosterId, armyListId, armyName, corps, camp, pointBreakdown vorhanden
 *
 * @rule operational.prebuilt-armies.roster-schema
 * @rule operational.standard-200.points-per-army
 */
export function validateRoster(json: unknown): PrebuiltRoster | null {
  if (!json || typeof json !== 'object') return null;
  const r = json as Record<string, unknown>;

  // Check 1: schemaVersion === "1.0"
  if (r.schemaVersion !== '1.0') return null;

  // Check 2: rosterId matches pattern roster.{armyListId}.{points}
  if (typeof r.rosterId !== 'string') return null;
  if (!/^roster\.[\w-]+\.[\d]+$/.test(r.rosterId)) return null;

  // Check 3: points === POINTS_PER_ARMY (200)
  if (r.points !== POINTS_PER_ARMY) return null;

  // Check 4: format === "standard-200"
  if (r.format !== 'standard-200') return null;

  // Check 5: corps[] Array mit length === CORPS_PER_ARMY (3)
  if (!Array.isArray(r.corps) || r.corps.length !== CORPS_PER_ARMY) return null;

  // Check 6: Genau 1× isCic === true über alle Corps
  let cicCount = 0;
  for (const corps of r.corps) {
    if (corps && typeof corps === 'object') {
      const c = corps as Record<string, unknown>;
      const commander = c.commander;
      if (commander && typeof commander === 'object') {
        const cmd = commander as Record<string, unknown>;
        if (cmd.isCic === true) cicCount += 1;
      }
    }
  }
  if (cicCount !== 1) return null;

  // Check 7: pointBreakdown-Konsistenz
  const pb = r.pointBreakdown as Record<string, number> | undefined;
  if (!pb) return null;
  const { units, commanders, camp, total } = pb;
  if (typeof units !== 'number' || typeof commanders !== 'number'
      || typeof camp !== 'number' || total !== POINTS_PER_ARMY) {
    return null;
  }
  if (units + commanders + camp !== total) return null;

  // Check 8: Grundlegende Struktur-Prüfung
  if (typeof r.armyListId !== 'string' || typeof r.armyName !== 'string') return null;
  if (!r.camp || typeof r.camp !== 'object') return null;

  return r as unknown as PrebuiltRoster;
}

// === ROSTER-LOADER (Vite import.meta.glob) ===
/**
 * Lädt alle 6 gültigen Prebuilt-Roster aus `data/prebuilt-armies/`.
 *
 * **Lade-Strategie:**
 * - `import.meta.glob('/data/prebuilt-armies/*.200pt.json', { eager: true })`
 *   → Vite Build-Time-Import, kompatibel mit Browser (dev/build) und vitest (Node + Vite-Transform).
 * - Der Glob `*.200pt.json` matcht NUR Dateien, die AUF `.200pt.json` ENDEN.
 *   `32-phoenicians-of-cyprus.200pt.INVALID.json` endet auf `.INVALID.json`
 *   → wird vom Glob NATÜRLICH AUSGESCHLOSSEN.
 * - DEFENSIV: zusätzlicher Filter `!path.includes('.INVALID.')` als Sicherheit.
 *
 * **Fehlerbehandlung:** KEIN throw. Defekte Roster werden mit `console.warn`
 * gemeldet und übersprungen. Die App bleibt lauffähig.
 *
 * **Rückgabe:** `Object.freeze([...])` — Readonly-Array von `PrebuiltRoster`-Objekten.
 *
 * @rule operational.prebuilt-armies.roster-schema
 * @rule operational.prebuilt-armies.roster-assyrian-200
 * @rule operational.prebuilt-armies.roster-bedouin-200
 * @rule operational.prebuilt-armies.roster-phoenician-200
 * @rule operational.prebuilt-armies.roster-indus-valley-200
 * @rule operational.standard-200.points-per-army
 */
export function loadAllRosters(): readonly PrebuiltRoster[] {
  const rosterModules = import.meta.glob<PrebuiltRoster>(
    '/data/prebuilt-armies/*.200pt.json',
    { eager: true, import: 'default' },
  );

  const rosters: PrebuiltRoster[] = [];

  for (const [path, roster] of Object.entries(rosterModules)) {
    // Defensiver INVALID-Filter (Fallback zum Glob-Ausschluss)
    if (path.includes('.INVALID.')) {
      console.warn(`[roster-loader] Skipping INVALID roster: ${path}`);
      continue;
    }

    const validated = validateRoster(roster);
    if (!validated) {
      console.warn(`[roster-loader] Skipping invalid roster: ${path}`);
      continue;
    }

    rosters.push(validated);
  }

  return Object.freeze(rosters);
}
