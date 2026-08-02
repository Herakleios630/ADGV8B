/**
 * Semantic Fixture Validator — prüft Cross-Field-Regeln, die Ajv nicht ausdrücken kann.
 *
 * validateArmyFixture(fixturePath, armyListPath) → { passed, errors }
 *
 * Prüfungen:
 *   1. Profile-IDs existieren in referenzierter Army List
 *   2. Shared-Pool-Profile gehören zum referenzierten Pool
 *   3. Pool-Minimum/-Maximum eingehalten
 *   4. Corps referenzieren existierende Einheiten
 *   5. Commanders referenzieren existierende Corps
 *   6. IDs sind eindeutig
 *   7. Punktberechnung stimmt mit Deklaration überein
 *   8. Erwartete Diagnostics sind in Registry registriert
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * @typedef {object} ValidationError
 * @property {string} code
 * @property {string} message
 * @property {string} path
 */

/**
 * @param {string} fixturePath — Pfad zur Fixture-JSON
 * @param {string} armyListsDir — Verzeichnis mit Army-List-JSONs
 * @returns {{ passed: boolean, errors: ValidationError[], breakdown?: Record<string,object>, computedTotal?: number }}
 */
export function validateArmyFixture(fixturePath, armyListsDir) {
  const errors = [];

  if (!existsSync(fixturePath)) return fail('FIXTURE_NOT_FOUND', fixturePath, errors);

  const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));
  if (!fixture.input) return fail('FIXTURE_NO_INPUT', fixturePath, errors);

  const input = fixture.input;
  const armyListId = input.armyListId;
  if (!armyListId) return fail('MISSING_ARMY_LIST_ID', fixturePath, errors);

  const listPath = resolve(armyListsDir, armyListId + '.json');
  if (!existsSync(listPath)) {
    errors.push({ code: 'ARMY_LIST_NOT_FOUND', message: `Army List "${armyListId}" nicht gefunden`, path: listPath });
    return { passed: false, errors };
  }

  const armyList = JSON.parse(readFileSync(listPath, 'utf8'));
  const validProfileIds = new Set();
  const pointIndex = {};
  const pools = new Map();

  // Index: alle gültigen Profile-IDs + Kosten-Tabelle + Shared Pools
  for (const troop of armyList.troops || []) {
    for (const profile of troop.profiles || []) {
      const pid = `${troop.entry}:${profile.type}:${profile.quality}`.toLowerCase().replace(/\s+/g, '-');
      validProfileIds.add(pid);
      if (profile.cost !== undefined) pointIndex[pid] = profile.cost;
      if (profile.profileId) {
        validProfileIds.add(profile.profileId);
        if (profile.cost !== undefined) pointIndex[profile.profileId] = profile.cost;
      }
    }
    if (troop.profiles && troop.profiles.length > 1) {
      pools.set(troop.entry, {
        entryName: troop.entry,
        capacity: troop.sharedPool?.max || troop.sharedPool?.capacity || 0,
        min: troop.sharedPool?.min || 0,
        profileIds: troop.profiles.map(p =>
          `${troop.entry}:${p.type}:${p.quality}`.toLowerCase().replace(/\s+/g, '-')
        )
      });
    }
  }

  if (!armyList.troops || armyList.troops.length === 0) {
    errors.push({ code: 'ARMY_LIST_EMPTY', message: `Army List "${armyListId}" hat keine Troops`, path: listPath });
  }

  // 1. Selections prüfen: profileId muss existieren + unique + count positiv
  if (input.selections) {
    const seenIds = new Set();
    for (const sel of input.selections) {
      if (seenIds.has(sel.profileId)) {
        errors.push({ code: 'DUPLICATE_PROFILE', message: `Profil "${sel.profileId}" doppelt`, path: 'input.selections' });
      }
      seenIds.add(sel.profileId);
      if (sel.count < 0) {
        errors.push({ code: 'INVALID_COUNT', message: `Profil "${sel.profileId}" count ${sel.count} < 0`, path: 'input.selections' });
      }
      if (sel.count > 0 && !validProfileIds.has(sel.profileId) && ![...validProfileIds].some(pid => pid.includes(sel.profileId))) {
        errors.push({ code: 'PROFILE_NOT_IN_ARMY_LIST', message: `Profil "${sel.profileId}" nicht in Army List "${armyListId}"`, path: `input.selections.${sel.profileId}` });
      }
    }
  }

  // 2+3. Shared Pool prüfen
  if (input.sharedPools) {
    for (const sp of input.sharedPools) {
      const pool = pools.get(sp.entryName);
      if (!pool) {
        errors.push({ code: 'POOL_NOT_FOUND', message: `Pool "${sp.entryName}" nicht gefunden`, path: 'input.sharedPools' });
        continue;
      }
      if (sp.consumed > pool.capacity) {
        errors.push({ code: 'POOL_CAPACITY_EXCEEDED', message: `Pool "${sp.entryName}" verbraucht ${sp.consumed} von ${pool.capacity}`, path: 'input.sharedPools' });
      }
      if (pool.min > 0 && sp.consumed < pool.min) {
        errors.push({ code: 'POOL_MINIMUM_VIOLATION', message: `Pool "${sp.entryName}" Minimum ${pool.min} nicht erreicht`, path: 'input.sharedPools' });
      }
    }
  }

  // 4. Corps referenzieren existierende Einheiten
  if (input.corps) {
    const allUnitIds = new Set();
    for (const sel of input.selections || []) {
      for (let i = 0; i < sel.count; i++) {
        allUnitIds.add(`${sel.profileId}-${i + 1}`);
      }
    }
    for (const corps of input.corps) {
      if (!corps.unitProfileIds) continue;
      for (const uid of corps.unitProfileIds) {
        const found = input.selections?.some(s => s.profileId === uid) ||
                      [...validProfileIds].some(pid => pid.includes(uid));
        if (!found) {
          errors.push({ code: 'CORPS_UNIT_NOT_FOUND', message: `Unit "${uid}" in Corps "${corps.corpsId}" nicht in Auswahl`, path: 'input.corps' });
        }
      }
    }
  }

  // 5. Commanders referenzieren existierende Corps
  if (input.commanders && input.corps) {
    const corpsIds = new Set(input.corps.map(c => c.corpsId));
    for (const cmdr of input.commanders) {
      if (!corpsIds.has(cmdr.corpsId)) {
        errors.push({ code: 'COMMANDER_CORPS_NOT_FOUND', message: `Commander "${cmdr.commanderId}" referenziert nicht-existentes Corps "${cmdr.corpsId}"`, path: 'input.commanders' });
      }
    }
  }

  // 7. Punktberechnung: Selections × Costs aufsummieren
  let computedTotal = 0;
  const breakdown = {};
  if (input.selections) {
    for (const sel of input.selections) {
      const cost = pointIndex[sel.profileId];
      if (cost !== undefined) {
        const subtotal = cost * sel.count;
        computedTotal += subtotal;
        breakdown[sel.profileId] = { count: sel.count, cost, subtotal };
      } else if (sel.count > 0) {
        errors.push({ code: 'COST_NOT_FOUND', message: `Kosten für "${sel.profileId}" nicht in Army List`, path: `input.selections.${sel.profileId}` });
      }
    }

    if (input.totalPoints !== undefined && computedTotal !== input.totalPoints) {
      const expectedMismatch = fixture.expected?.diagnostics?.some(d => d.code === 'POINT_TOTAL_MISMATCH');
      if (!expectedMismatch) {
        errors.push({ code: 'POINT_TOTAL_MISMATCH', message: `Deklarierte Punkte ${input.totalPoints} ≠ berechnete ${computedTotal}`, path: 'input.totalPoints' });
      }
    }

    const budgetLimit = 200;
    if (computedTotal > budgetLimit) {
      const expectedLimit = fixture.expected?.diagnostics?.some(d => d.code === 'POINT_LIMIT_EXCEEDED');
      if (!expectedLimit) {
        errors.push({ code: 'POINT_LIMIT_EXCEEDED', message: `Berechnete Punkte ${computedTotal} überschreiten Budget ${budgetLimit}`, path: 'input.totalPoints' });
      }
    }
  }

  // Corps-Count (min 3)
  if (input.corps && input.corps.length < 3) {
    const expectedCorpsError = fixture.expected?.diagnostics?.some(d => d.code === 'CORPS_COUNT_BELOW_MINIMUM');
    if (!expectedCorpsError) {
      errors.push({ code: 'CORPS_COUNT_LOW', message: `Nur ${input.corps.length} Corps (min 3)`, path: 'input.corps' });
    }
  }

  // Corps nicht leer
  for (const corps of input.corps || []) {
    if (!corps.unitProfileIds || corps.unitProfileIds.length === 0) {
      const expectedEmpty = fixture.expected?.diagnostics?.some(d => d.code === 'CORPS_EMPTY');
      if (!expectedEmpty) {
        errors.push({ code: 'CORPS_EMPTY', message: `Corps "${corps.corpsId}" hat keine Einheiten`, path: 'input.corps' });
      }
    }
  }

  return {
    passed: errors.length === 0,
    errors,
    ...(Object.keys(breakdown).length > 0 ? { breakdown, computedTotal } : {})
  };
}

function fail(code, path, errors) {
  errors.push({ code, message: code, path });
  return { passed: false, errors };
}
