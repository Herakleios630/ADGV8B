/**
 * @fileoverview Zentrale JS-Datentypdefinitionen — einzige Abhängigkeit aller Module
 * (generate-scenario, validate-scenario, templates).
 * Alle Fact-Typen folgen exakt `rule-fact-v1.1.schema.json`.
 *
 * @module shared-types
 */

import { readFile } from "node:fs/promises";

// ───────────────────────────────────────────────────────────────
// 1. ENUM-KONSTANTEN (Object.freeze)
// ───────────────────────────────────────────────────────────────

/**
 * Alle gültigen Fact-Kinds laut `rule-fact-v1.1.schema.json` (18 Werte).
 * @readonly
 * @type {readonly string[]}
 */
export const FACT_KINDS = Object.freeze([
  "definition",
  "constraint",
  "value",
  "formula",
  "classification",
  "exception",
  "procedure-summary",
  "modifier",
  "permission",
  "timing",
  "prohibition",
  "condition",
  "optional-rule",
  "effect",
  "cost",
  "obligation",
  "priority",
  "table-reference",
]);

/**
 * Alle gültigen Contract-Kinds (7 Werte).
 * @readonly
 * @type {readonly string[]}
 */
export const CONTRACT_KINDS = Object.freeze([
  "rule-resolution",
  "geometry-observation",
  "projection-observation",
  "persistence-roundtrip",
  "network-protocol",
  "policy-legality",
  "ui-capability",
]);

/**
 * Alle gültigen Validation-Error-Codes (7 Werte).
 * @readonly
 * @type {readonly string[]}
 */
export const VALIDATION_ERROR_CODES = Object.freeze([
  "SCENARIO_JSON_INVALID",
  "SCENARIO_SCHEMA_MISMATCH",
  "SCENARIO_FACT_NOT_FOUND",
  "SCENARIO_INVALID_CONTRACT_KIND",
  "SCENARIO_UNDEFINED_DIAGNOSTIC",
  "SCENARIO_MISSING_REPLAY_CHECK",
  "SCENARIO_NON_DETERMINISTIC",
]);

// ───────────────────────────────────────────────────────────────
// 2. TYPE-CHECK HELFER
// ───────────────────────────────────────────────────────────────

/**
 * Prüft, ob ein String ein gültiger {@link FACT_KINDS|FactKind} ist.
 * @param {string} kind - Der zu prüfende Kind-String
 * @returns {boolean} `true` wenn gültig
 */
export function isValidFactKind(kind) {
  return FACT_KINDS.includes(kind);
}

/**
 * Prüft, ob ein String ein gültiger {@link CONTRACT_KINDS|ContractKind} ist.
 * @param {string} kind - Der zu prüfende Kind-String
 * @returns {boolean} `true` wenn gültig
 */
export function isValidContractKind(kind) {
  return CONTRACT_KINDS.includes(kind);
}

/**
 * Prüft, ob ein String ein gültiger {@link VALIDATION_ERROR_CODES|ValidationErrorCode} ist.
 * @param {string} code - Der zu prüfende Code
 * @returns {boolean} `true` wenn gültig
 */
export function isValidValidationErrorCode(code) {
  return VALIDATION_ERROR_CODES.includes(code);
}

// ───────────────────────────────────────────────────────────────
// 3. HILFSFUNKTION: Deep-Freeze
// ───────────────────────────────────────────────────────────────

/**
 * Friert ein Objekt rekursiv ein (deep freeze).
 * @template T
 * @param {T} obj - Das einzufrierende Objekt
 * @returns {T} Das tiefgefrorene Objekt (identische Referenz)
 */
function deepFreeze(obj) {
  if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const value of Object.values(obj)) {
      deepFreeze(value);
    }
  }
  return obj;
}

// ───────────────────────────────────────────────────────────────
// 4. FACTORY-FUNKTIONEN
// ───────────────────────────────────────────────────────────────

/**
 * Erzeugt ein gefrorenes {@link Fact}-Objekt.
 *
 * Felder gemäß `rule-fact-v1.1.schema.json`:
 * - Pflicht: `schemaVersion` (default "1.1"), `id`, `ruleset`, `kind`,
 *   `statement`, `sources` (minItems 1), `verification` (required: status)
 * - Optional: `$schema`, `value`, `domainTags` (default []), `sourceFormTags`,
 *   `migration`, `errata`, `testReferences`
 *
 * Edge-Cases:
 * - `kind` unbekannt → console.warn, Objekt wird trotzdem erstellt
 * - `kind` undefined → zulässig (optional)
 * - `verification.status` != "source-locked" → laden ok
 * - `domainTags` = [] → zulässig
 * - `value` undefined → zulässig
 *
 * @param {object} data - Rohdaten für die Fact-Erstellung
 * @param {string} [data.$schema] - Schema-Referenz-URL
 * @param {"1.1"} [data.schemaVersion="1.1"] - Schema-Version
 * @param {string} data.id - Eindeutige Fact-ID (z. B. "charge.definition-contact-stop-and-conformation")
 * @param {string} data.ruleset - Ruleset-Name
 * @param {string} [data.kind] - FactKind (18 Werte), undefined zulässig
 * @param {string} data.statement - Der Regel-Text
 * @param {Array<{sourceId: string, location: string, quotedText?: string, evidenceId?: string}>} data.sources - Quellen-Array (min 1)
 * @param {{status: string, proposedOn?: string, approvedOn?: string, approvedBy?: string, reviewNote?: string}} data.verification - Verifikationsdaten (status required)
 * @param {*} [data.value] - Optionaler Wert
 * @param {string[]} [data.domainTags=[]] - Domain-Tags (kann leer sein)
 * @param {string[]} [data.sourceFormTags] - Source-Form-Tags
 * @param {*} [data.migration] - v1.0→v1.1 Migrations-Metadaten
 * @param {string[]} [data.errata] - Errata-Referenzen
 * @param {string[]} [data.testReferences] - Test-Referenzen
 * @returns {Readonly<Fact>} Gefrorenes Fact-Objekt
 */
export function createFact(data) {
  const kind = data.kind;
  if (kind !== undefined && !isValidFactKind(kind)) {
    console.warn(`[shared-types] Unbekannter FactKind: "${kind}". Laden ok.`);
  }

  const fact = {
    "$schema": data.$schema,
    schemaVersion: data.schemaVersion || "1.1",
    id: data.id,
    ruleset: data.ruleset,
    kind: kind,
    statement: data.statement,
    sources: Object.freeze(
      (data.sources || []).map((s) =>
        Object.freeze({
          sourceId: s.sourceId,
          location: s.location,
          ...(s.quotedText !== undefined ? { quotedText: s.quotedText } : {}),
          ...(s.evidenceId !== undefined ? { evidenceId: s.evidenceId } : {}),
        })
      )
    ),
    verification: Object.freeze({
      status: data.verification?.status,
      ...(data.verification?.proposedOn !== undefined
        ? { proposedOn: data.verification.proposedOn }
        : {}),
      ...(data.verification?.approvedOn !== undefined
        ? { approvedOn: data.verification.approvedOn }
        : {}),
      ...(data.verification?.approvedBy !== undefined
        ? { approvedBy: data.verification.approvedBy }
        : {}),
      ...(data.verification?.reviewNote !== undefined
        ? { reviewNote: data.verification.reviewNote }
        : {}),
    }),
    value: data.value,
    domainTags: Object.freeze([...(data.domainTags || [])]),
    ...(data.sourceFormTags !== undefined
      ? { sourceFormTags: Object.freeze([...data.sourceFormTags]) }
      : {}),
    ...(data.migration !== undefined ? { migration: data.migration } : {}),
    ...(data.errata !== undefined
      ? { errata: Object.freeze([...data.errata]) }
      : {}),
    ...(data.testReferences !== undefined
      ? { testReferences: Object.freeze([...data.testReferences]) }
      : {}),
  };

  return Object.freeze(fact);
}

/**
 * Erzeugt ein gefrorenes {@link Contract}-Objekt.
 *
 * Alle Felder sind Pflicht (laut Spec S1 §2).
 *
 * Edge-Cases:
 * - Unbekannter `contractKind` → wirft Error
 * - `requiredFields` = [] → zulässig
 * - `validPhases` = [] → zulässig
 * - `diagnosticCodes` = [] → zulässig
 * - `relevantFactIds` = [] → console.warn, aber zulässig
 *
 * @param {object} data - Rohdaten für die Contract-Erstellung
 * @param {string} data.contractId - Eindeutige Contract-ID
 * @param {string} data.contractKind - ContractKind (7 Werte)
 * @param {string[]} data.relevantFactIds - → {{FACT_IDS}} (S2, S3)
 * @param {string[]} data.requiredFields - → {{INITIAL_STATE}} (S2, S3)
 * @param {string[]} data.validPhases - → S3 Negativ-Generator
 * @param {string[]} data.diagnosticCodes - → {{EXPECTED_DIAGNOSTICS}} (S2, S3)
 * @param {string[]} data.expectedEvents - → {{EXPECTED_EVENTS}} (S2 T1, S3)
 * @returns {Readonly<Contract>} Gefrorenes Contract-Objekt
 * @throws {Error} Wenn `contractKind` kein gültiger ContractKind ist
 */
export function createContract(data) {
  if (!isValidContractKind(data.contractKind)) {
    throw new Error(
      `[shared-types] SCENARIO_INVALID_CONTRACT_KIND: Unbekannter ContractKind "${data.contractKind}". ` +
        `Gültig: ${CONTRACT_KINDS.join(", ")}`
    );
  }

  if (data.relevantFactIds && data.relevantFactIds.length === 0) {
    console.warn(
      `[shared-types] Contract "${data.contractId}": relevantFactIds ist leer (Output-Schema minItems: 1).`
    );
  }

  return Object.freeze({
    contractId: data.contractId,
    contractKind: data.contractKind,
    relevantFactIds: Object.freeze([...(data.relevantFactIds || [])]),
    requiredFields: Object.freeze([...(data.requiredFields || [])]),
    validPhases: Object.freeze([...(data.validPhases || [])]),
    diagnosticCodes: Object.freeze([...(data.diagnosticCodes || [])]),
    expectedEvents: Object.freeze([...(data.expectedEvents || [])]),
  });
}

/**
 * Erzeugt ein gefrorenes {@link ScenarioTemplate}-Objekt.
 *
 * Edge-Case:
 * - `placeholders` = [] → console.warn, aber gültig
 *
 * @param {object} data - Rohdaten für die Template-Erstellung
 * @param {string} data.contractKind - ContractKind (7 Werte)
 * @param {string[]} data.placeholders - Platzhalter-Namen (z. B. ["{{FACT_IDS}}", …])
 * @param {object} data.structure - Die Template-Struktur
 * @returns {Readonly<ScenarioTemplate>} Gefrorenes ScenarioTemplate
 */
export function createScenarioTemplate(data) {
  if (data.placeholders && data.placeholders.length === 0) {
    console.warn(
      `[shared-types] ScenarioTemplate für "${data.contractKind}": placeholders ist leer.`
    );
  }

  return Object.freeze({
    contractKind: data.contractKind,
    placeholders: Object.freeze([...(data.placeholders || [])]),
    structure: Object.freeze(data.structure || {}),
  });
}

/**
 * Erzeugt ein gefrorenes {@link GeneratedScenario}-Objekt.
 *
 * Edge-Case:
 * - `validationErrors` = [] → Normalfall (gültiges Szenario)
 *
 * @param {object} data - Rohdaten für die Scenario-Erstellung
 * @param {string} data.scenarioId - Eindeutige Scenario-ID
 * @param {string} data.contractKind - ContractKind (7 Werte)
 * @param {string} data.scenarioJson - Generiertes JSON als String
 * @param {Array<ValidationError>} [data.validationErrors=[]] - Validierungsfehler (leer = gültig)
 * @returns {Readonly<GeneratedScenario>} Gefrorenes GeneratedScenario
 */
export function createGeneratedScenario(data) {
  return Object.freeze({
    scenarioId: data.scenarioId,
    contractKind: data.contractKind,
    scenarioJson: data.scenarioJson,
    validationErrors: Object.freeze([...(data.validationErrors || [])]),
  });
}

/**
 * Erzeugt ein gefrorenes {@link ValidationError}-Objekt.
 *
 * Edge-Case:
 * - `details` undefined → zulässig (optional)
 *
 * @param {object} data - Rohdaten für die Error-Erstellung
 * @param {string} data.code - ValidationErrorCode (7 Werte)
 * @param {string} data.message - Fehlermeldung
 * @param {string} data.path - JSON-Pointer (RFC 6901) zum fehlerhaften Feld
 * @param {string} [data.details] - Optionale Detailinformation
 * @returns {Readonly<ValidationError>} Gefrorener ValidationError
 */
export function createValidationError(data) {
  const err = {
    code: data.code,
    message: data.message,
    path: data.path,
    ...(data.details !== undefined ? { details: data.details } : {}),
  };
  return Object.freeze(err);
}

// ───────────────────────────────────────────────────────────────
// 5. PROJECT-CONFIG LOADER
// ───────────────────────────────────────────────────────────────

/**
 * Lädt, parst und validiert eine `project-config.json`-Datei.
 * Die Rückgabe ist per `deepFreeze` vollständig immutable.
 *
 * Validierungen:
 * - JSON muss gültig sein → sonst Error
 * - Pflichtfelder: `projectId`, `factDir`, `contractDir`, `schemaDir`,
 *   `outputDir`, `templates`, `generationRules`, `contractKinds`, `testSuite`
 * - Jeder Key in `contractKinds` muss als Key in `templates` existieren
 *   → sonst Start-Fehler
 *
 * @param {string} configPath - Pfad zur `project-config.json`
 * @returns {Promise<Readonly<ProjectConfig>>} Tiefgefrorene ProjectConfig
 * @throws {Error} Wenn JSON ungültig, Pflichtfelder fehlen, oder
 *   `templates` einen `contractKinds`-Key nicht abdeckt
 */
export async function loadProjectConfig(configPath) {
  // 1) Datei lesen
  let raw;
  try {
    raw = await readFile(configPath, "utf-8");
  } catch (err) {
    throw new Error(
      `[shared-types] Konnte ProjectConfig nicht lesen: ${configPath}\n${err.message}`
    );
  }

  // 2) JSON parsen
  /** @type {ProjectConfig} */
  let config;
  try {
    config = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `[shared-types] SCENARIO_JSON_INVALID: Ungültiges JSON in ${configPath}\n${err.message}`
    );
  }

  // 3) Pflichtfelder validieren
  const requiredTopLevel = [
    "projectId",
    "factDir",
    "contractDir",
    "schemaDir",
    "outputDir",
    "templates",
    "generationRules",
    "contractKinds",
    "testSuite",
  ];
  for (const field of requiredTopLevel) {
    if (!(field in config)) {
      throw new Error(
        `[shared-types] ProjectConfig ungültig: Pflichtfeld "${field}" fehlt in ${configPath}`
      );
    }
  }

  // 4) contractKinds vs. templates abgleichen
  for (const ck of config.contractKinds) {
    if (!(ck in config.templates)) {
      throw new Error(
        `[shared-types] ProjectConfig.templates fehlt Key "${ck}" ` +
          `(in contractKinds definiert, aber kein Template-Pfad vorhanden).`
      );
    }
  }

  // 5) Deep-freeze und zurück
  return deepFreeze(config);
}
