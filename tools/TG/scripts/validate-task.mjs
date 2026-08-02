/**
 * validate-task.mjs — Modul 2: Task-Card-Validator
 *
 * Prüft eine generierte Task-Card (Markdown) gegen die 13 Validierungsregeln.
 * Wird von generate-task.mjs als Post-Check aufgerufen und von test-writer für TDD genutzt.
 *
 * Regeln:
 *   3 BLOCKER:  NO_SCHEMA_PATHS_IN_RULE, ALL_FACT_IDS_SOURCE_LOCKED, SCENARIO_KEYS_IN_STATE_SCHEMA
 *   8 ERROR:    TASK_KEYS_MATCH_SCENARIO, SEVERITY_MATCHES_SCENARIO, DIAGNOSTIC_CODES_MATCH_SCENARIO,
 *               NO_MAGIC_VALUES, IMMUTABILITY_TEST_PRESENT, REPLAY_TEST_PRESENT, NO_AS_NEVER_CAST,
 *               REDUCER_IMPORTS_STATE_TYPE
 *   2 WARNING:  INTERFACES_HAVE_RULE, USECASE_PRESENT
 *
 * @module validate-task
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';

// ---------------------------------------------------------------------------
// JSDoc Interfaces (für IDE-Unterstützung)
// ---------------------------------------------------------------------------

/**
 * @typedef {import('./shared-types.mjs').ValidationError} ValidationError
 * @typedef {import('./shared-types.mjs').ProjectConfig} ProjectConfig
 * @typedef {import('./shared-types.mjs').Fact} Fact
 * @typedef {import('./shared-types.mjs').Scenario} Scenario
 */

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

/**
 * Extrahiert alle Fact-IDs aus einem Task-Markdown-String.
 * Sucht nach:
 *   - `@rule fact.id.here` Direktiven
 *   - `factIds:` Listen (JSON-Array oder YAML-Flow-Style)
 *   - `ruleSources` mit factId-Angaben
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @returns {string[]} Liste eindeutiger Fact-IDs
 */
function extractFactIds(taskMd) {
    const ids = new Set();

    // @rule fact-id — das @-Zeichen muss escaped werden, da es in Regex kein Sonderzeichen ist
    const ruleRe = /@rule\s+([\w][\w.\-]*)/g;
    let match;
    while ((match = ruleRe.exec(taskMd)) !== null) {
        ids.add(match[1]);
    }

    // factIds: ["id1", "id2"] oder factIds: [id1, id2]
    const factIdsRe = /factIds:\s*\[([^\]]*)\]/gi;
    while ((match = factIdsRe.exec(taskMd)) !== null) {
        const inner = match[1];
        // Extrahiere einzelne Bezeichner (mit oder ohne Quotes)
        const idRe = /["']?([\w][\w.\-]*)["']?/g;
        let idMatch;
        while ((idMatch = idRe.exec(inner)) !== null) {
            if (idMatch[1] && idMatch[1].length > 0) {
                ids.add(idMatch[1]);
            }
        }
    }

    // ruleSources Einträge: | `some.id` | ...
    const ruleSourceRe = /\|\s*`([\w][\w.\-]*)`\s*\|/g;
    while ((match = ruleSourceRe.exec(taskMd)) !== null) {
        ids.add(match[1]);
    }

    return [...ids];
}

/**
 * Extrahiert alle Interface-Namen aus einem Task-Markdown-String.
 * Sucht nach `interface InterfaceName {` Mustern (auch mit `export` oder `readonly`).
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @returns {string[]} Liste eindeutiger Interface-Namen
 */
function extractInterfaces(taskMd) {
    const ifaces = new Set();
    const ifaceRe = /(?:export\s+)?interface\s+(\w+)\s*(?:\{|extends)/g;
    let match;
    while ((match = ifaceRe.exec(taskMd)) !== null) {
        ifaces.add(match[1]);
    }
    return [...ifaces];
}

/**
 * Extrahiert Diagnostic-Codes aus der Task-Card.
 * Sucht nach assert.equal(diag.code, "XXX") Mustern und code: "XXX" in Diagnostic-Definitionen.
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @returns {string[]} Liste eindeutiger Diagnostic-Codes
 */
function extractDiagnosticCodes(taskMd) {
    const codes = new Set();

    // assert.equal(diag.code, "XXX")
    const assertRe = /diag\.code,\s*["']([^"']+)["']/g;
    let match;
    while ((match = assertRe.exec(taskMd)) !== null) {
        codes.add(match[1]);
    }

    // code: "XXX" in Diagnostic-Objekten
    const codeRe = /code:\s*["']([^"']+)["']/g;
    while ((match = codeRe.exec(taskMd)) !== null) {
        codes.add(match[1]);
    }

    return [...codes];
}

/**
 * Extrahiert Severity-Werte aus der Task-Card.
 * Sucht nach severity: "XXX" Mustern.
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @returns {string[]} Liste eindeutiger Severity-Werte
 */
function extractSeverities(taskMd) {
    const severities = new Set();
    const sevRe = /severity:\s*["']([^"']+)["']/g;
    let match;
    while ((match = sevRe.exec(taskMd)) !== null) {
        severities.add(match[1]);
    }
    return [...severities];
}

/**
 * Extrahiert Test-Assertion-Keys aus der Task-Card.
 * Sucht nach assert.equal(state["key"], ...) und assert.equal(event.type, ...) und
 * assert.equal(diag.code, ...) Mustern, um einen Vergleich mit Scenario-Daten zu ermöglichen.
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @returns {{ eventTypes: string[], deltaKeys: string[], diagCodes: string[] }}
 */
function extractTestKeys(taskMd) {
    const eventTypes = new Set();
    const deltaKeys = new Set();
    const diagCodes = new Set();

    // assert.equal(result.events[0].type, "XXX", ...) — alle events[index].type-Pattern
    // Auch: event.type, "XXX" (legacy)
    const eventRe = /\.type,\s*["']([^"']+)["']/g;
    let match;
    while ((match = eventRe.exec(taskMd)) !== null) {
        eventTypes.add(match[1]);
    }

    // assert.equal(state["key"], ...) oder result.events[0]["key"]
    const stateRe = /\[["']([^"']+)["']\]/g;
    while ((match = stateRe.exec(taskMd)) !== null) {
        deltaKeys.add(match[1]);
    }

    // assert.equal(diagnostics[i].code, "XXX") — alle .code-Pattern
    const diagRe = /\.code,\s*["']([^"']+)["']/g;
    while ((match = diagRe.exec(taskMd)) !== null) {
        diagCodes.add(match[1]);
    }

    return {
        eventTypes: [...eventTypes],
        deltaKeys: [...deltaKeys],
        diagCodes: [...diagCodes]
    };
}

/**
 * Lädt das kanonische State-Schema (canonical-state.schema.json) aus dem Schema-Verzeichnis.
 *
 * @param {string} schemaDir — Pfad zum Schema-Verzeichnis (z. B. "./data/schemas/")
 * @returns {object|null} Das Schema-Objekt oder null bei Fehler
 */
function loadCanonicalStateSchema(schemaDir) {
    const schemaPath = join(schemaDir, 'contracts', 'canonical-state.schema.json');
    try {
        if (!existsSync(schemaPath)) {
            return null;
        }
        const raw = readFileSync(schemaPath, 'utf-8');
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Prüft, ob ein Delta-Key-Pfad im kanonischen State-Schema existiert.
 * Der Pfad ist z. B. "units.u1.position.xUd".
 * Array-Element-Identifier (wie "u1") werden übersprungen.
 *
 * @param {string} deltaKey — Der Delta-Key (dot-separated Pfad)
 * @param {object} schema — Das geladene JSON-Schema
 * @returns {boolean} true wenn der Pfad im Schema existiert
 */
function deltaKeyExistsInSchema(deltaKey, schema) {
    if (!schema || !schema.properties) {
        return false;
    }

    const segments = deltaKey.split('.');
    let current = { properties: schema.properties, type: 'object' };
    let segIdx = 0;

    while (segIdx < segments.length) {
        const seg = segments[segIdx];

        // Wenn current ein Array-Typ ist
        if (current.type === 'array' || (Array.isArray(current.type) && current.type.includes('array'))) {
            if (!current.items) {
                return false;
            }

            // Der aktuelle Segment könnte ein Array-Element-Identifier sein (z.B. "u1")
            // Prüfe: wenn items ein object mit properties hat UND seg eine bekannte Property ist,
            // dann ist es KEIN Element-Identifier.
            // Wenn seg KEINE Property in items.properties ist, dann ist es ein Element-Identifier
            // und wird übersprungen.
            if (current.items.properties && current.items.properties[seg]) {
                // seg ist eine echte Property im items-Objekt → navigiere hinein
                current = current.items.properties[seg];
                segIdx++;
            } else {
                // seg ist ein Array-Element-Identifier → überspringe und gehe in items
                current = current.items;
                segIdx++;
                // Wir bleiben im selben "current" (dem items-Objekt) für das nächste Segment
            }
            continue;
        }

        // current ist ein object → suche seg in properties
        if (current.properties && current.properties[seg]) {
            current = current.properties[seg];
            segIdx++;
            continue;
        }

        // seg nicht gefunden → wenn current noch properties hat, aber seg nicht darin ist
        if (current.properties && !current.properties[seg]) {
            return false;
        }

        // Kein properties, kein array → Endknoten erreicht
        // Wenn noch Segmente übrig sind, ist der Pfad zu tief
        return segIdx === segments.length;
    }

    return true;
}

/**
 * Lädt alle Konstanten-Namen aus dem Konstanten-Verzeichnis.
 * Durchsucht .ts- und .mjs-Dateien nach export const NAME = ... Mustern.
 *
 * @param {string} constantsDir — Pfad zum Konstanten-Verzeichnis
 * @returns {{ names: Set<string>, available: boolean }}
 */
function loadConstantNames(constantsDir) {
    const names = new Set();

    if (!constantsDir || !existsSync(constantsDir)) {
        return { names, available: false };
    }

    try {
        const entries = readdirSync(constantsDir, { withFileTypes: true, recursive: true });
        for (const entry of entries) {
            if (!entry.isFile()) continue;
            const ext = extname(entry.name).toLowerCase();
            if (ext !== '.ts' && ext !== '.mjs' && ext !== '.js') continue;

            const fullPath = join(entry.parentPath || constantsDir, entry.name);
            try {
                const content = readFileSync(fullPath, 'utf-8');
                // Suche nach "export const NAME = ..." oder "const NAME = ..."
                const constRe = /(?:export\s+)?const\s+(\w+)\s*[:=]/g;
                let match;
                while ((match = constRe.exec(content)) !== null) {
                    names.add(match[1]);
                }
            } catch {
                // Datei nicht lesbar → ignorieren
            }
        }
    } catch {
        // Verzeichnis nicht lesbar
        return { names, available: false };
    }

    return { names, available: names.size > 0 };
}

/**
 * Erkennt potenzielle Magic-Values in der Task-Card.
 * Magic Values sind regel-relevante Strings oder Zahlen, die als Literale im Code stehen,
 * anstatt über Konstanten referenziert zu werden.
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @param {Set<string>} constantNames — Namen aller verfügbaren Konstanten
 * @returns {string[]} Liste erkannter Magic-Value-Fundstellen
 */
function detectMagicValues(taskMd, constantNames) {
    const findings = [];

    // Suche in Code-Blöcken nach Literal-Werten
    const codeBlockRe = /```(?:ts|typescript|js|javascript)?\s*\n([\s\S]*?)```/g;
    let blockMatch;

    while ((blockMatch = codeBlockRe.exec(taskMd)) !== null) {
        const code = blockMatch[1];

        // Numerische Literale (nicht 0, 1, -1, die oft als Indizes/Flags ok sind)
        const numRe = /(?<![.\w])(-?\d{2,}(?:\.\d+)?)(?![.\w])/g;
        let numMatch;
        while ((numMatch = numRe.exec(code)) !== null) {
            const val = numMatch[1];
            findings.push(`Magic-Number "${val}" in Code (Zeile ~${getApproxLine(code, numMatch.index)})`);
        }

        // String-Literale die wie IDs oder Regelwerte aussehen (nicht in assert/test-Kontext)
        const strRe = /["']([A-Z][A-Z_]{2,})["']/g;
        let strMatch;
        while ((strMatch = strRe.exec(code)) !== null) {
            const val = strMatch[1];
            // Überspringe wenn es eine bekannte Konstante ist oder in assert-Kontext steht
            if (!constantNames.has(val)) {
                const lineStart = code.lastIndexOf('\n', strMatch.index) + 1;
                const lineEnd = code.indexOf('\n', strMatch.index);
                const line = code.substring(lineStart, lineEnd === -1 ? code.length : lineEnd);
                // Überspringe wenn es in assert oder test-Kontext ist
                if (!/assert\.|describe\(|it\(|test\(/.test(line)) {
                    findings.push(`Magic-String "${val}" in Code`);
                }
            }
        }
    }

    return findings;
}

/**
 * Hilfsfunktion: schätzt die Zeilennummer in einem Code-Block anhand der Position.
 *
 * @param {string} code — Code-Block-Inhalt
 * @param {number} index — Zeichenposition
 * @returns {number} ungefähre Zeilennummer (1-basiert)
 */
function getApproxLine(code, index) {
    let line = 1;
    for (let i = 0; i < index && i < code.length; i++) {
        if (code[i] === '\n') line++;
    }
    return line;
}

/**
 * Erzeugt einen ValidationError mit allen erforderlichen Feldern.
 *
 * @param {string} ruleId — Regel-ID
 * @param {'blocker'|'error'|'warning'} severity — Schweregrad
 * @param {string} message — Fehlermeldung
 * @param {string} [location] — Fundstelle
 * @param {string} [suggestion] — Korrekturvorschlag
 * @param {string} [code] — Maschinenlesbarer Fehlercode
 * @returns {ValidationError}
 */
function makeError(ruleId, severity, message, location, suggestion, code) {
    return {
        ruleId,
        severity,
        message,
        ...(location && { location }),
        ...(suggestion && { suggestion }),
        ...(code && { code })
    };
}

// ---------------------------------------------------------------------------
// Hauptexport: validateTask
// ---------------------------------------------------------------------------

/**
 * Validiert eine generierte Task-Card (Markdown) gegen die 13 Validierungsregeln.
 *
 * @param {string} taskMd — Task-Card als Markdown-String
 * @param {Scenario|null} scenario — Das zugehörige Scenario (oder null wenn nicht verfügbar)
 * @param {string} constantsDir — Pfad zum Konstanten-Inventar (aus project-config.json.constantsDir)
 * @param {ProjectConfig} config — Projekt-Konfiguration (für usecasePolicy u.a.)
 * @param {Fact[]} [facts] — OPTIONAL. Array von Fact-Objekten für source-locked-Prüfung.
 * @returns {{ passed: boolean, errors: ValidationError[] }}
 */
export function validateTask(taskMd, scenario, constantsDir, config, facts) {
    /** @type {ValidationError[]} */
    const errors = [];

    // -----------------------------------------------------------------------
    // Edge Case: Leerer Task
    // -----------------------------------------------------------------------
    if (!taskMd || taskMd.trim() === '') {
        return {
            passed: false,
            errors: [makeError(
                'EMPTY_TASK',
                'blocker',
                'Task-Card ist leer oder enthält keinen Text.',
                undefined,
                'Stelle sicher, dass die Task-Card einen Inhalt hat.',
                'EMPTY_TASK'
            )]
        };
    }

    // -----------------------------------------------------------------------
    // Vorbereitung: Daten für Regeln sammeln
    // -----------------------------------------------------------------------
    const scenarioAvailable = scenario !== null && scenario !== undefined;
    const constantNames = loadConstantNames(constantsDir);
    const constantsAvailable = constantNames.available;
    const schema = loadCanonicalStateSchema(config.schemaDir);
    const factIds = extractFactIds(taskMd);

    // -----------------------------------------------------------------------
    // ═══════════════════ BLOCKER ═══════════════════
    // -----------------------------------------------------------------------

    // --- R1: NO_SCHEMA_PATHS_IN_RULE ---
    // Keine @rule Direktive darf einen .schema.json-Pfad enthalten
    {
        const schemaPathRe = /@rule\s+[\w.\-]+\.schema\.json/i;
        if (schemaPathRe.test(taskMd)) {
            errors.push(makeError(
                'NO_SCHEMA_PATHS_IN_RULE',
                'blocker',
                'Eine @rule-Direktive enthält einen .schema.json-Pfad. Schema-Pfade sind in @rule-Referenzen nicht erlaubt.',
                undefined,
                'Ersetze den Schema-Pfad durch die korrekte Fact-ID.',
                'NO_SCHEMA_PATHS_IN_RULE'
            ));
        }
    }

    // --- R2: ALL_FACT_IDS_SOURCE_LOCKED ---
    // Alle extrahierten Fact-IDs müssen source-locked sein
    {
        if (facts && facts.length > 0) {
            const factMap = new Map();
            for (const f of facts) {
                factMap.set(f.factId || f.id, f);
            }

            const notLocked = [];
            const notFound = [];
            for (const id of factIds) {
                const fact = factMap.get(id);
                if (!fact) {
                    notFound.push(id);
                } else {
                    const status = fact.verification?.status || fact.status || '';
                    if (status !== 'source-locked') {
                        notLocked.push({ id, status });
                    }
                }
            }

            if (notLocked.length > 0) {
                const list = notLocked.map(f => `${f.id} (status: ${f.status})`).join(', ');
                errors.push(makeError(
                    'ALL_FACT_IDS_SOURCE_LOCKED',
                    'blocker',
                    `Folgende Fact-IDs sind nicht source-locked: ${list}`,
                    undefined,
                    'Setze den verification.status aller referenzierten Facts auf "source-locked".',
                    'ALL_FACT_IDS_SOURCE_LOCKED'
                ));
            }

            if (notFound.length > 0) {
                const list = notFound.join(', ');
                errors.push(makeError(
                    'ALL_FACT_IDS_SOURCE_LOCKED',
                    'blocker',
                    `Folgende Fact-IDs wurden nicht im Fakten-Inventar gefunden: ${list}`,
                    undefined,
                    'Stelle sicher, dass alle referenzierten Facts im factDir existieren.',
                    'ALL_FACT_IDS_SOURCE_LOCKED'
                ));
            }
        } else if (factIds.length > 0) {
            // Keine Facts verfügbar, aber factIds vorhanden → WARNING
            errors.push(makeError(
                'ALL_FACT_IDS_SOURCE_LOCKED',
                'warning',
                `Keine Fact-Daten verfügbar, um source-locked-Status für ${factIds.length} Fact-ID(s) zu prüfen.`,
                undefined,
                'Übergib Facts als 5. Parameter an validateTask() für vollständige Prüfung.',
                'ALL_FACT_IDS_SOURCE_LOCKED_NO_DATA'
            ));
        }
    }

    // --- R3: SCENARIO_KEYS_IN_STATE_SCHEMA ---
    // Alle delta-Keys aus dem Scenario müssen im kanonischen State-Schema existieren
    if (scenarioAvailable) {
        const canonicalDelta = scenario.expected?.canonicalStateDelta;
        if (canonicalDelta && typeof canonicalDelta === 'object') {
            const deltaKeys = Object.keys(canonicalDelta);
            if (schema) {
                const invalidKeys = [];
                for (const key of deltaKeys) {
                    if (!deltaKeyExistsInSchema(key, schema)) {
                        invalidKeys.push(key);
                    }
                }
                if (invalidKeys.length > 0) {
                    errors.push(makeError(
                        'SCENARIO_KEYS_IN_STATE_SCHEMA',
                        'blocker',
                        `Folgende canonicalStateDelta-Keys existieren nicht im State-Schema: ${invalidKeys.join(', ')}`,
                        `Scenario: ${scenario.scenarioId || 'unbekannt'}`,
                        'Korrigiere die Delta-Keys oder aktualisiere das Schema.',
                        'SCENARIO_KEYS_IN_STATE_SCHEMA'
                    ));
                }
            } else {
                // Schema konnte nicht geladen werden
                errors.push(makeError(
                    'SCENARIO_KEYS_IN_STATE_SCHEMA',
                    'warning',
                    'Kanonisches State-Schema konnte nicht geladen werden — SCENARIO_KEYS_IN_STATE_SCHEMA-Prüfung übersprungen.',
                    `Schema-Pfad: ${config.schemaDir}/contracts/canonical-state.schema.json`,
                    'Stelle sicher, dass das canonical-state.schema.json existiert.',
                    'SCENARIO_KEYS_IN_STATE_SCHEMA_NO_SCHEMA'
                ));
            }
        }
    } else {
        // Kein Scenario → Regel überspringen mit WARNING
        errors.push(makeError(
            'SCENARIO_KEYS_IN_STATE_SCHEMA',
            'warning',
            'Kein Scenario verfügbar — SCENARIO_KEYS_IN_STATE_SCHEMA-Prüfung wurde übersprungen.',
            undefined,
            'Übergib ein Scenario an validateTask() für vollständige Prüfung.',
            'SCENARIO_KEYS_IN_STATE_SCHEMA_NO_SCENARIO'
        ));
    }

    // -----------------------------------------------------------------------
    // ═══════════════════ ERROR ═══════════════════
    // -----------------------------------------------------------------------

    // --- R4: TASK_KEYS_MATCH_SCENARIO ---
    // Task-Card-Test-Keys müssen mit Scenario-Keys übereinstimmen
    if (scenarioAvailable) {
        const taskKeys = extractTestKeys(taskMd);
        const scenarioDeltaKeys = Object.keys(scenario.expected?.canonicalStateDelta ?? {});
        const scenarioEventTypes = (scenario.expected?.ruleEvents ?? []).map(e => e.type).filter(Boolean);
        const scenarioDiagCodes = (scenario.expected?.diagnostics ?? []).map(d => d.code).filter(Boolean);

        const mismatches = [];

        // Prüfe Delta-Keys: Task sollte die Scenario-Delta-Keys testen
        for (const sk of scenarioDeltaKeys) {
            if (!taskKeys.deltaKeys.includes(sk)) {
                mismatches.push(`Delta-Key "${sk}" aus Scenario fehlt in Task-Tests`);
            }
        }

        // Prüfe Event-Types
        for (const et of scenarioEventTypes) {
            if (!taskKeys.eventTypes.includes(et)) {
                mismatches.push(`Event-Type "${et}" aus Scenario fehlt in Task-Tests`);
            }
        }

        // Prüfe Diagnostic-Codes
        for (const dc of scenarioDiagCodes) {
            if (!taskKeys.diagCodes.includes(dc)) {
                mismatches.push(`Diagnostic-Code "${dc}" aus Scenario fehlt in Task-Tests`);
            }
        }

        if (mismatches.length > 0) {
            errors.push(makeError(
                'TASK_KEYS_MATCH_SCENARIO',
                'error',
                `Test-Keys in Task-Card stimmen nicht mit Scenario überein:\n- ${mismatches.join('\n- ')}`,
                `Scenario: ${scenario.scenarioId || 'unbekannt'}`,
                'Füge die fehlenden Test-Assertions hinzu.',
                'TASK_KEYS_MATCH_SCENARIO'
            ));
        }
    } else {
        errors.push(makeError(
            'TASK_KEYS_MATCH_SCENARIO',
            'warning',
            'Kein Scenario verfügbar — TASK_KEYS_MATCH_SCENARIO-Prüfung wurde übersprungen.',
            undefined,
            'Übergib ein Scenario an validateTask() für vollständige Prüfung.',
            'TASK_KEYS_MATCH_SCENARIO_NO_SCENARIO'
        ));
    }

    // --- R5: SEVERITY_MATCHES_SCENARIO ---
    // Severity in Task-Tests muss mit Scenario übereinstimmen
    if (scenarioAvailable) {
        const taskSeverities = extractSeverities(taskMd);
        const scenarioSeverities = (scenario.expected?.diagnostics ?? []).map(d => d.severity).filter(Boolean);

        if (scenarioSeverities.length > 0 && taskSeverities.length > 0) {
            const missingSev = scenarioSeverities.filter(s => !taskSeverities.includes(s));
            if (missingSev.length > 0) {
                errors.push(makeError(
                    'SEVERITY_MATCHES_SCENARIO',
                    'error',
                    `Severity-Werte in Task weichen vom Scenario ab. Fehlende Severities: ${missingSev.join(', ')}`,
                    `Scenario: ${scenario.scenarioId || 'unbekannt'}`,
                    'Übernimm die Severity-Werte exakt aus dem Scenario.',
                    'SEVERITY_MATCHES_SCENARIO'
                ));
            }
        }
    } else {
        errors.push(makeError(
            'SEVERITY_MATCHES_SCENARIO',
            'warning',
            'Kein Scenario verfügbar — SEVERITY_MATCHES_SCENARIO-Prüfung wurde übersprungen.',
            undefined,
            'Übergib ein Scenario an validateTask() für vollständige Prüfung.',
            'SEVERITY_MATCHES_SCENARIO_NO_SCENARIO'
        ));
    }

    // --- R6: DIAGNOSTIC_CODES_MATCH_SCENARIO ---
    // Alle Diagnostic-Codes aus der Task müssen im Scenario existieren
    if (scenarioAvailable) {
        const taskDiagCodes = extractDiagnosticCodes(taskMd);
        const scenarioDiagCodes = (scenario.expected?.diagnostics ?? []).map(d => d.code).filter(Boolean);

        if (taskDiagCodes.length > 0 && scenarioDiagCodes.length > 0) {
            const unknownCodes = taskDiagCodes.filter(c => !scenarioDiagCodes.includes(c));
            if (unknownCodes.length > 0) {
                errors.push(makeError(
                    'DIAGNOSTIC_CODES_MATCH_SCENARIO',
                    'error',
                    `Diagnostic-Codes in Task existieren nicht im Scenario: ${unknownCodes.join(', ')}`,
                    `Scenario: ${scenario.scenarioId || 'unbekannt'}`,
                    'Verwende nur Diagnostic-Codes, die im Scenario definiert sind.',
                    'DIAGNOSTIC_CODES_MATCH_SCENARIO'
                ));
            }
        }
    } else {
        errors.push(makeError(
            'DIAGNOSTIC_CODES_MATCH_SCENARIO',
            'warning',
            'Kein Scenario verfügbar — DIAGNOSTIC_CODES_MATCH_SCENARIO-Prüfung wurde übersprungen.',
            undefined,
            'Übergib ein Scenario an validateTask() für vollständige Prüfung.',
            'DIAGNOSTIC_CODES_MATCH_SCENARIO_NO_SCENARIO'
        ));
    }

    // --- R7: NO_MAGIC_VALUES ---
    // Kein Regel-relevanter String ohne Konstante
    if (constantsAvailable) {
        const magicFindings = detectMagicValues(taskMd, constantNames.names);
        if (magicFindings.length > 0) {
            errors.push(makeError(
                'NO_MAGIC_VALUES',
                'error',
                `Magic Values gefunden:\n- ${magicFindings.join('\n- ')}`,
                undefined,
                'Ersetze Magic Values durch benannte Konstanten aus dem Konstanten-Inventar.',
                'NO_MAGIC_VALUES'
            ));
        }
    } else {
        errors.push(makeError(
            'NO_MAGIC_VALUES',
            'warning',
            `Konstanten-Verzeichnis nicht verfügbar oder leer: ${constantsDir || '(nicht angegeben)'} — NO_MAGIC_VALUES-Prüfung wurde übersprungen.`,
            undefined,
            'Stelle sicher, dass das Konstanten-Inventar unter dem angegebenen Pfad existiert.',
            'NO_MAGIC_VALUES_NO_CONSTANTS'
        ));
    }

    // --- R8: IMMUTABILITY_TEST_PRESENT ---
    // Immutability-Test muss vorhanden sein (Object.freeze + deepStrictEqual)
    {
        const hasImmutability = /immutability/i.test(taskMd);
        const hasFreezeOrDeep = /Object\.freeze/.test(taskMd) || /deepStrictEqual/.test(taskMd);

        if (config.rules.requireImmutabilityTest && (!hasImmutability || !hasFreezeOrDeep)) {
            const missing = [];
            if (!hasImmutability) missing.push('"immutability"-Referenz');
            if (!hasFreezeOrDeep) missing.push('Object.freeze() oder deepStrictEqual()');

            errors.push(makeError(
                'IMMUTABILITY_TEST_PRESENT',
                'error',
                `Immutability-Test fehlt oder unvollständig. Es fehlt: ${missing.join(', ')}.`,
                undefined,
                'Füge einen Test mit Object.freeze() und assert.deepStrictEqual() hinzu, der belegt, dass der State nicht mutiert wird.',
                'IMMUTABILITY_TEST_PRESENT'
            ));
        }
    }

    // --- R9: REPLAY_TEST_PRESENT ---
    // Replay-Test muss vorhanden sein (enthält "replay" + deepStrictEqual)
    {
        const hasReplay = /replay/i.test(taskMd);
        const hasDeep = /deepStrictEqual/.test(taskMd);

        if (config.rules.requireReplayTest && (!hasReplay || !hasDeep)) {
            const missing = [];
            if (!hasReplay) missing.push('"replay"-Referenz');
            if (!hasDeep) missing.push('deepStrictEqual()');

            errors.push(makeError(
                'REPLAY_TEST_PRESENT',
                'error',
                `Replay-Test fehlt oder unvollständig. Es fehlt: ${missing.join(', ')}.`,
                undefined,
                'Füge einen Replay/Determinismus-Test mit assert.deepStrictEqual() hinzu.',
                'REPLAY_TEST_PRESENT'
            ));
        }
    }

    // --- R10: NO_AS_NEVER_CAST ---
    // Keine `as never` oder `as any` TypeScript-Casts
    {
        const hasAsNever = /as never/.test(taskMd);
        const hasAsAny = /as any/.test(taskMd);

        if (hasAsNever || hasAsAny) {
            const found = [];
            if (hasAsNever) found.push('"as never"');
            if (hasAsAny) found.push('"as any"');

            errors.push(makeError(
                'NO_AS_NEVER_CAST',
                'error',
                `TypeScript-Cast(s) gefunden: ${found.join(', ')}. Diese sind nicht erlaubt.`,
                undefined,
                'Ersetze Casts durch korrekte Typisierung oder Type-Guards.',
                'NO_AS_NEVER_CAST'
            ));
        }
    }

    // --- R11: REDUCER_IMPORTS_STATE_TYPE ---
    // Wenn die Task ein Reducer ist, muss sie CanonicalState importieren, nicht neu definieren
    {
        const hasReducer = /Reducer/i.test(taskMd);
        if (hasReducer) {
            const importsCanonicalState = /import.*CanonicalState/.test(taskMd);
            const definesCanonicalState = /interface\s+CanonicalState/.test(taskMd);

            if (definesCanonicalState) {
                errors.push(makeError(
                    'REDUCER_IMPORTS_STATE_TYPE',
                    'error',
                    'Reducer-Task definiert "interface CanonicalState" selbst. Reducer sollten CanonicalState importieren, nicht neu definieren.',
                    undefined,
                    'Entferne die lokale CanonicalState-Definition und importiere den Typ stattdessen.',
                    'REDUCER_IMPORTS_STATE_TYPE'
                ));
            } else if (!importsCanonicalState) {
                errors.push(makeError(
                    'REDUCER_IMPORTS_STATE_TYPE',
                    'error',
                    'Reducer-Task importiert CanonicalState nicht. Reducer müssen den CanonicalState-Typ importieren.',
                    undefined,
                    'Füge einen Import für CanonicalState hinzu (z. B. import { CanonicalState } from \'...\').',
                    'REDUCER_IMPORTS_STATE_TYPE'
                ));
            }
        }
    }

    // -----------------------------------------------------------------------
    // ═══════════════════ WARNING ═══════════════════
    // -----------------------------------------------------------------------

    // --- R12: INTERFACES_HAVE_RULE ---
    // Jedes Interface muss eine zugehörige @rule-Referenz haben
    {
        const interfaces = extractInterfaces(taskMd);
        if (interfaces.length > 0) {
            const interfacesWithoutRule = [];
            for (const iface of interfaces) {
                // Suche nach @rule, der sich auf dieses Interface bezieht
                // Entweder im gleichen Code-Block oder in der Nähe
                const ifaceEscaped = iface.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const ruleNearIface = new RegExp(
                    `@rule\\s+[\\w.\\-]+[\\s\\S]{0,500}${ifaceEscaped}|${ifaceEscaped}[\\s\\S]{0,500}@rule\\s+[\\w.\\-]+`,
                    'i'
                );
                if (!ruleNearIface.test(taskMd)) {
                    interfacesWithoutRule.push(iface);
                }
            }
            if (interfacesWithoutRule.length > 0) {
                errors.push(makeError(
                    'INTERFACES_HAVE_RULE',
                    'warning',
                    `Folgende Interfaces haben keine @rule-Referenz: ${interfacesWithoutRule.join(', ')}`,
                    undefined,
                    'Füge für jedes Interface eine @rule-Direktive mit der referenzierten Fact-ID hinzu.',
                    'INTERFACES_HAVE_RULE'
                ));
            }
        }
    }

    // --- R13: USECASE_PRESENT ---
    // UseCase-Prüfung basierend auf usecasePolicy
    {
        const policy = config.rules?.usecasePolicy || 'auto';

        // FAIL wenn: policy === "always" AND task enthält Resolver AND Reducer AND keinen UseCase
        const hasResolver = /Resolver/i.test(taskMd);
        const hasReducer = /Reducer/i.test(taskMd);
        const hasUseCase = /UseCase/i.test(taskMd);

        if (policy === 'always' && (hasResolver || hasReducer) && !hasUseCase) {
            errors.push(makeError(
                'USECASE_PRESENT',
                'warning',
                `usecasePolicy ist "always", aber die Task enthält keinen UseCase-Test. ` +
                `(Task enthält: ${[hasResolver ? 'Resolver' : '', hasReducer ? 'Reducer' : ''].filter(Boolean).join(', ')})`,
                undefined,
                'Füge einen UseCase-Test hinzu, der denResolver/Reducer im UseCase-Kontext testet.',
                'USECASE_PRESENT'
            ));
        }
    }

    // -----------------------------------------------------------------------
    // Ergebnis
    // -----------------------------------------------------------------------

    const hasBlocker = errors.some(e => e.severity === 'blocker');
    const passed = !hasBlocker;

    return { passed, errors };
}

// ===========================================================================
// Smoke-Test (wird nur bei direktem Aufruf ausgeführt)
// ===========================================================================

const isDirectRun = process.argv[1] && (
    process.argv[1].endsWith('validate-task.mjs') ||
    process.argv[1].replace(/\\/g, '/').endsWith('validate-task.mjs')
);

if (isDirectRun) {
    // Minimaler Smoke-Test: Leerer Task, gültiger Task ohne Scenario
    const testConfig = {
        projectId: 'adg-v3',
        factDir: './data/facts/',
        scenarioDir: './data/scenarios/',
        schemaDir: './data/schemas/',
        constantsDir: './output/src/constants/',
        outputDir: './output/',
        templates: { resolver: '', reducer: '', usecase: '' },
        rules: {
            noSchemaPaths: true,
            requireWordlaut: true,
            maxLines: 130,
            usecasePolicy: 'always',
            requireImmutabilityTest: true,
            requireReplayTest: true
        },
        testSuite: { goldenOutput: [] },
        tools: { taskGenerator: { enabled: true } }
    };

    // Test 1: Leerer Task
    const emptyResult = validateTask('', null, './output/src/constants/', testConfig);
    console.log(`Smoke — Leerer Task: passed=${emptyResult.passed}, errors=${emptyResult.errors.length}`);
    console.log(`  ${emptyResult.errors[0]?.ruleId}: ${emptyResult.errors[0]?.message}`);

    // Test 2: Task mit Schema-Pfad (BLOCKER)
    const badTask = `# Task 1: Test\n\n@rule test.schema.json\n\n## Signatur\n\`\`\`ts\nfunction test(): void {}\n\`\`\``;
    const badResult = validateTask(badTask, null, './output/src/constants/', testConfig);
    console.log(`Smoke — Schema-Pfad-Task: passed=${badResult.passed}, errors=${badResult.errors.length}`);
    for (const e of badResult.errors) {
        console.log(`  ${e.ruleId} [${e.severity}]: ${e.message}`);
    }

    // Test 3: Task mit as never cast
    const castTask = `# Task 2: Test\n\n## Signatur\n\`\`\`ts\nconst x = foo as never;\n\`\`\`\n\n## Test Cases\n\`\`\`ts\nassert.equal(1, 1);\n\`\`\``;
    const castResult = validateTask(castTask, null, './output/src/constants/', testConfig);
    console.log(`Smoke — Cast-Task: passed=${castResult.passed}, errors=${castResult.errors.length}`);
    for (const e of castResult.errors) {
        console.log(`  ${e.ruleId} [${e.severity}]: ${e.message}`);
    }

    // Test 4: Gültiger Task ohne Scenario
    const validTask = `# Task 3: Valid Test\n\n@rule test.fact.id\n\n## Signatur\n\`\`\`ts\nfunction test(): void {}\n\`\`\`\n\n## Test Cases\n\`\`\`ts\nconst state = Object.freeze({});\nassert.deepStrictEqual(state, {});\n// replay test\nassert.deepStrictEqual(state, {});\n// immutability check\n\`\`\``;
    const validResult = validateTask(validTask, null, './output/src/constants/', testConfig);
    console.log(`Smoke — Gültiger Task: passed=${validResult.passed}, errors=${validResult.errors.length}`);
    for (const e of validResult.errors) {
        console.log(`  ${e.ruleId} [${e.severity}]: ${e.message}`);
    }

    console.log('\nSmoke-Test abgeschlossen — kein Crash.');
}
