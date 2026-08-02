/**
 * @fileoverview Kern-Modul: Nimmt Fact + Contract + Template → produziert Scenario-JSON.
 *
 * 4 Varianten:
 *   a. LEGAL  – korrekter initialState + intent → ruleEvents
 *   b. ERROR  – invalider intent → diagnostics mit Diagnostic-Code
 *   c. REPLAY – gleicher Input → gleicher Output
 *   d. NEGATIV – falsche Phase, fehlende Felder, falsche Werte
 *
 * Signatur:
 *   generateScenario(fact, contract, templatePath, config) → { scenarioJson, errors }
 *   generateNegative(fact, contract) → { scenarioJson, errors }
 *
 * @module generate-scenario
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createValidationError } from "./shared-types.mjs";
import { validateScenario } from "./validate-scenario.mjs";

// ---------------------------------------------------------------------------
// ALLOWED-Map — gemeinsame + spezifische Platzhalter pro ContractKind (Spec S2 §3)
// ---------------------------------------------------------------------------

/**
 * Gemeinsame Platzhalter, die in allen 7 Templates vorkommen.
 * @type {ReadonlySet<string>}
 */
const COMMON_PLACEHOLDERS = Object.freeze(
  new Set([
    "SCENARIO_ID",
    "RELEASE_ID",
    "DESCRIPTION",
    "FACT_IDS",
    "TABLE_IDS",
    "INITIAL_STATE",
    "PLAYER_VIEW_PRECONDITIONS",
    "PLAYER_VISIBLE_DELTA",
    "ERROR_INTENT",
    "ERROR_DIAGNOSTIC_CODE",
    "ERROR_SEVERITY",
  ])
);

/**
 * Spezifische Platzhalter pro ContractKind (ohne Common).
 * @type {Readonly<Record<string, ReadonlySet<string>>>}
 */
const KIND_SPECIFIC_PLACEHOLDERS = Object.freeze({
  "rule-resolution": Object.freeze(
    new Set([
      "INTENT",
      "RNG_INPUTS",
      "EXPECTED_EVENTS",
      "STATE_DELTA",
      "EXPECTED_DIAGNOSTICS",
    ])
  ),
  "geometry-observation": Object.freeze(
    new Set([
      "UNITS",
      "VIEWER_ID",
      "VISIBLE_UNIT_IDS",
      "OBSERVATION_REQUEST",
      "OBSERVATION_RESULT",
      "DIAGNOSTICS",
    ])
  ),
  "projection-observation": Object.freeze(
    new Set([
      "CANONICAL_STATE",
      "VIEWER_ID",
      "OBSERVATION_QUERY",
      "VISIBLE_FIELDS",
      "HIDDEN_FIELDS",
      "DIAGNOSTICS",
    ])
  ),
  "persistence-roundtrip": Object.freeze(
    new Set([
      "OPERATION",
      "INPUT_STATE",
      "ARTIFACT_TYPE",
      "HASH_MATCH",
      "STATE_DELTA",
      "DIAGNOSTICS",
      "TAMPERED_INPUT",
      "DIAGNOSTIC_CODE",
    ])
  ),
  "network-protocol": Object.freeze(
    new Set([
      "SERVER_STATE",
      "MESSAGE_SEQUENCE",
      "EXPECTED_RESPONSES",
      "FINAL_SERVER_STATE",
      "DIAGNOSTICS",
    ])
  ),
  "policy-legality": Object.freeze(
    new Set([
      "PLAYER_PROJECTION",
      "LEGAL_ACTION_SET",
      "CONSTRAINTS",
      "EXPECTED_INTENT",
      "IS_LEGAL",
      "DIAGNOSTICS",
    ])
  ),
  "ui-capability": Object.freeze(
    new Set([
      "CAPABILITY",
      "PRECONDITIONS",
      "ACCESSIBILITY",
      "EXPECTED_RENDER",
      "DIAGNOSTICS",
    ])
  ),
});

/**
 * Vereinigte ALLOWED-Map: Common ∪ Kind-spezifisch pro ContractKind.
 * @type {Readonly<Record<string, ReadonlySet<string>>>}
 */
const ALLOWED = Object.freeze(
  Object.fromEntries(
    Object.keys(KIND_SPECIFIC_PLACEHOLDERS).map((kind) => {
      const combined = new Set(COMMON_PLACEHOLDERS);
      for (const p of KIND_SPECIFIC_PLACEHOLDERS[kind]) {
        combined.add(p);
      }
      return [kind, Object.freeze(combined)];
    })
  )
);

// ---------------------------------------------------------------------------
// 1. Template-Lader
// ---------------------------------------------------------------------------

/**
 * Lädt ein Template von `templatePath` als UTF-8-String.
 *
 * @param {string} templatePath – Pfad zur Template-Datei
 * @returns {string} Template-Rohstring
 * @throws {Error} Wenn Datei nicht existiert (TEMPLATE_NOT_FOUND)
 * @throws {Error} Wenn JSON.parse fehlschlägt (TEMPLATE_JSON_INVALID)
 */
function loadTemplateRaw(templatePath) {
  const resolvedPath = resolve(templatePath);

  if (!existsSync(resolvedPath)) {
    throw new Error(
      `TEMPLATE_NOT_FOUND: Template-Datei nicht gefunden: ${resolvedPath}`
    );
  }

  let raw;
  try {
    raw = readFileSync(resolvedPath, "utf-8");
  } catch (err) {
    throw new Error(
      `TEMPLATE_NOT_FOUND: Konnte Template nicht lesen: ${resolvedPath}\n${err.message}`
    );
  }

  // Hinweis: Der Template-Rohstring enthält {{PLACEHOLDER}} und ist
  // daher KEIN gültiges JSON. Die JSON-Validierung erfolgt NACH der
  // Platzhalter-Befüllung in fillTemplate().

  return raw;
}

/**
 * Extrahiert alle `{{PLACEHOLDER}}`-Namen aus einem Template-String.
 * Dedupliziert via Set.
 *
 * @param {string} templateRaw – Template-Rohstring
 * @returns {string[]} Deduplizierte Platzhalter-Namen (ohne `{{` `}}`)
 */
function extractPlaceholders(templateRaw) {
  const regex = /\{\{(\w+)\}\}/g;
  const names = new Set();
  let match;
  while ((match = regex.exec(templateRaw)) !== null) {
    names.add(match[1]);
  }
  return [...names];
}

// ---------------------------------------------------------------------------
// 2. fillTemplate — Platzhalter-Befüllung
// ---------------------------------------------------------------------------

/**
 * Ersetzt alle `{{PLACEHOLDER}}` im Template-Rohstring durch Werte aus der
 * `placeholderMap` und gibt den fertigen JSON-String zurück.
 *
 * Regeln:
 *   - Strings       → direkter Ersatz (Template hat umschließende Quotes)
 *   - Objekte/Arrays → JSON.stringify(value, null, 2)
 *   - null/undefined → "null"
 *   - Zahlen/Booleans → String(value)
 *
 * @param {string} templateRaw – Template-Rohstring mit `{{P}}`-Platzhaltern
 * @param {Record<string, unknown>} placeholderMap – Mapping `PLACEHOLDER → Wert`
 * @returns {string} Befüllter JSON-String
 * @throws {Error} TEMPLATE_MISSING_VALUE wenn ein Platzhalter nicht in der Map ist
 * @throws {Error} TEMPLATE_UNRESOLVED wenn nach Ersatz noch `{{…}}` übrig bleibt
 */
function fillTemplate(templateRaw, placeholderMap) {
  const regex = /\{\{(\w+)\}\}/g;

  const unknown = [];
  let result = templateRaw.replace(regex, (match, name) => {
    if (!(name in placeholderMap)) {
      // Unbekannte Platzhalter (z. B. "{{PLACEHOLDER}}" in _description)
      // werden als Dokumentationstext toleriert und unverändert gelassen.
      unknown.push(name);
      return match;
    }
    const value = placeholderMap[name];

    if (value === null || value === undefined) {
      return "null";
    }
    if (typeof value === "object") {
      // Kompakte Darstellung: Template liefert die äußere Einrückung.
      // Mehrzeiliges Pretty-Printing würde die JSON-Struktur brechen.
      return JSON.stringify(value);
    }
    if (typeof value === "string") {
      // String-Werte korrekt für JSON-Kontext escapen:
      // JSON.stringify liefert z. B. "Mein \"Text\"" – wir brauchen nur
      // den inneren Teil (ohne äußere Quotes), da das Template die Quotes
      // bereits besitzt ("{{DESCRIPTION}}" → "...escaped...").
      return JSON.stringify(value).slice(1, -1);
    }
    return String(value);
  });

  if (unknown.length > 0) {
    console.warn(
      `[generate-scenario] Unbekannte Platzhalter im Template (nicht in placeholderMap): ` +
        `${[...new Set(unknown)].join(", ")}. Werden als Text belassen.`
    );
  }

  // Prüfe, ob nach Ersatz noch bekannte, aber unaufgelöste {{…}} übrig sind
  // (d.h. Platzhalter die NICHT in unknown sind, aber trotzdem noch da)
  const remaining = result.match(regex);
  if (remaining) {
    // Filtere heraus, welche davon bekannt waren und trotzdem nicht ersetzt wurden
    const unresolved = remaining.filter((m) => {
      const name = m.slice(2, -2); // {{NAME}} → NAME
      return name in placeholderMap;
    });
    if (unresolved.length > 0) {
      throw new Error(
        `TEMPLATE_UNRESOLVED: Nach Befüllung verbleiben unaufgelöste Platzhalter: ${unresolved.join(", ")}`
      );
    }
  }

  // Validiere, dass das Ergebnis gültiges JSON ist
  try {
    JSON.parse(result);
  } catch (err) {
    throw new Error(
      `TEMPLATE_JSON_INVALID: Befülltes Template ist kein gültiges JSON.\n${err.message}`
    );
  }

  return result;
}

// ---------------------------------------------------------------------------
// 3. Placeholder-Map-Builder (pro ContractKind und Variante)
// ---------------------------------------------------------------------------

/**
 * Baut die vollständige placeholderMap für einen gegebenen ContractKind und
 * eine Variante (LEGAL, ERROR, REPLAY).
 *
 * @param {import("./shared-types.mjs").Fact} fact – Input-Fact
 * @param {import("./shared-types.mjs").Contract} contract – Input-Contract
 * @param {string} contractKind – ContractKind (7 Werte)
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant – Varianten-Typ
 * @returns {Record<string, unknown>} Mapping `PLACEHOLDER → Wert`
 */
function buildPlaceholderMap(fact, contract, contractKind, variant) {
  const map = {};

  // ── Gemeinsame Platzhalter ──────────────────────────────────────────

  const factId = fact.factId || fact.id || "unknown";
  const factPrefix = factId.split(".")[0];
  map["SCENARIO_ID"] = contract.scenarioId || `${contractKind}.${factPrefix}.${variant.toLowerCase()}`;
  map["RELEASE_ID"] = contract.releaseId || fact.ruleset || "standard-200-core-r1";
  map["DESCRIPTION"] =
    `Scenario for contract "${contract.contractId || 'unknown'}": ` +
    `${fact.statement ? fact.statement.substring(0, 100) : "(no statement)"}`;
  map["FACT_IDS"] = contract.factIds || contract.relevantFactIds || [];
  map["TABLE_IDS"] = [];
  map["INITIAL_STATE"] = contract.fixtureData ? contract.fixtureData.input : buildInitialState(contract, contractKind, variant);
  map["PLAYER_VIEW_PRECONDITIONS"] = buildPlayerViewPreconditions(contract, contractKind);
  map["PLAYER_VISIBLE_DELTA"] = buildPlayerVisibleDelta(contractKind);

  // NegativeCase-Common
  map["ERROR_INTENT"] = buildErrorIntent(contract, contractKind, variant);
  map["ERROR_DIAGNOSTIC_CODE"] =
    contract.diagnosticCodes && contract.diagnosticCodes.length > 0
      ? contract.diagnosticCodes[0]
      : "UNKNOWN_ERROR";
  map["ERROR_SEVERITY"] = variant === "LEGAL" ? "warning" : "error";

  // ── Kind-spezifische Platzhalter ────────────────────────────────────

  switch (contractKind) {
    case "rule-resolution": {
      map["INTENT"] = buildIntent(fact, contract, variant);
      map["RNG_INPUTS"] = [];
      map["EXPECTED_EVENTS"] = buildExpectedEvents(contract, variant);
      map["STATE_DELTA"] = {};
      map["EXPECTED_DIAGNOSTICS"] =
        contract.fixtureData && contract.fixtureData.expected && contract.fixtureData.expected.diagnostics
          ? contract.fixtureData.expected.diagnostics.map(d => ({
              code: d.code,
              severity: d.severity || "error",
              message: `Diagnostic: ${d.code}${d.field ? ' (' + d.field + ')' : ''}`,
              ruleRef: { factId: (contract.factIds || contract.relevantFactIds || ["unknown"])[0] }
            }))
          : variant === "ERROR" ? buildDiagnosticsArray(contract, "error") : [];
      break;
    }

    case "geometry-observation": {
      const units = buildUnits(contract);
      const unitIds = units.map(u => u.unitId);
      map["UNITS"] = units;
      map["VIEWER_ID"] = "p1";
      map["VISIBLE_UNIT_IDS"] = unitIds.length > 0 ? unitIds : ["unit-1"];
      map["OBSERVATION_REQUEST"] = buildObservationRequest(contract);
      map["OBSERVATION_RESULT"] = {
        geometryPolicyId: "adr-006-geometry-coordinate-system",
        edgeCenters: units.map(u => ({
          unitId: u.unitId,
          frontCenter: { xUd: 10, yUd: 20 },
          rearCenter: { xUd: 9, yUd: 20 },
          rightFlankCenter: { xUd: 10, yUd: 20.5 },
          leftFlankCenter: { xUd: 10, yUd: 19.5 }
        }))
      };
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      map["PLAYER_VISIBLE_DELTA"] = {};
      break;
    }

    case "projection-observation": {
      map["CANONICAL_STATE"] = {};
      map["VIEWER_ID"] = "p1";
      map["OBSERVATION_QUERY"] = "visible-units";
      map["VISIBLE_FIELDS"] = contract.requiredFields || [];
      map["HIDDEN_FIELDS"] = [];
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      break;
    }

    case "persistence-roundtrip": {
      map["OPERATION"] = variant === "LEGAL" ? "save" : "load";
      map["INPUT_STATE"] = {};
      map["ARTIFACT_TYPE"] = "replay-artifact";
      map["HASH_MATCH"] = true;
      map["STATE_DELTA"] = {};
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      map["TAMPERED_INPUT"] = variant === "ERROR" ? { tampered: true } : null;
      map["DIAGNOSTIC_CODE"] =
        contract.diagnosticCodes && contract.diagnosticCodes.length > 0
          ? contract.diagnosticCodes[0]
          : "INTEGRITY_FAILURE";
      break;
    }

    case "network-protocol": {
      map["SERVER_STATE"] = {};
      map["MESSAGE_SEQUENCE"] = [{ type: "connect", id: "msg-1" }];
      map["EXPECTED_RESPONSES"] = [{ type: "ack", id: "resp-1" }];
      map["FINAL_SERVER_STATE"] = { connected: true };
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      break;
    }

    case "policy-legality": {
      map["PLAYER_PROJECTION"] = {};
      map["LEGAL_ACTION_SET"] = contract.requiredFields || [];
      map["CONSTRAINTS"] = [];
      map["EXPECTED_INTENT"] = { action: "move" };
      map["IS_LEGAL"] = variant === "LEGAL" ? true : false;
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      break;
    }

    case "ui-capability": {
      map["CAPABILITY"] = "tooltip";
      map["PRECONDITIONS"] = {};
      map["ACCESSIBILITY"] = { ariaLabel: "unit-tooltip" };
      map["EXPECTED_RENDER"] = { type: "tooltip", content: "Unit Info" };
      map["DIAGNOSTICS"] =
        variant === "ERROR"
          ? buildDiagnosticsArray(contract, "error")
          : [];
      break;
    }

    default:
      throw new Error(
        `SCENARIO_INVALID_CONTRACT_KIND: Unbekannter ContractKind "${contractKind}".`
      );
  }

  return map;
}

// ---------------------------------------------------------------------------
// 3a. Hilfsfunktionen für die Platzhalter-Befüllung
// ---------------------------------------------------------------------------

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} contractKind
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant
 * @returns {object}
 */
function buildInitialState(contract, contractKind, variant) {
  const state = {};
  if (contract.requiredFields && contract.requiredFields.length > 0) {
    for (const field of contract.requiredFields) {
      state[field] = variant === "ERROR" ? "__INVALID__" : "valid-value";
    }
  }
  // T2: geometry-observation hat strukturierten initialState
  if (contractKind === "geometry-observation") {
    // Speziell für T2: initialState wird NUR im Template selbst behandelt
    // (hat geometryPolicyId + units). Hier nur Basisfelder.
    return state;
  }
  return state;
}

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} contractKind
 * @returns {object}
 */
function buildPlayerViewPreconditions(contract, contractKind) {
  if (contractKind === "geometry-observation") {
    const unitIds = contract.requiredFields && contract.requiredFields.length > 0
      ? contract.requiredFields : ["unit-1"];
    return {
      viewerId: "p1",
      visibleUnitIds: unitIds,
    };
  }
  return {
    viewerId: "p1",
    visibleUnitIds: [],
  };
}

/**
 * @param {string} contractKind
 * @returns {object}
 */
function buildPlayerVisibleDelta(contractKind) {
  return {};
}

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} contractKind
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant
 * @returns {object}
 */
function buildErrorIntent(contract, contractKind, variant) {
  if (variant === "LEGAL") {
    return { action: "valid-action" };
  }
  if (variant === "ERROR") {
    return { action: "__INVALID_ACTION__" };
  }
  // REPLAY
  return { action: "valid-action" };
}

/**
 * @param {import("./shared-types.mjs").Fact} fact
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant
 * @returns {object}
 */
function buildIntent(fact, contract, variant) {
  if (variant === "LEGAL" || variant === "REPLAY") {
    return { action: "apply-rule", factId: fact.id };
  }
  return { action: "__INVALID_ACTION__", factId: fact.id };
}

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant
 * @returns {object[]}
 */
function buildExpectedEvents(contract, variant) {
  if (variant === "LEGAL" || variant === "REPLAY") {
    if (contract.expectedEvents && contract.expectedEvents.length > 0) {
      return contract.expectedEvents.map((e, i) => ({
        eventType: e,
        sequenceIndex: i,
      }));
    }
    return [{ eventType: "rule-applied", sequenceIndex: 0 }];
  }
  return [];
}

/**
 * Baut ein Diagnostics-Array aus contract.diagnosticCodes.
 *
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {"error"|"warning"} severity
 * @returns {object[]}
 */
function buildDiagnosticsArray(contract, severity) {
  if (contract.diagnosticCodes && contract.diagnosticCodes.length > 0) {
    return contract.diagnosticCodes.map((code) => ({
      code,
      severity,
      message: `Diagnostic: ${code}`,
      ruleRef: { factId: resolveSourceFactId(contract) },
    }));
  }
  return [
    {
      code: "UNKNOWN_ERROR",
      severity,
      message: "Generic error diagnostic",
      ruleRef: { factId: resolveSourceFactId(contract) },
    },
  ];
}

/**
 * Resolves the best source reference for a diagnostic factId.
 * Falls back through: factIds → contractId → "operational"
 */
function resolveSourceFactId(contract) {
  if (contract.factIds && contract.factIds.length > 0) return contract.factIds[0];
  if (contract.relevantFactIds && contract.relevantFactIds.length > 0) return contract.relevantFactIds[0];
  if (contract.contractId) return 'operational.' + contract.contractId;
  return "operational.unknown";
}

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @returns {object[]}
 */
function buildUnits(contract) {
  if (contract.requiredFields && contract.requiredFields.length > 0) {
    return contract.requiredFields.map((f) => ({
      unitId: f,
      baseProfileId: 'heavy-infantry',
      position: { xUd: 0, yUd: 0 },
      facingDegrees: 0
    }));
  }
  return [{ unitId: "unit-1", baseProfileId: 'heavy-infantry', position: { xUd: 0, yUd: 0 }, facingDegrees: 0 }];
}

/**
 * @param {import("./shared-types.mjs").Contract} contract
 * @returns {object}
 */
function buildObservationRequest(contract) {
  return {
    kind: "derive-edge-centers",
    unitIds: contract.requiredFields || ["unit-1"]
  };
}

// ---------------------------------------------------------------------------
// 4. HAUPTFUNKTION: generateScenario
// ---------------------------------------------------------------------------

/**
 * Generiert ein Scenario-JSON aus Fact, Contract und Template.
 *
 * Ablauf:
 *   1. Lade Template (JSON-Vorlage)
 *   2. Identifiziere contractKind aus Contract
 *   3. Baue placeholderMap (LEGAL-Variante)
 *   4. Fülle Platzhalter via fillTemplate()
 *   5. Validiere mit validateScenario()
 *   6. Bei ❌ → leeres scenarioJson + errors (KEIN defektes Scenario ausgeben)
 *
 * @param {import("./shared-types.mjs").Fact} fact – Input-Fact
 * @param {import("./shared-types.mjs").Contract} contract – Input-Contract
 * @param {string} templatePath – Pfad zum Template (z. B. "./config/templates/rule-resolution.json")
 * @param {import("./shared-types.mjs").ProjectConfig} config – Projekt-Konfiguration
 * @returns {{ scenarioJson: string; errors: import("./shared-types.mjs").ValidationError[] }}
 */
export function generateScenario(fact, contract, templatePath, config) {
  const errors = [];

  // 1. Template laden
  let templateRaw;
  try {
    templateRaw = loadTemplateRaw(templatePath);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/template",
        details: `Template konnte nicht geladen werden: ${templatePath}`,
      })
    );
    return { scenarioJson: "", errors };
  }

  // 2. contractKind identifizieren
  const contractKind = contract.contractKind;

  // 3. Platzhalter extrahieren

  // Variant aus contract oder Fallback
  const variant = (contract.variant || 'legal').toUpperCase();

  // 3. Platzhalter extrahieren
  const placeholders = extractPlaceholders(templateRaw);

  if (placeholders.length === 0) {
    console.warn(
      `[generate-scenario] Template für "${contractKind}" hat keine Platzhalter.`
    );
  }

  // Prüfe, ob alle Platzhalter in ALLOWED[contractKind] sind
  const allowed = ALLOWED[contractKind];
  if (!allowed) {
    errors.push(
      createValidationError({
        code: "SCENARIO_INVALID_CONTRACT_KIND",
        message: `Unbekannter ContractKind "${contractKind}".`,
        path: "/contractKind",
        details: `Gültig: ${Object.keys(ALLOWED).join(", ")}`,
      })
    );
    return { scenarioJson: "", errors };
  }

  const unknownPlaceholders = placeholders.filter((p) => !allowed.has(p));
  if (unknownPlaceholders.length > 0) {
    console.warn(
      `[generate-scenario] Unbekannte Platzhalter in Template "${contractKind}": ` +
        `${unknownPlaceholders.join(", ")}. Werden trotzdem befüllt (Toleranz-Modus).`
    );
  }

  // 3. LEGAL-Variante: placeholderMap bauen
  let placeholderMap;
  try {
    placeholderMap = buildPlaceholderMap(fact, contract, contractKind, variant);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/placeholderMap",
        details: "Fehler beim Bauen der Placeholder-Map.",
      })
    );
    return { scenarioJson: "", errors };
  }

  // 4. Platzhalter befüllen
  let scenarioJson;
  try {
    scenarioJson = fillTemplate(templateRaw, placeholderMap);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/fillTemplate",
        details: "Fehler beim Befüllen des Templates.",
      })
    );
    return { scenarioJson: "", errors };
  }

  // 5. Validierung via validateScenario()
  let validationResult;
  try {
    validationResult = validateScenario(scenarioJson, contract.allFacts || [fact], config);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: `validateScenario warf einen Fehler: ${err.message}`,
        path: "/validate",
        details: err.stack,
      })
    );
    return { scenarioJson: "", errors };
  }

  // 6. Bei ❌ → leeres scenarioJson + errors
  if (!validationResult.passed) {
    return { scenarioJson: "", errors: validationResult.errors };
  }

  // Alles gut
  return { scenarioJson, errors: [] };
}

// ---------------------------------------------------------------------------
// 4b. VARIANTEN-HELFER: generateScenarioVariant
// ---------------------------------------------------------------------------

/**
 * Interne Hilfsfunktion zum Generieren einer spezifischen Variante
 * (LEGAL, ERROR, REPLAY).
 *
 * @param {import("./shared-types.mjs").Fact} fact
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} templatePath
 * @param {import("./shared-types.mjs").ProjectConfig} config
 * @param {"LEGAL"|"ERROR"|"REPLAY"} variant
 * @returns {{ scenarioJson: string; errors: import("./shared-types.mjs").ValidationError[] }}
 */
function generateVariant(fact, contract, templatePath, config, variant) {
  const errors = [];

  let templateRaw;
  try {
    templateRaw = loadTemplateRaw(templatePath);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/template",
        details: `Template konnte nicht geladen werden: ${templatePath}`,
      })
    );
    return { scenarioJson: "", errors };
  }

  const contractKind = contract.contractKind;

  let placeholderMap;
  try {
    placeholderMap = buildPlaceholderMap(fact, contract, contractKind, variant);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/placeholderMap",
      })
    );
    return { scenarioJson: "", errors };
  }

  let scenarioJson;
  try {
    scenarioJson = fillTemplate(templateRaw, placeholderMap);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: err.message,
        path: "/fillTemplate",
      })
    );
    return { scenarioJson: "", errors };
  }

  // Validierung
  let validationResult;
  try {
    validationResult = validateScenario(scenarioJson, contract.allFacts || [fact], config);
  } catch (err) {
    errors.push(
      createValidationError({
        code: "SCENARIO_JSON_INVALID",
        message: `validateScenario warf einen Fehler: ${err.message}`,
        path: "/validate",
      })
    );
    return { scenarioJson: "", errors };
  }

  if (!validationResult.passed) {
    return { scenarioJson: "", errors: validationResult.errors };
  }

  return { scenarioJson, errors: [] };
}

// ---------------------------------------------------------------------------
// 5. NEGATIV-GENERATOR: generateNegative
// ---------------------------------------------------------------------------

/**
 * Generiert Negativfall-Szenarien (falsche Phase, fehlende Felder, falsche Werte).
 *
 * Produziert 3 Negativ-Varianten:
 *   1. PHASE_STATE_MISMATCH  – Intent in falscher Phase
 *   2. INCOMPLETE_VALUES     – Pflichtfeld fehlt im initialState
 *   3. INVALID_VALUE         – Feld hat ungültigen Wert
 *
 * @param {import("./shared-types.mjs").Fact} fact – Input-Fact
 * @param {import("./shared-types.mjs").Contract} contract – Input-Contract
 * @returns {{ scenarioJson: string; errors: import("./shared-types.mjs").ValidationError[] }}
 */
export function generateNegative(fact, contract) {
  const contractKind = contract.contractKind;
  const factPrefix = fact.id ? fact.id.split(".")[0] : "unknown";
  const scenarioId = `${contractKind}.${factPrefix}.negative`;

  // Baue ein minimales Negativ-Scenario
  const scenario = {
    scenarioId: scenarioId,
    contractKind: contractKind,
    description: `NEGATIVE: ${contract.contractId} — ${fact.statement ? fact.statement.substring(0, 80) : ""}`,
    recordDependencies: {
      factIds: contract.relevantFactIds || [],
      procedureIds: [],
      decisionTableIds: [],
    },
    initialState: buildNegativeInitialState(contract),
    playerViewPreconditions: { viewerId: "p1", visibleUnitIds: [] },
    expected: {
      playerVisibleDelta: {},
      diagnostics: buildNegativeDiagnostics(contract),
    },
    replayCheck: {
      requiredForReplayIdentity: true,
    },
  };

  let scenarioJson;
  try {
    scenarioJson = JSON.stringify(scenario, null, 2);
  } catch (err) {
    return {
      scenarioJson: "",
      errors: [
        createValidationError({
          code: "SCENARIO_JSON_INVALID",
          message: `Negativ-Scenario konnte nicht serialisiert werden: ${err.message}`,
          path: "/",
        }),
      ],
    };
  }

  return { scenarioJson, errors: [] };
}

/**
 * Baut einen initialState für Negativfälle:
 *   - Wrong phase → validPhases[0] wird durch falsche Phase ersetzt (wird via diagnostics signalisiert)
 *   - Missing required field → requiredFields werden weggelassen
 *   - Invalid value → Felder bekommen "__INVALID__" als Wert
 *
 * @param {import("./shared-types.mjs").Contract} contract
 * @returns {object}
 */
function buildNegativeInitialState(contract) {
  const state = {};

  // PHASE_STATE_MISMATCH: falsche Phase setzen
  if (contract.validPhases && contract.validPhases.length > 0) {
    state.phase = "__WRONG_PHASE__";
  }

  // INCOMPLETE_VALUES: requiredFields absichtlich weglassen
  // (nur einige setzen, nicht alle)
  if (contract.requiredFields && contract.requiredFields.length > 0) {
    // Nur das erste Feld setzen (Rest fehlt → INCOMPLETE_VALUES)
    state[contract.requiredFields[0]] = "valid-value";
    // Rest wird absichtlich NICHT gesetzt
  }

  // INVALID_VALUE: explizit invaliden Wert hinzufügen
  state.__invalidField__ = "__INVALID_VALUE__";

  return state;
}

/**
 * Baut Diagnostic-Einträge für Negativfälle:
 *   - PHASE_STATE_MISMATCH
 *   - INCOMPLETE_VALUES
 *   - INVALID_VALUE
 *
 * @param {import("./shared-types.mjs").Contract} contract
 * @returns {object[]}
 */
function buildNegativeDiagnostics(contract) {
  const factRef = contract.relevantFactIds?.[0] || "unknown";

  return [
    {
      code: "PHASE_STATE_MISMATCH",
      severity: "error",
      message: "Intent does not match current phase",
      ruleRef: { factId: factRef },
    },
    {
      code: "INCOMPLETE_VALUES",
      severity: "error",
      message: "Required fields are missing from initialState",
      ruleRef: { factId: factRef },
    },
    {
      code: "INVALID_VALUE",
      severity: "error",
      message: "A field contains an invalid value",
      ruleRef: { factId: factRef },
    },
  ];
}

// ---------------------------------------------------------------------------
// 6. ZUSÄTZLICHE EXPORTS
// ---------------------------------------------------------------------------

/**
 * Generiert ein Scenario in der ERROR-Variante.
 * (Invalider intent → diagnostics mit Diagnostic-Code)
 *
 * @param {import("./shared-types.mjs").Fact} fact
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} templatePath
 * @param {import("./shared-types.mjs").ProjectConfig} config
 * @returns {{ scenarioJson: string; errors: import("./shared-types.mjs").ValidationError[] }}
 */
export function generateErrorScenario(fact, contract, templatePath, config) {
  return generateVariant(fact, contract, templatePath, config, "ERROR");
}

/**
 * Generiert ein Scenario in der REPLAY-Variante.
 * (Gleicher Input → gleicher Output, Determinismus-Prüfung)
 *
 * @param {import("./shared-types.mjs").Fact} fact
 * @param {import("./shared-types.mjs").Contract} contract
 * @param {string} templatePath
 * @param {import("./shared-types.mjs").ProjectConfig} config
 * @returns {{ scenarioJson: string; errors: import("./shared-types.mjs").ValidationError[] }}
 */
export function generateReplayScenario(fact, contract, templatePath, config) {
  return generateVariant(fact, contract, templatePath, config, "REPLAY");
}

/**
 * Gibt die ALLOWED-Map zurück (welche Platzhalter pro ContractKind erlaubt sind).
 *
 * @returns {Readonly<Record<string, ReadonlySet<string>>>}
 */
export function getAllowedMap() {
  return ALLOWED;
}

/**
 * Validiert, ob ein gegebener Platzhalter-Name für einen ContractKind erlaubt ist.
 *
 * @param {string} placeholderName – Platzhalter-Name (z. B. "FACT_IDS")
 * @param {string} contractKind – ContractKind
 * @returns {boolean}
 */
export function isPlaceholderAllowed(placeholderName, contractKind) {
  const allowed = ALLOWED[contractKind];
  if (!allowed) return false;
  return allowed.has(placeholderName);
}

/**
 * Extrahiert alle `{{PLACEHOLDER}}`-Namen aus einem Template und prüft
 * gegen die ALLOWED-Map.
 *
 * @param {string} templatePath – Pfad zur Template-Datei
 * @param {string} contractKind – ContractKind für die Validierung
 * @returns {{ placeholders: string[]; unknown: string[] }}
 */
export function validateTemplatePlaceholders(templatePath, contractKind) {
  const raw = loadTemplateRaw(templatePath);
  const placeholders = extractPlaceholders(raw);
  const allowed = ALLOWED[contractKind];

  if (!allowed) {
    return { placeholders, unknown: placeholders };
  }

  const unknown = placeholders.filter((p) => !allowed.has(p));
  return { placeholders, unknown };
}
