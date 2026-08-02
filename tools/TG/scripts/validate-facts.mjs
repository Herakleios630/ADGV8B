/**
 * validate-facts.mjs — Modul 1
 *
 * Validiert alle Fact-JSON-Dateien in einem Verzeichnis auf Schema-Konformität,
 * Vollständigkeit und Konsistenz.
 *
 * Prüfungen:
 *   1. JSON.parse — jede .json-Datei ist syntaktisch valide
 *   2. Pflichtfelder — factId (id), statement, status (verification.status), source (sources)
 *   3. status === "source-locked" (BLOCKER)
 *   4. Keine doppelten factIds
 *   5. taskType (wenn vorhanden): muss resolver/reducer/usecase sein, kein Leerstring
 *   6. Keine Schema-Pfade (.schema.json) im statement-Feld
 *
 * @module validate-facts
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Gültige Werte für das optionale taskType-Feld. */
const VALID_TASK_TYPES = new Set(['resolver', 'reducer', 'usecase']);

/** Schema-Pfad-Muster, das NICHT im statement vorkommen darf. */
const SCHEMA_PATH_RE = /\.schema\.json/i;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Rekursive Hilfsfunktion: sammelt alle .json-Dateipfade aus einem Verzeichnis.
 * Nutzt readdirSync mit { withFileTypes: true } für performante Typ-Prüfung.
 *
 * @param {string} dir — absoluter oder relativer Pfad zum Verzeichnis
 * @returns {string[]} — Liste aller gefundenen .json-Dateipfade
 */
function collectJsonFiles(dir) {
  /** @type {string[]} */
  const result = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        result.push(...collectJsonFiles(fullPath));
      } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.json') {
        result.push(fullPath);
      }
    }
  } catch (err) {
    // Verzeichnis existiert nicht oder ist nicht lesbar → wird als leer behandelt
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Validiert alle Fact-JSON-Dateien im angegebenen Verzeichnis.
 *
 * @param {string} factDir — Pfad zum Fact-Verzeichnis (z. B. "./data/facts/")
 * @returns {{ passed: boolean, errors: ValidationError[], stats: { total: number, valid: number, invalid: number, draft: number } }}
 *   - passed: true wenn keine Fehler gefunden wurden
 *   - errors: Array aller aufgetretenen ValidationErrors
 *   - stats: Statistiken (total, valid, invalid, draft)
 */
export function validateFacts(factDir) {
  /** @type {ValidationError[]} */
  const errors = [];
  /** @type {Set<string>} */
  const seenIds = new Set();
  /** @type {Map<string, string>} — factId → erster Dateipfad (für Duplikatsmeldung) */
  const idFirstFile = new Map();

  // Sammle alle .json-Dateien (rekursiv)
  const jsonFiles = collectJsonFiles(factDir);
  const total = jsonFiles.length;

  let validCount = 0;
  let invalidCount = 0;
  let draftCount = 0;

  // Leeres Verzeichnis: passed=true, stats.total=0
  if (total === 0) {
    return {
      passed: true,
      errors: [],
      stats: { total: 0, valid: 0, invalid: 0, draft: 0 },
    };
  }

  for (const filePath of jsonFiles) {
    const relPath = relative(process.cwd(), filePath).replace(/\\/g, '/');

    // ---------- Prüfung 1: JSON.parse ----------
    /** @type {object} */
    let fact;
    try {
      const raw = readFileSync(filePath, 'utf-8');
      fact = JSON.parse(raw);
    } catch (parseErr) {
      invalidCount++;
      errors.push({
        ruleId: 'FACT_JSON_INVALID',
        severity: 'error',
        message: `JSON.parse fehlgeschlagen: ${parseErr.message}`,
        location: relPath,
        code: 'FACT_JSON_INVALID',
      });
      continue; // weitere Prüfungen für diese Datei nicht möglich
    }

    // ---------- Prüfung 2: Pflichtfelder ----------
    // factId → JSON-Feld "id"
    // statement → JSON-Feld "statement"
    // status → JSON-Feld "verification.status"
    // source → JSON-Feld "sources"
    const missingFields = [];
    if (!fact.id || typeof fact.id !== 'string' || fact.id.trim() === '') {
      missingFields.push('factId (id)');
    }
    if (!fact.statement || typeof fact.statement !== 'string' || fact.statement.trim() === '') {
      missingFields.push('statement');
    }
    if (
      !fact.verification ||
      typeof fact.verification !== 'object' ||
      !fact.verification.status ||
      typeof fact.verification.status !== 'string'
    ) {
      missingFields.push('status (verification.status)');
    }
    if (!fact.sources || !Array.isArray(fact.sources) || fact.sources.length === 0) {
      missingFields.push('source (sources)');
    }

    if (missingFields.length > 0) {
      invalidCount++;
      errors.push({
        ruleId: 'FACT_MISSING_FIELDS',
        severity: 'error',
        message: `Pflichtfeld(er) fehlen oder ungültig: ${missingFields.join(', ')}`,
        location: relPath,
        code: 'FACT_MISSING_FIELDS',
      });
      // Wir fahren trotzdem mit weiteren Prüfungen fort, soweit möglich
    }

    const factId = fact.id || '(fehlend)';
    const status = fact.verification?.status || '';
    const statement = fact.statement || '';

    // ---------- Prüfung 3: status === "source-locked" ----------
    if (status !== 'source-locked') {
      // Wenn status fehlt, haben wir schon FACT_MISSING_FIELDS gemeldet.
      // FACT_NOT_SOURCE_LOCKED nur melden wenn status vorhanden aber ≠ source-locked
      if (fact.verification && typeof fact.verification.status === 'string' && status !== '') {
        invalidCount++;
        if (status === 'draft') {
          draftCount++;
        }
        errors.push({
          ruleId: 'FACT_NOT_SOURCE_LOCKED',
          severity: 'blocker',
          message: `status ist "${status}", erwartet "source-locked"`,
          location: relPath,
          code: 'FACT_NOT_SOURCE_LOCKED',
          suggestion: 'Fact muss von source-locked auf "source-locked" gesetzt werden',
        });
      }
    }

    // ---------- Prüfung 4: Keine doppelten factIds ----------
    if (fact.id && typeof fact.id === 'string' && fact.id.trim() !== '') {
      if (seenIds.has(fact.id)) {
        invalidCount++;
        errors.push({
          ruleId: 'FACT_DUPLICATE_ID',
          severity: 'error',
          message: `Doppelte factId "${fact.id}" — zuerst gesehen in ${idFirstFile.get(fact.id)}`,
          location: relPath,
          code: 'FACT_DUPLICATE_ID',
        });
      } else {
        seenIds.add(fact.id);
        idFirstFile.set(fact.id, relPath);
      }
    }

    // ---------- Prüfung 5: taskType-Feld (wenn vorhanden) ----------
    if (fact.taskType !== undefined) {
      if (typeof fact.taskType !== 'string' || fact.taskType.trim() === '') {
        invalidCount++;
        errors.push({
          ruleId: 'FACT_INVALID_TASKTYPE',
          severity: 'error',
          message: `taskType ist kein gültiger String: "${fact.taskType}"`,
          location: relPath,
          code: 'FACT_INVALID_TASKTYPE',
          suggestion: 'taskType muss einer von resolver, reducer, usecase sein',
        });
      } else if (!VALID_TASK_TYPES.has(fact.taskType)) {
        invalidCount++;
        errors.push({
          ruleId: 'FACT_INVALID_TASKTYPE',
          severity: 'error',
          message: `taskType "${fact.taskType}" ist kein gültiger Wert (erwartet: resolver, reducer, usecase)`,
          location: relPath,
          code: 'FACT_INVALID_TASKTYPE',
          suggestion: 'taskType muss einer von resolver, reducer, usecase sein',
        });
      }
    }

    // ---------- Prüfung 6: Keine Schema-Pfade im statement ----------
    if (statement && SCHEMA_PATH_RE.test(statement)) {
      invalidCount++;
      errors.push({
        ruleId: 'FACT_JSON_INVALID',
        severity: 'error',
        message: 'statement enthält einen Schema-Pfad (.schema.json)',
        location: relPath,
        code: 'FACT_JSON_INVALID',
        suggestion: 'Entferne den Schema-Pfad aus dem statement',
      });
    }

    // Zähle valid nur, wenn KEIN Fehler für diese Datei vorliegt.
    // Da wir pro Datei mehrere Fehler sammeln, prüfen wir am Ende.
  }

  // Berechne validCount: Dateien ohne jeglichen Fehler
  const erroredFiles = new Set(errors.map((e) => e.location).filter(Boolean));
  validCount = total - erroredFiles.size;
  invalidCount = erroredFiles.size;

  return {
    passed: errors.length === 0,
    errors,
    stats: {
      total,
      valid: validCount,
      invalid: invalidCount,
      draft: draftCount,
    },
  };
}
