/**
 * validate-scenario.mjs — Spec S4
 * Validiert generiertes Scenario-JSON auf Schema-Konformität, Fact-Konsistenz und Vollständigkeit.
 *
 * 8 Prüfungen, Fehler werden gesammelt (nicht abgebrochen).
 *
 * Signatur:
 *   validateScenario(scenarioJson: string, facts: Fact[], config: ProjectConfig) 
 *     → { passed: boolean; errors: ValidationError[] }
 *
 * @module validate-scenario
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

// ---------------------------------------------------------------------------
// Typdefinitionen (JSDoc, da shared-types.mjs parallel gebaut wird)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} Fact
 * @property {string} id
 * @property {string} ruleset
 * @property {string} kind
 * @property {string} statement
 * @property {Array<{sourceId: string, location: string}>} sources
 * @property {{status: string}} verification
 * @property {string} schemaVersion
 * @property {string[]} domainTags
 */

/**
 * @typedef {Object} ProjectConfig
 * @property {string} projectId
 * @property {string} factDir
 * @property {string} contractDir
 * @property {string} schemaDir
 * @property {string} outputDir
 * @property {Record<string, string>} templates
 * @property {{requireReplayCheck: boolean, requireDeterminism: boolean}} generationRules
 * @property {string[]} contractKinds
 */

/**
 * @typedef {Object} ValidationError
 * @property {string} code       - Fehler-Code (z. B. "SCENARIO_JSON_INVALID")
 * @property {string} message    - menschenlesbare Beschreibung
 * @property {string} path       - JSON-Pointer (RFC 6901)
 * @property {string} [details]  - optionale Zusatzinfo
 */

// ---------------------------------------------------------------------------
// JSON Pointer Utilities (RFC 6901)
// ---------------------------------------------------------------------------

/**
 * Escaped einen JSON-Pointer-Token (ersetzt ~ → ~0, / → ~1).
 * @param {string} token
 * @returns {string}
 */
function escapePointer(token) {
  return String(token).replace(/~/g, "~0").replace(/\//g, "~1");
}

/**
 * Baut einen JSON-Pointer aus Segmenten.
 * @param {...(string|number)} segments
 * @returns {string}
 */
function pointer(...segments) {
  return "/" + segments.map(s => escapePointer(String(s))).join("/");
}

// ---------------------------------------------------------------------------
// Schema-Ladung
// ---------------------------------------------------------------------------

/**
 * Lädt und registriert das Scenario-Contract-Schema sowie alle referenzierten
 * Schemas in AJV.
 *
 * @param {string} schemaDir - absoluter Pfad zum Schema-Verzeichnis
 * @returns {{ ajv: Ajv2020, validate: Function } | null}
 *   `null` wenn Haupt-Schema nicht gefunden wurde.
 */
function setupAjv(schemaDir) {
  const mainPath = join(schemaDir, "scenario-contract.schema.json");
  if (!existsSync(mainPath)) {
    console.warn(
      `[validate-scenario] Schema-Datei nicht gefunden: ${mainPath}. Schema-Prüfung wird übersprungen.`
    );
    return null;
  }

  // Lese das Haupt-Schema
  let mainSchema;
  try {
    mainSchema = JSON.parse(readFileSync(mainPath, "utf-8"));
  } catch (e) {
    console.warn(
      `[validate-scenario] Haupt-Schema konnte nicht geparst werden: ${e.message}. Schema-Prüfung wird übersprungen.`
    );
    return null;
  }

  // AJV für Draft 2020-12
  const ajv = new Ajv2020({
    strict: false,            // keine strikten Fehler bei unbekannten Keywords
    allErrors: true,          // alle Fehler sammeln
    verbose: true,            // detaillierte Fehler
    allowUnionTypes: true,
  });
  addFormats(ajv);

  // Registriere das Haupt-Schema und bekannte referenzierte Schemas
  const schemasToRegister = [
    { path: join(schemaDir, "scenario-contract.schema.json") },
    { path: join(schemaDir, "foundation-geometry-observation.schema.json") },
    { path: join(schemaDir, "contracts", "diagnostic.schema.json") },
  ];

  for (const { path } of schemasToRegister) {
    if (existsSync(path)) {
      try {
        const schema = JSON.parse(readFileSync(path, "utf-8"));
        if (schema.$id) {
          ajv.addSchema(schema, schema.$id);
        } else {
          ajv.addSchema(schema);
        }
      } catch (e) {
        console.warn(`[validate-scenario] Konnte Schema nicht laden: ${path} — ${e.message}`);
      }
    }
  }

  // Compiliere Validator für das Haupt-Schema
  let validate;
  try {
    // Verwende die $id des Haupt-Schemas
    const mainId = mainSchema.$id || "scenario-contract.schema.json";
    validate = ajv.getSchema(mainId);
    if (!validate) {
      // Falls noch nicht compiliert, jetzt compilieren
      validate = ajv.compile(mainSchema);
    }
  } catch (e) {
    console.warn(
      `[validate-scenario] Schema konnte nicht compiliert werden: ${e.message}. Schema-Prüfung wird übersprungen.`
    );
    return null;
  }

  return { ajv, validate };
}

// ---------------------------------------------------------------------------
// Prüfung 1: JSON-Syntax
// ---------------------------------------------------------------------------

/**
 * Prüft, ob der Eingabe-String gültiges JSON ist.
 * @param {string} scenarioJson
 * @returns {{ parsed: object|null, errors: ValidationError[] }}
 */
function checkJsonSyntax(scenarioJson) {
  try {
    const parsed = JSON.parse(scenarioJson);
    return { parsed, errors: [] };
  } catch (e) {
    return {
      parsed: null,
      errors: [
        {
          code: "SCENARIO_JSON_INVALID",
          message: `JSON.parse fehlgeschlagen: ${e.message}`,
          path: "",
          details: e.message,
        },
      ],
    };
  }
}

// ---------------------------------------------------------------------------
// Prüfung 2: Schema-Konformität
// ---------------------------------------------------------------------------

/**
 * Validiert das geparste Scenario gegen scenario-contract.schema.json.
 * @param {object} scenario - geparstes Scenario
 * @param {{ ajv: Ajv2020, validate: Function }} ajvCtx
 * @returns {ValidationError[]}
 */
function checkSchema(scenario, ajvCtx) {
  const errors = [];
  const valid = ajvCtx.validate(scenario);
  if (!valid && ajvCtx.validate.errors) {
    for (const err of ajvCtx.validate.errors) {
      errors.push({
        code: "SCENARIO_SCHEMA_MISMATCH",
        message: err.message || "Schema-Validierung fehlgeschlagen",
        path: err.instancePath || "",
        details: `Keyword: ${err.keyword}, params: ${JSON.stringify(err.params)}`,
      });
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 3: Fact-Existenzen
// ---------------------------------------------------------------------------

/**
 * Prüft, ob alle referenzierten factIds in facts[] existieren.
 * @param {object} scenario - geparstes Scenario
 * @param {Fact[]} facts
 * @returns {ValidationError[]}
 */

/**
 * Operational fact IDs (prefixed with "operational.") are architecture/contract
 * references, not rule facts. They don't need to exist in data/facts/.
 */
function isOperationalFactId(factId) {
  return factId && factId.startsWith('operational.');
}

/** Prüft, ob alle referenzierten factIds in facts[] existieren. */
function checkFactExistence(scenario, facts) {
  const errors = [];
  const factIds = scenario?.recordDependencies?.factIds;
  if (!Array.isArray(factIds)) return errors; // Schema-Prüfung deckt das ab

  // Baue Set existierender Fact-IDs (Facts haben `id`, nicht `factId`)
  const safeFacts = Array.isArray(facts) ? facts : [];
  const existingIds = new Set(safeFacts.filter(f => f && f.id).map(f => f.id));

  for (let i = 0; i < factIds.length; i++) {
    const fid = factIds[i];
    if (!existingIds.has(fid) && !isOperationalFactId(fid)) {
      errors.push({
        code: "SCENARIO_FACT_NOT_FOUND",
        message: `Fact "${fid}" existiert nicht in data/facts/`,
        path: pointer("recordDependencies", "factIds", i),
        details: `Referenzierte factId "${fid}" ist nicht in den geladenen Facts enthalten.`,
      });
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 4: contractKind
// ---------------------------------------------------------------------------

/**
 * Prüft, ob contractKind ein gültiger Wert aus config.contractKinds ist.
 * @param {object} scenario - geparstes Scenario
 * @param {ProjectConfig} config
 * @returns {ValidationError[]}
 */
function checkContractKind(scenario, config) {
  const errors = [];
  const kind = scenario?.contractKind;
  const validKinds = config?.contractKinds ?? [];

  if (!kind) return errors; // Schema-Prüfung deckt das ab

  if (!validKinds.includes(kind)) {
    errors.push({
      code: "SCENARIO_INVALID_CONTRACT_KIND",
      message: `Ungültiger contractKind "${kind}". Gültig: [${validKinds.join(", ")}]`,
      path: "/contractKind",
      details: `"${kind}" ist nicht in config.contractKinds enthalten.`,
    });
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 5: Diagnostic-Codes
// ---------------------------------------------------------------------------

/**
 * Prüft, ob alle Diagnostic-Einträge definierte Codes haben (nicht leer/erfunden).
 * Validiert zusätzlich gegen diagnostic.schema.json.
 * @param {object} scenario - geparstes Scenario
 * @param {{ ajv: Ajv2020, validate: Function }} ajvCtx
 * @returns {ValidationError[]}
 */
function checkDiagnosticCodes(scenario, ajvCtx) {
  const errors = [];
  const diagnostics = scenario?.expected?.diagnostics;
  if (!Array.isArray(diagnostics) || diagnostics.length === 0) return errors;

  // Versuche, den Diagnostic-Schema-Validator zu bekommen
  const diagValidate = ajvCtx.ajv.getSchema(
    "https://adg-online.local/schemas/contracts/diagnostic.schema.json"
  );

  for (let i = 0; i < diagnostics.length; i++) {
    const diag = diagnostics[i];
    const base = pointer("expected", "diagnostics", i);

    // Prüfe: code vorhanden und nicht leer
    if (!diag || typeof diag.code !== "string" || diag.code.trim() === "") {
      errors.push({
        code: "SCENARIO_UNDEFINED_DIAGNOSTIC",
        message: `Diagnostic[${i}]: code fehlt oder ist leer`,
        path: pointer("expected", "diagnostics", i, "code"),
        details: "Jeder Diagnostic-Eintrag benötigt einen nicht-leeren Code.",
      });
    }

    // Validierung gegen diagnostic.schema.json (falls verfügbar)
    if (diagValidate) {
      const diagValid = diagValidate(diag);
      if (!diagValid && diagValidate.errors) {
        for (const err of diagValidate.errors) {
          // Nur melden, wenn nicht schon SCENARIO_UNDEFINED_DIAGNOSTIC
          // für denselben Eintrag (Doppelmeldungen für code-Fehler vermeiden)
          if (err.keyword === "required" && err.params.missingProperty === "code") {
            // Wird bereits oben als SCENARIO_UNDEFINED_DIAGNOSTIC gemeldet
            continue;
          }
          errors.push({
            code: "SCENARIO_UNDEFINED_DIAGNOSTIC",
            message: `Diagnostic[${i}] ungültig: ${err.message}`,
            path: err.instancePath ? `${base}${err.instancePath}` : base,
            details: `Keyword: ${err.keyword}`,
          });
        }
      }
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 6: Replay-Check
// ---------------------------------------------------------------------------

/**
 * Prüft, ob replayCheck vorhanden ist und requiredForReplayIdentity === true.
 * @param {object} scenario - geparstes Scenario
 * @returns {ValidationError[]}
 */
function checkReplay(scenario) {
  const errors = [];
  const rp = scenario?.replayCheck;

  if (!rp || typeof rp !== "object") {
    errors.push({
      code: "SCENARIO_MISSING_REPLAY_CHECK",
      message: "replayCheck fehlt im Scenario",
      path: "/replayCheck",
      details: "Jedes Scenario benötigt ein replayCheck-Objekt.",
    });
    return errors;
  }

  if (rp.requiredForReplayIdentity !== true) {
    errors.push({
      code: "SCENARIO_MISSING_REPLAY_CHECK",
      message: "replayCheck.requiredForReplayIdentity muss true sein",
      path: "/replayCheck/requiredForReplayIdentity",
      details: `Aktueller Wert: ${JSON.stringify(rp.requiredForReplayIdentity)}`,
    });
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 7: Negativfall
// ---------------------------------------------------------------------------

/**
 * Prüft Negativ-Szenarien: Wenn diagnostics vorhanden ist, müssen severity
 * und ruleRef.factId gesetzt sein. ruleRef.factId muss in facts[] existieren.
 * @param {object} scenario - geparstes Scenario
 * @param {Fact[]} facts
 * @returns {ValidationError[]}
 */
function checkNegativfall(scenario, facts) {
  const errors = [];
  const diagnostics = scenario?.expected?.diagnostics;
  if (!Array.isArray(diagnostics) || diagnostics.length === 0) return errors;

  const safeFacts = Array.isArray(facts) ? facts : [];
  const existingIds = new Set(safeFacts.filter(f => f && f.id).map(f => f.id));

  for (let i = 0; i < diagnostics.length; i++) {
    const diag = diagnostics[i];
    const base = pointer("expected", "diagnostics", i);

    // severity prüfen
    if (!diag || typeof diag.severity !== "string" || diag.severity.trim() === "") {
      errors.push({
        code: "SCENARIO_UNDEFINED_DIAGNOSTIC",
        message: `Diagnostic[${i}]: severity fehlt oder ist leer`,
        path: `${base}/severity`,
        details: "Negativfall-Diagnostics benötigen immer severity.",
      });
    }

    // ruleRef.factId prüfen
    if (!diag?.ruleRef || typeof diag.ruleRef.factId !== "string" || diag.ruleRef.factId.trim() === "") {
      errors.push({
        code: "SCENARIO_UNDEFINED_DIAGNOSTIC",
        message: `Diagnostic[${i}]: ruleRef.factId fehlt oder ist leer`,
        path: `${base}/ruleRef/factId`,
        details: "Negativfall-Diagnostics benötigen ruleRef mit gültiger factId.",
      });
    } else if (!existingIds.has(diag.ruleRef.factId) && !isOperationalFactId(diag.ruleRef.factId)) {
      errors.push({
        code: "SCENARIO_FACT_NOT_FOUND",
        message: `Diagnostic[${i}].ruleRef.factId "${diag.ruleRef.factId}" existiert nicht in facts[]`,
        path: `${base}/ruleRef/factId`,
        details: `Fact "${diag.ruleRef.factId}" wurde nicht gefunden.`,
      });
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Prüfung 8: Determinismus
// ---------------------------------------------------------------------------

/**
 * Schlüsselwörter, die auf nicht-deterministische Werte hindeuten.
 * Ohne Wortgrenzen, damit camelCase/snake_case-Kombinationen erfasst werden
 * (z. B. "randomSeed", "dice_roll").
 */
const RANDOM_KEYWORDS = /(random|dice|stochastic|shuffle|roll)/i;
const EXCLUDED_KEYS = new Set(['seed', 'rngDraws', 'rngSessionId', 'drawId']);

/** ISO 8601 Datum/Uhrzeit (nicht-deterministische Timestamps). */
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T|\s)\d{2}:\d{2}:\d{2}/;

/**
 * Prüft, ob initialState keine zufälligen Werte enthält.
 * Zufallswerte dürfen nur via randomInputs ins Scenario gelangen.
 * @param {object} scenario - geparstes Scenario
 * @returns {ValidationError[]}
 */
function checkDeterminism(scenario) {
  const errors = [];
  const is = scenario?.initialState;
  if (!is || typeof is !== "object") return errors;

  /**
   * Rekursive Prüfung eines Werts auf nicht-deterministische Muster.
   * @param {unknown} value
   * @param {string} currentPath - JSON-Pointer zum aktuellen Wert
   */
  function walk(value, currentPath) {
    if (value === null || value === undefined) return;

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        walk(value[i], `${currentPath}/${i}`);
      }
      return;
    }

    if (typeof value === "object") {
      for (const key of Object.keys(value)) {
        // Prüfe: Property-Name enthält Random-Keyword?
        if (RANDOM_KEYWORDS.test(key) && !EXCLUDED_KEYS.has(key)) {
          errors.push({
            code: "SCENARIO_NON_DETERMINISTIC",
            message: `initialState enthält nicht-deterministisches Feld "${key}"`,
            path: `${currentPath}/${escapePointer(key)}`,
            details: `Feldname "${key}" deutet auf Zufallswerte hin. Zufallswerte nur via randomInputs erlaubt.`,
          });
        }

        // Prüfe: String-Wert ist ISO-Datum?
        const val = value[key];
        if (typeof val === "string" && ISO_DATE_PATTERN.test(val)) {
          errors.push({
            code: "SCENARIO_NON_DETERMINISTIC",
            message: `initialState enthält Timestamp-Wert "${key}"`,
            path: `${currentPath}/${escapePointer(key)}`,
            details: `ISO-Datums-String "${val}" ist nicht-deterministisch.`,
          });
        }

        // Rekursion
        walk(val, `${currentPath}/${escapePointer(key)}`);
      }
    }
  }

  walk(is, "/initialState");
  return errors;
}

// ---------------------------------------------------------------------------
// Hauptfunktion
// ---------------------------------------------------------------------------

/**
 * Validiert ein generiertes Scenario-JSON gegen Schema, Facts und Config.
 *
 * @param {string} scenarioJson - rohes Scenario-JSON als String
 * @param {Fact[]} facts        - Array aller verfügbaren Facts (Fact.id)
 * @param {ProjectConfig} config - Projekt-Konfiguration
 * @returns {{ passed: boolean; errors: ValidationError[] }}
 */
export function validateScenario(scenarioJson, facts, config) {
  /** @type {ValidationError[]} */
  const errors = [];

  // --- 1. JSON-Syntax --------------------------------------------------
  const syntaxResult = checkJsonSyntax(scenarioJson);
  errors.push(...syntaxResult.errors);

  // Wenn JSON nicht parsebar ist, können wir keine weiteren Prüfungen machen
  if (!syntaxResult.parsed) {
    return { passed: false, errors };
  }

  const scenario = syntaxResult.parsed;

  // Schema-Verzeichnis absolut auflösen
  const schemaDirAbs = resolve(
    process.cwd(),
    config?.schemaDir || "./data/schemas/"
  );

  // --- 2. Schema-Konformität -------------------------------------------
  const ajvCtx = setupAjv(schemaDirAbs);
  if (ajvCtx) {
    const schemaErrors = checkSchema(scenario, ajvCtx);
    errors.push(...schemaErrors);

    // --- 5. Diagnostic-Codes (benötigt AJV) --------------------------------
    const diagErrors = checkDiagnosticCodes(scenario, ajvCtx);
    errors.push(...diagErrors);
  } else {
    // Schema wurde übersprungen, aber wir wollen dennoch Diagnostic-Codes
    // ohne Schema-Validator prüfen (nur auf leere Codes)
    const diagErrors = checkDiagnosticCodesBasic(scenario);
    errors.push(...diagErrors);
  }

  // --- 3. Fact-Existenzen ----------------------------------------------
  const factErrors = checkFactExistence(scenario, facts);
  errors.push(...factErrors);

  // --- 4. contractKind -------------------------------------------------
  const kindErrors = checkContractKind(scenario, config);
  errors.push(...kindErrors);

  // --- 6. Replay-Check -------------------------------------------------
  const replayErrors = checkReplay(scenario);
  errors.push(...replayErrors);

  // --- 7. Negativfall --------------------------------------------------
  const negErrors = checkNegativfall(scenario, facts);
  errors.push(...negErrors);

  // --- 8. Determinismus ------------------------------------------------
  const detErrors = checkDeterminism(scenario);
  errors.push(...detErrors);

  const passed = errors.length === 0;
  return { passed, errors };
}

/**
 * Basis-Prüfung der Diagnostic-Codes ohne AJV (Fallback).
 * @param {object} scenario
 * @returns {ValidationError[]}
 */
function checkDiagnosticCodesBasic(scenario) {
  const errors = [];
  const diagnostics = scenario?.expected?.diagnostics;
  if (!Array.isArray(diagnostics) || diagnostics.length === 0) return errors;

  for (let i = 0; i < diagnostics.length; i++) {
    const diag = diagnostics[i];
    if (!diag || typeof diag.code !== "string" || diag.code.trim() === "") {
      errors.push({
        code: "SCENARIO_UNDEFINED_DIAGNOSTIC",
        message: `Diagnostic[${i}]: code fehlt oder ist leer`,
        path: pointer("expected", "diagnostics", i, "code"),
        details: "Jeder Diagnostic-Eintrag benötigt einen nicht-leeren Code.",
      });
    }
  }
  return errors;
}
