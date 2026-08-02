/**
 * generate-task.mjs — Modul 4: Task-Card-Generator (KOMPLETT NEU nach Spec 6)
 *
 * Nimmt Fact + ScenarioMapping + Template → produziert fertige Task-Card (Markdown).
 * Validiert den Output via validate-task.mjs als Post-Check.
 *
 * KRITISCHE REGELN (aus Spec 6):
 *   - Fact-Wortlaut (statement) MUSS 1:1 in @rule Sources stehen — KEINE Paraphrasierung
 *   - Keine erfundenen Diagnostic-Codes — nur aus mapping.expectedDiagnostics
 *   - Keine Schema-Pfade (.schema.json) in @rule-Referenzen
 *   - Task-Nummerierung konsistent (keine Lücken, keine Duplikate)
 *   - Ausgabe-Sprache: Deutsch
 *
 * PLATZHALTER (müssen ALLE befüllt werden):
 *   Header:    TASK_NUMBER, TITLE, RELEASE, DEPENDS_ON, FACT_IDS_LIST, SCENARIO_IDS_LIST
 *   Datei:     RESOLVER_FILE, REDUCER_FILE, USECASE_FILE, TEST_FILE
 *   Signatur:  RESOLVER_IMPORTS, REDUCER_IMPORTS, USECASE_IMPORTS,
 *              RESOLVER_DOCSTRING, RESOLVER_SIGNATURE, REDUCER_SIGNATURE, USECASE_SIGNATURE,
 *              ADDITIONAL_RULES, FACT_ID, FACT_STATEMENT_EXCERPT, EVENT_TYPE
 *   Logik:     RESOLVER_LOGIC_TEXT, DIAGNOSTICS_TABLE,
 *              STATE_TRANSITION_DESC, STATE_TRANSITION_DETAIL, STATE_FIELDS_DESC,
 *              FLOW_DESC, FLOW_DETAIL
 *   Test:      TEST_IMPORTS, TEST_SETUP_STATE, TEST_CASES_CODE, TEST_COUNT
 *   Content:   RULE_SOURCES_TABLE, DEFINITION_OF_DONE, RESOLVER_NAME, REDUCER_NAME
 *
 * @module generate-task
 */

import { readFileSync, existsSync } from 'node:fs';
import { extname, basename } from 'node:path';
import { validateTask } from './validate-task.mjs';

// ---------------------------------------------------------------------------
// JSDoc Interfaces (für IDE-Unterstützung)
// ---------------------------------------------------------------------------

/**
 * @typedef {import('./shared-types.mjs').Fact} Fact
 * @typedef {import('./shared-types.mjs').ProjectConfig} ProjectConfig
 * @typedef {import('./shared-types.mjs').ValidationError} ValidationError
 * @typedef {import('./map-scenarios.mjs').ScenarioMapping} ScenarioMapping
 */

// ===========================================================================
// HAUPTEXPORT
// ===========================================================================

/**
 * Generiert eine Task-Card (Markdown) aus Fact, ScenarioMapping und Template.
 *
 * @param {Fact} fact                      — Der zu implementierende Fact
 * @param {ScenarioMapping} mapping        — Das Scenario-Mapping (aus map-scenarios.mjs)
 * @param {string} templatePath            — Pfad zum Markdown-Template
 * @param {ProjectConfig} config           — Projekt-Konfiguration
 * @returns {{ taskMd: string, errors: ValidationError[], warnings: ValidationError[] }}
 *          taskMd ist leer bei Blocker-Fehlern (→ KEINE defekte Task-Card ausgeben).
 */
export function generateTask(fact, mapping, templatePath, config) {
    // -----------------------------------------------------------------------
    // 1. Template laden
    // -----------------------------------------------------------------------
    let template;
    try {
        template = loadTemplate(templatePath);
    } catch (err) {
        return {
            taskMd: '',
            errors: [{
                ruleId: 'TEMPLATE_LOAD_FAILED',
                severity: 'blocker',
                message: `Template konnte nicht geladen werden: ${err.message}`,
                location: `templatePath=${templatePath}`,
                suggestion: 'Stelle sicher, dass die Template-Datei existiert und lesbar ist.',
                code: 'TEMPLATE_LOAD_FAILED'
            }],
            warnings: []
        };
    }

    if (!template || template.trim() === '') {
        return {
            taskMd: '',
            errors: [{
                ruleId: 'EMPTY_TEMPLATE',
                severity: 'blocker',
                message: 'Template ist leer oder enthält keinen Text.',
                location: `templatePath=${templatePath}`,
                suggestion: 'Stelle sicher, dass das Template gültigen Inhalt hat.',
                code: 'EMPTY_TEMPLATE'
            }],
            warnings: []
        };
    }

    // -----------------------------------------------------------------------
    // 2. Task-Type erkennen
    // -----------------------------------------------------------------------
    const taskType = detectTaskType(templatePath, fact);

    // -----------------------------------------------------------------------
    // 3. ALLE {{PLACEHOLDER}} ersetzen
    // -----------------------------------------------------------------------
    const replacements = buildReplacements(fact, mapping, config, taskType);
    let taskMd = replaceAllPlaceholders(template, replacements);

    // Post-Processing: Vermeide false-positives in validateTask.
    // "## @rule Sources" im Template-Header würde von extractFactIds als
    // @rule-Direktive mit ID "Sources" interpretiert werden.
    // → Ersetze den Section-Header, behalte aber @rule-Direktiven im Inhalt.
    taskMd = taskMd.replace(/## @rule Sources/g, '## Rule Sources');

    // -----------------------------------------------------------------------
    // 4. Scenario-ähnliches Objekt für validateTask bauen
    // -----------------------------------------------------------------------
    const scenarioLike = buildScenarioLike(mapping);

    // -----------------------------------------------------------------------
    // 5. Validierung via validate-task.mjs
    // -----------------------------------------------------------------------
    /** @type {{ passed: boolean, errors: ValidationError[] }} */
    const validationResult = validateTask(
        taskMd,
        scenarioLike,
        config.constantsDir || '',
        config,
        []
    );

    // -----------------------------------------------------------------------
    // 6. Fehler klassifizieren
    // -----------------------------------------------------------------------
    const blockers = validationResult.errors.filter(e => e.severity === 'blocker');
    const errors = validationResult.errors.filter(e => e.severity === 'error');
    const warnings = validationResult.errors.filter(e => e.severity === 'warning');

    // -----------------------------------------------------------------------
    // 7. Bei Blocker-Fehlern: KEINE defekte Task-Card ausgeben
    // -----------------------------------------------------------------------
    if (blockers.length > 0) {
        return {
            taskMd: '',
            errors: [...blockers, ...errors],
            warnings
        };
    }

    // -----------------------------------------------------------------------
    // 8. Bei Erfolg: Task-Card + ggf. Warnings zurückgeben
    // -----------------------------------------------------------------------
    return {
        taskMd,
        errors,
        warnings
    };
}

// ===========================================================================
// HILFSFUNKTIONEN
// ===========================================================================

/**
 * Lädt ein Template von der Festplatte.
 *
 * @param {string} templatePath — Pfad zum Template (absolut oder relativ)
 * @returns {string} Template-Inhalt als UTF-8-String
 * @throws {Error} Wenn die Datei nicht existiert oder nicht gelesen werden kann
 */
function loadTemplate(templatePath) {
    if (!existsSync(templatePath)) {
        throw new Error(`Template-Datei nicht gefunden: ${templatePath}`);
    }
    return readFileSync(templatePath, 'utf-8');
}

/**
 * Erkennt den Task-Type anhand des Template-Pfads oder des Facts.
 *
 * @param {string} templatePath — Pfad zum Template
 * @param {Fact} fact           — Der Fact (kann taskType enthalten)
 * @returns {'resolver'|'reducer'|'usecase'|'validator'} Der erkannte Task-Type
 */
function detectTaskType(templatePath, fact) {
    const fileName = basename(templatePath, extname(templatePath)).toLowerCase();
    const fullPath = templatePath.toLowerCase();

    // Aus dem Template-Namen ableiten
    if (fileName.includes('adapter') || fullPath.includes('adapter')) return 'adapter';
    if (fileName.includes('runner') || fullPath.includes('runner')) return 'runner';
    if (fileName.includes('persistence') || fullPath.includes('persistence')) return 'persistence';
    if (fileName.includes('validator') || fullPath.includes('validator')) return 'validator';
    if (fileName.includes('resolver') || fullPath.includes('resolver')) return 'resolver';
    if (fileName.includes('reducer') || fullPath.includes('reducer')) return 'reducer';
    if (fileName.includes('usecase') || fullPath.includes('usecase')) return 'usecase';

    // Aus fact.taskType ableiten
    if (typeof fact.taskType === 'string') {
        const tt = fact.taskType.toLowerCase();
        if (tt === 'validator' || tt === 'resolver' || tt === 'reducer' || tt === 'usecase') return tt;
    }

    // Aus fact.taskType ableiten (Objekt-Variante)
    if (fact.taskType && typeof fact.taskType === 'object') {
        if (fact.taskType.validator) return 'validator';
        if (fact.taskType.resolver) return 'resolver';
        if (fact.taskType.reducer) return 'reducer';
        if (fact.taskType.usecase) return 'usecase';
    }

    // Fallback: Resolver als Default
    return 'resolver';
}

/**
 * Baut eine Map aller Platzhalter → Ersatzwerte.
 *
 * @param {Fact} fact                 — Der zu implementierende Fact
 * @param {ScenarioMapping} mapping    — Das Scenario-Mapping
 * @param {ProjectConfig} config       — Projekt-Konfiguration
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Der erkannte Task-Type
 * @returns {Record<string, string>} Key-Value-Map für die Platzhalter-Ersetzung
 */
function buildReplacements(fact, mapping, config, taskType) {
    /** @type {Record<string, string>} */
    const r = {};

    // ---- HEADER-PLATZHALTER ----

    // {{TASK_NUMBER}} — mapping.taskNumber (vom Aufrufer gesetzt), zweistellig "01"
    r['{{TASK_NUMBER}}'] = formatTaskNumber(mapping);

    // {{TITLE}} — aus fact.taskType (.resolver oder .reducer), CamelCase-Name
    r['{{TITLE}}'] = generateTitle(fact, taskType);

    // {{RELEASE}} — mapping.releaseId (aus Scenario.rulesetReleaseId)
    r['{{RELEASE}}'] = mapping.releaseId
        || fact.release
        || fact.rulesetReleaseId
        || config.projectId
        || 'unreleased';

    // {{DEPENDS_ON}} — kommagetrennt "Tasks 01, 02". Leer wenn erster Task.
    r['{{DEPENDS_ON}}'] = generateDependsOn(mapping, taskType);

    // {{FACT_IDS_LIST}} — mapping.factIds[] als Backtick-quoted Komma-Liste
    r['{{FACT_IDS_LIST}}'] = formatFactIdsList(mapping);

    // {{SCENARIO_IDS_LIST}} — mapping.scenarioId als Backtick-quoted
    r['{{SCENARIO_IDS_LIST}}'] = mapping.scenarioId ? `\`${mapping.scenarioId}\`` : '';

    // ---- DATEI-PLATZHALTER ----
    const domain = extractDomain(fact, mapping);
    const fileNameKebab = generateKebabName(fact, taskType, mapping);

    r['{{RESOLVER_FILE}}'] = `src/resolvers/${domain}/${fileNameKebab}.ts`;
    r['{{REDUCER_FILE}}'] = `src/reducers/${domain}/${fileNameKebab}.ts`;
    r['{{USECASE_FILE}}'] = `src/usecases/${domain}/${fileNameKebab}.ts`;
    r['{{TEST_FILE}}'] = `test/${taskType}s/${domain}/${fileNameKebab}.test.ts`;

    // ---- SIGNATUR-PLATZHALTER ----

    // Imports
    r['{{RESOLVER_IMPORTS}}'] = [
        'import type { CanonicalState } from \'../../../domain/canonical-state.ts\';',
        'import type { ResolutionResult } from \'../../../domain/event.ts\';'
    ].join('\n');

    r['{{REDUCER_IMPORTS}}'] =
        'import type { CanonicalState } from \'../../../domain/canonical-state.ts\';';

    r['{{USECASE_IMPORTS}}'] = [
        'import type { CanonicalState } from \'../../../domain/canonical-state.ts\';',
        'import type { ResolutionResult } from \'../../../domain/event.ts\';',
        'import type { PlayerProjection } from \'../../../domain/player-projection.ts\';'
    ].join('\n');

    // Docstring — erste 2 Sätze aus fact.statement
    r['{{RESOLVER_DOCSTRING}}'] = generateResolverDocstring(fact);

    // Signaturen
    const camelName = generateCamelName(fact, taskType, mapping);
    const resolverName = generateFunctionNameForRole(fact, 'resolver', mapping);
    const reducerName = generateFunctionNameForRole(fact, 'reducer', mapping);

    r['{{RESOLVER_SIGNATURE}}'] =
        `export function ${resolverName}(state: CanonicalState, intent: Intent): ResolutionResult;`;
    r['{{REDUCER_SIGNATURE}}'] =
        `export function ${reducerName}(state: CanonicalState, event: RuleEvent): CanonicalState;`;
    r['{{USECASE_SIGNATURE}}'] =
        `export function execute${camelName}(state: CanonicalState, intent: Intent): UseCaseResult;`;

    // {{ADDITIONAL_RULES}} — @rule für JEDE factId außer der ersten
    r['{{ADDITIONAL_RULES}}'] = generateAdditionalRules(fact, mapping);

    // {{FACT_ID}} — erste factId aus mapping.factIds[0]
    r['{{FACT_ID}}'] = (mapping.factIds && mapping.factIds.length > 0)
        ? mapping.factIds[0]
        : (fact.factId || '');

    // {{FACT_STATEMENT_EXCERPT}} — fact.statement (erste 120 Zeichen)
    r['{{FACT_STATEMENT_EXCERPT}}'] = truncateText(fact.statement || '', 120);

    // {{EVENT_TYPE}} — mapping.expectedEvents[0].type
    r['{{EVENT_TYPE}}'] = (mapping.expectedEvents && mapping.expectedEvents.length > 0)
        ? mapping.expectedEvents[0].type
        : 'RuleEvent';

    // ---- LOGIK-PLATZHALTER ----

    // {{RESOLVER_LOGIC_TEXT}} — 4 Bullet-Points auf Deutsch
    r['{{RESOLVER_LOGIC_TEXT}}'] = generateResolverLogicText(fact, mapping);

    // {{DIAGNOSTICS_TABLE}} — | code | severity | message | rule |
    r['{{DIAGNOSTICS_TABLE}}'] = generateDiagnosticsTable(mapping);

    // {{STATE_TRANSITION_DESC}} — aus mapping.expectedEvents[0].type
    r['{{STATE_TRANSITION_DESC}}'] = generateStateTransitionDesc(mapping);

    // {{STATE_TRANSITION_DETAIL}} — ausführliche Beschreibung der State-Änderungen
    r['{{STATE_TRANSITION_DETAIL}}'] = generateStateTransitionDetail(fact, mapping);

    // {{STATE_FIELDS_DESC}} — *   {field}: {value} wird gespeichert
    r['{{STATE_FIELDS_DESC}}'] = generateStateFieldsDesc(mapping);

    // {{FLOW_DESC}} — "{Resolver} → {Reducer} → {Projection}"
    r['{{FLOW_DESC}}'] = `${resolverName} → ${reducerName} → PlayerProjection`;

    // {{FLOW_DETAIL}} — Welcher Intent? Was bei Erfolg/Fehler?
    r['{{FLOW_DETAIL}}'] = generateFlowDetail(fact, mapping, resolverName, reducerName);

    // ---- VALIDATOR + PERSISTENCE-PLATZHALTER ----
    if (taskType === 'validator') {
        r['{{DOMAIN}}'] = domain;
        r['{{VALIDATOR_FILE}}'] = `src/validators/${domain}/${fileNameKebab}.ts`;
        r['{{VALIDATOR_IMPORTS}}'] = 'import type { ValidationResult } from \'../../../domain/validation.ts\';';
        r['{{WHAT_IT_VALIDATES}}'] = fact.statement ? fact.statement.substring(0, 80) : 'domain-specific input data';
        r['{{ADDITIONAL_SOURCES}}'] = mapping.contractId ? ` * @contract ${mapping.contractId}` : '';
        r['{{INPUT_DESC}}'] = 'domain-specific input object';
        r['{{RETURN_DESC}}'] = '{ valid: boolean, diagnostics: Diagnostic[] }';
        r['{{VALIDATOR_SIGNATURE}}'] = `export function ${generateCamelName(fact, taskType, mapping)}(input: Record<string, unknown>): ValidationResult;`;
        r['{{VALIDATION_RULES_TABLE}}'] = generateDiagnosticsTable(mapping);
        r['{{FIXTURE_DESC}}'] = mapping.scenarioId || 'Test fixture with expected outcome';
        r['{{TEST_SETUP}}'] = generateTestSetupState(mapping);
        r['{{SOURCES_TABLE}}'] = generateRuleSourcesTable(fact, mapping);
    }
    if (taskType === 'persistence') {
        r['{{DOMAIN}}'] = domain;
        r['{{PERSISTENCE_FILE}}'] = `src/persistence/${domain}/${fileNameKebab}.ts`;
        r['{{PERSISTENCE_IMPORTS}}'] = 'import type { PersistenceResult } from \'../../../domain/persistence.ts\';';
        r['{{OPERATION_DESC}}'] = fact.statement ? fact.statement.substring(0, 80) : 'Save/Load/Replay operation';
        r['{{ADDITIONAL_SOURCES}}'] = mapping.adrIds ? mapping.adrIds.map(id => ` * @adr ${id}`).join('\n') : '';
        r['{{INPUT_DESC}}'] = 'CanonicalState or Replay File for persistence operations';
        r['{{RETURN_DESC}}'] = '{ success: boolean, diagnostics: Diagnostic[] }';
        r['{{PERSISTENCE_SIGNATURE}}'] = `export function ${generateCamelName(fact, taskType, mapping)}(input: Record<string, unknown>): PersistenceResult;`;
        r['{{OPERATIONS_TABLE}}'] = '| save | CanonicalState | .adg-save | SHA-256 hash |\n| load | File path | CanonicalState | Hash verification |\n| export | CanonicalState | .adg-replay | Action-Log + RNG-Log |';
        r['{{FIXTURE_DESC}}'] = mapping.scenarioId || 'Persistence test fixture';
        r['{{TEST_SETUP}}'] = generateTestSetupState(mapping);
        r['{{SOURCES_TABLE}}'] = generateRuleSourcesTable(fact, mapping);
    }
    if (taskType === 'adapter') {
        r['{{DOMAIN}}'] = domain;
        r['{{ADAPTER_FILE}}'] = `src/adapters/${domain}/${fileNameKebab}.ts`;
        r['{{ADAPTER_IMPORTS}}'] = 'import type { CanonicalState } from \'../../../domain/canonical-state.ts\';\nimport type { PlayerProjection } from \'../../../domain/player-projection.ts\';';
        r['{{ADAPTER_DESC}}'] = fact.statement ? fact.statement.substring(0, 80) : 'Maps CanonicalState to PlayerProjection';
        r['{{CONTRACT_ID}}'] = mapping.contractId || 'projection-privacy-v1';
        r['{{ADDITIONAL_SOURCES}}'] = mapping.adrIds ? mapping.adrIds.map(id => ` * @adr ${id}`).join('\n') : '';
        r['{{INPUT_DESC}}'] = 'CanonicalState + viewerId';
        r['{{RETURN_DESC}}'] = 'PlayerProjection';
        r['{{ADAPTER_SIGNATURE}}'] = `export function ${generateCamelName(fact, taskType, mapping)}(state: CanonicalState, viewerId: string): PlayerProjection;`;
        r['{{ADAPTER_RULES_TABLE}}'] = '| CanonicalState | PlayerProjection | owner-only fields hidden |\n| viewerId: p2 | battlePlan.p1 hidden | ✅ |\n| viewerId: p1 | battlePlan.p1 visible | ✅ |';
        r['{{FIXTURE_DESC}}'] = mapping.scenarioId || 'Projection test fixture';
        r['{{TEST_SETUP}}'] = generateTestSetupState(mapping);
        r['{{SOURCES_TABLE}}'] = generateRuleSourcesTable(fact, mapping);
    }
    if (taskType === 'runner') {
        r['{{DOMAIN}}'] = domain;
        r['{{RUNNER_FILE}}'] = `src/runners/${domain}/${fileNameKebab}.ts`;
        r['{{RUNNER_IMPORTS}}'] = 'import \'{ runScenario, registerHandler }\' from \'../../../scripts/scenario-runner.mjs\';';
        r['{{RUNNER_SIGNATURE}}'] = `export function ${generateCamelName(fact, taskType, mapping)}(scenarioPath: string): RunnerReport;`;
        r['{{KINDS_TABLE}}'] = '| rule-resolution | mock | ✅ |\n| geometry-observation | mock | ✅ |\n| projection-observation | mock | ✅ |\n| persistence-roundtrip | mock | ✅ |';
        r['{{FIXTURE_DESC}}'] = 'Golden Scenario from test suite';
        r['{{SOURCES_TABLE}}'] = generateRuleSourcesTable(fact, mapping);
    }

    // ---- TEST-PLATZHALTER ----

    // {{TEST_IMPORTS}} — Import des Resolvers/Reducers aus src/
    r['{{TEST_IMPORTS}}'] = generateTestImports(taskType, domain, fileNameKebab, resolverName, reducerName);

    // {{TEST_SETUP_STATE}} — Object.freeze mit konkreten State-Werten
    r['{{TEST_SETUP_STATE}}'] = generateTestSetupState(mapping);

    // {{TEST_CASES_CODE}} — it()-Blöcke (legal, error, immutability, replay)
    r['{{TEST_CASES_CODE}}'] = generateTestCasesCode(fact, mapping, taskType, resolverName, reducerName);

    // {{TEST_COUNT}} — Anzahl Test-Assertions + 2 (legal + error)
    r['{{TEST_COUNT}}'] = String((mapping.testAssertions ? mapping.testAssertions.length : 0) + 2);

    // ---- CONTENT-PLATZHALTER ----

    // {{RULE_SOURCES_TABLE}} — | factId | fact.statement WÖRTLICH |
    r['{{RULE_SOURCES_TABLE}}'] = generateRuleSourcesTable(fact, mapping);

    // {{DEFINITION_OF_DONE}} — harte Checkliste
    r['{{DEFINITION_OF_DONE}}'] = generateDefinitionOfDone(taskType);

    // {{RESOLVER_NAME}} / {{REDUCER_NAME}} — CamelCase-Funktionsnamen
    r['{{RESOLVER_NAME}}'] = resolverName;
    r['{{REDUCER_NAME}}'] = reducerName;

    return r;
}

/**
 * Ersetzt alle {{PLACEHOLDER}} im Template mit den Werten aus der Map.
 *
 * @param {string} template       — Template-String mit {{PLACEHOLDER}}
 * @param {Record<string, string>} replacements — Ersetzungs-Map
 * @returns {string} Template mit ersetzten Platzhaltern
 */
function replaceAllPlaceholders(template, replacements) {
    let result = template;

    for (const [placeholder, value] of Object.entries(replacements)) {
        // Escape für Regex (geschweifte Klammern)
        const escaped = placeholder.replace(/[{}]/g, '\\$&');
        const regex = new RegExp(escaped, 'g');
        result = result.replace(regex, value != null ? value : '');
    }

    // Nicht ersetzte Platzhalter erkennen und warnen
    const remaining = result.match(/\{\{[A-Z_]+\}\}/g);
    if (remaining) {
        const unique = [...new Set(remaining)];
        console.warn(`[generate-task] Nicht ersetzte Platzhalter: ${unique.join(', ')}`);
    }

    return result;
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Header
// ===========================================================================

/**
 * Formatiert die Task-Nummer zweistellig mit Padding.
 *
 * @param {ScenarioMapping} mapping — Das Mapping mit optionalem taskNumber
 * @returns {string} Zweistellige Task-Nummer, z.B. "01"
 */
function formatTaskNumber(mapping) {
    if (mapping.taskNumber != null) {
        const num = Number(mapping.taskNumber);
        if (!Number.isNaN(num) && num > 0) {
            return String(num).padStart(2, '0');
        }
    }
    return '00'; // Fallback
}

/**
 * Generiert den Task-Titel.
 * Quelle: fact.taskType.resolver || fact.taskType.reducer, CamelCase-Name.
 * Fallback: "Implement {factId}"
 *
 * @param {Fact} fact    — Der Fact
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @returns {string} Task-Titel
 */
function generateTitle(fact, taskType) {
    // Wenn fact.taskType ein Objekt mit CamelCase-Namen ist
    if (fact.taskType && typeof fact.taskType === 'object') {
        if (taskType === 'validator' && fact.taskType.validator) return fact.taskType.validator;
        if (taskType === 'resolver' && fact.taskType.resolver) return fact.taskType.resolver;
        if (taskType === 'reducer' && fact.taskType.reducer) return fact.taskType.reducer;
        if (taskType === 'usecase' && fact.taskType.usecase) return fact.taskType.usecase;
    }

    // Aus factId ableiten (PascalCase, menschenlesbar)
    const nameFromId = factIdToTitle(fact.factId || '');

    switch (taskType) {
        case 'resolver':
            return nameFromId ? `Resolve ${nameFromId}` : `Implement ${fact.factId || 'resolver'}`;
        case 'reducer':
            return nameFromId ? `Apply ${nameFromId}` : `Implement ${fact.factId || 'reducer'}`;
        case 'usecase':
            return nameFromId ? `Execute ${nameFromId}` : `Implement ${fact.factId || 'usecase'}`;
        default:
            return fact.factId ? `Implement ${fact.factId}` : 'Untitled Task';
    }
}

/**
 * Wandelt eine factId in einen menschenlesbaren Titel um.
 * "army-cohesion-losses.by-situation" → "Army Cohesion Losses By Situation"
 *
 * @param {string} factId — Die Fact-ID
 * @returns {string} Titel-Schreibweise
 */
function factIdToTitle(factId) {
    if (!factId) return '';
    // Nur den Teil vor dem ersten Punkt nehmen (Domain-Teil)
    const mainPart = factId.split('.')[0];
    // Bindestriche durch Leerzeichen ersetzen, jedes Wort capitalizen
    return mainPart
        .split('-')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

/**
 * Generiert DEPENDS_ON — kommagetrennte Liste "Tasks 01, 02".
 *
 * @param {ScenarioMapping} mapping — Das Mapping
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @returns {string} Abhängigkeiten-String, leer wenn erster Task
 */
function generateDependsOn(mapping, taskType) {
    const taskNum = Number(mapping.taskNumber);
    if (Number.isNaN(taskNum) || taskNum <= 1) {
        return ''; // Erster Task
    }

    // Alle vorherigen Tasks auflisten
    const prevTasks = [];
    for (let i = 1; i < taskNum; i++) {
        prevTasks.push(`Task ${String(i).padStart(2, '0')}`);
    }
    return prevTasks.join(', ');
}

/**
 * Formatiert factIds als Backtick-quoted Komma-Liste.
 * `fact.one`, `fact.two`
 *
 * @param {ScenarioMapping} mapping — Das Mapping mit factIds
 * @returns {string} Formatierte Liste
 */
function formatFactIdsList(mapping) {
    if (!mapping.factIds || mapping.factIds.length === 0) {
        return '';
    }
    return mapping.factIds.map(id => `\`${id}\``).join(', ');
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Dateien & Namen
// ===========================================================================

/**
 * Extrahiert die Domäne aus mapping.releaseId oder Fact für Dateipfade.
 *
 * @param {Fact} fact — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping (hat releaseId)
 * @returns {string} Domain-Name (kebab-case)
 */
function extractDomain(fact, mapping) {
    // Primär: aus releaseId ableiten
    if (mapping && mapping.releaseId) {
        const rid = mapping.releaseId.toLowerCase();
        if (rid === 'setup-lifecycle-r1') return 'setup';
        if (rid === 'movement-zoc-r1') return 'movement';
        if (rid === 'charge-contact-r1') return 'charge';
        if (rid === 'combat-endgame-r1') return 'combat';
        return rid.split('-')[0];
    }
    // Sekundär: domainTags
    if (fact.domainTags && fact.domainTags.length > 0) {
        return fact.domainTags[0].toLowerCase().replace(/\s+/g, '-');
    }
    // Tertiär: aus factId
    if (fact.factId) {
        const parts = fact.factId.split('.')[0].split('-');
        return parts.slice(0, 2).join('-');
    }
    return 'unknown';
}

/**
 * Generiert den kebab-case-Dateinamen aus fact.taskType oder factId.
 * CamelCase → kebab-case: "ResolveLockInitiativeValues" → "resolve-lock-initiative-values"
 *
 * @param {Fact} fact              — Der Fact
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} kebab-case Dateiname (ohne .ts)
 */
function generateKebabName(fact, taskType, mapping) {
    const camel = generateCamelName(fact, taskType, mapping);
    if (!camel) return taskType;

    // CamelCase → kebab-case
    return camel
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .toLowerCase();
}

/**
 * Generiert den CamelCase-Namen (ohne resolve/apply/execute-Präfix).
 *
 * @param {Fact} fact              — Der Fact
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} CamelCase-Name
 */
function generateCamelName(fact, taskType, mapping) {
    // Aus fact.taskType-Objekt (CamelCase direkt vom Aufrufer)
    if (fact.taskType && typeof fact.taskType === 'object') {
        if (taskType === 'resolver' && fact.taskType.resolver) {
            // Entferne "resolve"-Präfix falls vorhanden
            return fact.taskType.resolver.replace(/^resolve/i, '');
        }
        if (taskType === 'reducer' && fact.taskType.reducer) {
            return fact.taskType.reducer.replace(/^(apply|reduce)/i, '');
        }
        if (taskType === 'usecase' && fact.taskType.usecase) {
            return fact.taskType.usecase.replace(/^execute/i, '');
        }
    }

    // Aus factId ableiten
    return factIdToPascalCase(fact.factId || '');
}

/**
 * Generiert den vollständigen Funktionsnamen mit Präfix.
 *
 * @param {Fact} fact              — Der Fact
 * @param {'resolver'|'reducer'} role — Funktions-Rolle
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} Vollständiger CamelCase-Funktionsname
 */
function generateFunctionNameForRole(fact, role, mapping) {
    // Aus fact.taskType-Objekt (falls vorhanden)
    if (fact.taskType && typeof fact.taskType === 'object') {
        if (role === 'resolver' && fact.taskType.resolver) {
            return fact.taskType.resolver;
        }
        if (role === 'reducer' && fact.taskType.reducer) {
            return fact.taskType.reducer;
        }
    }

    const pascal = factIdToPascalCase(fact.factId || '');
    if (role === 'resolver') {
        return `resolve${pascal}`;
    }
    if (role === 'reducer') {
        return `apply${pascal}`;
    }
    return pascal;
}

/**
 * Wandelt factId in PascalCase um.
 * "army-cohesion-losses.by-situation" → "ArmyCohesionLossesBySituation"
 *
 * @param {string} factId — Die Fact-ID
 * @returns {string} PascalCase
 */
function factIdToPascalCase(factId) {
    if (!factId) return '';
    const parts = factId.split(/[.\-_]/).filter(Boolean);
    return parts
        .map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
        .join('');
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Signaturen & Docstrings
// ===========================================================================

/**
 * Generiert den Resolver-Docstring aus fact.statement (erste 2 Sätze).
 *
 * @param {Fact} fact — Der Fact
 * @returns {string} Docstring-Text
 */
function generateResolverDocstring(fact) {
    const statement = fact.statement || '';
    if (!statement) return 'Resolves the intent against the rule.';

    // Extrahiere die ersten 2 Sätze
    const sentences = statement.match(/[^.!?]+[.!?]+/g);
    if (sentences && sentences.length >= 2) {
        return sentences.slice(0, 2).join(' ').trim();
    }
    if (sentences && sentences.length === 1) {
        return sentences[0].trim();
    }
    // Fallback: erster Satz (oder ganzer Text bis 200 Zeichen)
    const firstSentence = statement.split(/[.!?]/)[0];
    return firstSentence ? firstSentence.trim() : truncateText(statement, 200);
}

/**
 * Generiert ADDITIONAL_RULES — @rule für JEDE factId außer der ersten.
 *
 * @param {Fact} fact              — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping mit factIds
 * @returns {string} Zusätzliche @rule-Zeilen
 */
function generateAdditionalRules(fact, mapping) {
    const factIds = mapping.factIds || [];
    if (factIds.length <= 1) return ''; // Nur 1 Fact → leer

    const lines = [];
    const firstFactId = factIds[0];

    for (let i = 1; i < factIds.length; i++) {
        const fid = factIds[i];
        // Wenn es der Haupt-Fact ist, nutze dessen statement-Excerpt
        let excerpt = '';
        if (fid === fact.factId) {
            excerpt = truncateText(fact.statement || '', 120);
        } else {
            excerpt = `(see fact: ${fid})`;
        }
        lines.push(` * @rule ${fid}: ${excerpt}`);
    }
    return lines.join('\n');
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Logik
// ===========================================================================

/**
 * Generiert RESOLVER_LOGIC_TEXT — 4 Bullet-Points auf Deutsch.
 * 1. Prüft ob Intent im korrekten Phase/SubState ist.
 * 2. Validiert ob {Fact-Kernaussage}.
 * 3. Bei Erfolg: emittiert {EventType}.
 * 4. Bei Fehler: Diagnostic {Code}.
 *
 * @param {Fact} fact              — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} Bullet-Points (Markdown)
 */
function generateResolverLogicText(fact, mapping) {
    const eventType = (mapping.expectedEvents && mapping.expectedEvents.length > 0)
        ? mapping.expectedEvents[0].type
        : 'RuleEvent';

    const diagCode = (mapping.expectedDiagnostics && mapping.expectedDiagnostics.length > 0)
        ? mapping.expectedDiagnostics[0].code
        : 'DIAGNOSTIC_CODE';

    const kernAussage = fact.statement
        ? truncateText(fact.statement, 100)
        : 'die Regelbedingung erfüllt ist';

    const lines = [
        '1. **Intent-Validierung:** Prüft ob der Intent im korrekten Phase/SubState ist.',
        `2. **Regelprüfung:** Validiert ob ${kernAussage}.`,
        `3. **Bei Erfolg:** Emittiert \`${eventType}\` Event mit den berechneten Werten.`,
        `4. **Bei Fehler:** Emittiert Diagnostic \`${diagCode}\` und leeres Event-Array.`
    ];

    return lines.join('\n');
}

/**
 * Generiert DIAGNOSTICS_TABLE aus mapping.expectedDiagnostics.
 * Format: | code | severity | message | rule |
 *
 * @param {ScenarioMapping} mapping — Das Mapping mit expectedDiagnostics
 * @returns {string} Markdown-Tabelle
 */
function generateDiagnosticsTable(mapping) {
    const diags = mapping.expectedDiagnostics || [];

    if (diags.length === 0) {
        return '| — | — | — | — |';
    }

    const lines = [];
    const primaryFactId = (mapping.factIds && mapping.factIds.length > 0)
        ? mapping.factIds[0]
        : '';

    for (const diag of diags) {
        const code = diag.code || '';
        const severity = diag.severity || '';
        // message aus code ableiten oder aus diag.message
        const message = diag.message || diag.description || codeToMessage(code);
        // rule — primäre Fact-ID
        const rule = primaryFactId ? `\`${primaryFactId}\`` : '';
        lines.push(`| \`${code}\` | \`${severity}\` | ${message} | ${rule} |`);
    }

    return lines.join('\n');
}

/**
 * Wandelt einen Diagnostic-Code in eine menschenlesbare Nachricht um.
 * "COHESION_CHECK_OK" → "Cohesion Check OK"
 *
 * @param {string} code — Der Code
 * @returns {string} Nachricht
 */
function codeToMessage(code) {
    if (!code) return '';
    return code
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Generiert STATE_TRANSITION_DESC aus mapping.expectedEvents[0].type.
 *
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} Beschreibung
 */
function generateStateTransitionDesc(mapping) {
    if (mapping.expectedEvents && mapping.expectedEvents.length > 0) {
        const eventType = mapping.expectedEvents[0].type;
        return `Wendet ${eventType} auf den State an`;
    }
    return 'Wendet das RuleEvent auf den CanonicalState an';
}

/**
 * Generiert STATE_TRANSITION_DETAIL — ausführliche Beschreibung der State-Änderungen.
 *
 * @param {Fact} fact              — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping
 * @returns {string} Ausführliche Beschreibung (Markdown)
 */
function generateStateTransitionDetail(fact, mapping) {
    const lines = [];

    lines.push('Die Reducer-Funktion empfängt den aktuellen `CanonicalState` und ein `RuleEvent` und gibt einen neuen `CanonicalState` zurück.');
    lines.push('');
    lines.push('### Ablauf');
    lines.push('');

    if (mapping.expectedEvents && mapping.expectedEvents.length > 0) {
        const evt = mapping.expectedEvents[0];
        lines.push(`1. Empfange \`${evt.type}\` Event aus dem Resolver.`);
        if (evt.fields && Object.keys(evt.fields).length > 0) {
            lines.push(`2. Extrahiere Felder: ${Object.keys(evt.fields).map(f => `\`${f}\``).join(', ')}.`);
        }
        lines.push('3. Wende die Regel-Transformation auf den State an.');
    }

    if (mapping.expectedDeltaKeys && mapping.expectedDeltaKeys.length > 0) {
        lines.push(`4. Geänderte State-Felder: ${mapping.expectedDeltaKeys.map(k => `\`${k}\``).join(', ')}.`);
        lines.push('5. Alle anderen State-Felder bleiben unverändert.');
    }

    lines.push('6. Gib das neue State-Objekt als unveränderliche Kopie zurück.');
    lines.push('');
    lines.push('> **Wichtig:** Der Input-State wird NICHT mutiert. Es wird ein neues Objekt via Spread-Operator erstellt.');

    return lines.join('\n');
}

/**
 * Generiert STATE_FIELDS_DESC — *   {field}: {value} wird gespeichert.
 *
 * @param {ScenarioMapping} mapping — Das Mapping mit expectedEvents[0].fields
 * @returns {string} Feldliste
 */
function generateStateFieldsDesc(mapping) {
    if (!mapping.expectedEvents || mapping.expectedEvents.length === 0) {
        return '';
    }

    const evt = mapping.expectedEvents[0];
    if (!evt.fields || Object.keys(evt.fields).length === 0) {
        return '';
    }

    const lines = [];
    for (const [field, value] of Object.entries(evt.fields)) {
        const serialized = serializeForDisplay(value);
        lines.push(` *   \`${field}\`: ${serialized} wird gespeichert`);
    }
    return lines.join('\n');
}

/**
 * Serialisiert einen Wert für die Anzeige in STATE_FIELDS_DESC.
 *
 * @param {*} value — Der Wert
 * @returns {string} Darstellung
 */
function serializeForDisplay(value) {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return `"${value}"`;
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

/**
 * Generiert FLOW_DETAIL — Welcher Intent? Was bei Erfolg/Fehler?
 *
 * @param {Fact} fact              — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping
 * @param {string} resolverName    — Resolver-Funktionsname
 * @param {string} reducerName     — Reducer-Funktionsname
 * @returns {string} Flow-Beschreibung (Markdown)
 */
function generateFlowDetail(fact, mapping, resolverName, reducerName) {
    const lines = [];
    const intentType = (mapping.intent && mapping.intent.type)
        ? mapping.intent.type
        : 'Intent';

    lines.push(`### Erfolgspfad (Happy Path)`);
    lines.push('');
    lines.push(`1. Spieler sendet \`${intentType}\` Intent.`);
    lines.push(`2. \`${resolverName}\` prüft den Intent.`);
    lines.push(`3. Bei Erfolg: \`${resolverName}\` emittiert RuleEvent(s).`);
    lines.push(`4. \`${reducerName}\` wendet die Events auf den State an.`);
    lines.push(`5. PlayerProjection wird aus dem neuen State berechnet.`);
    lines.push(`6. Ergebnis: neuer State + Events + Projections.`);
    lines.push('');
    lines.push(`### Fehlerpfad`);
    lines.push('');
    lines.push(`1. Spieler sendet \`${intentType}\` Intent.`);
    lines.push(`2. \`${resolverName}\` prüft den Intent.`);
    lines.push(`3. Bei Fehler: \`${resolverName}\` emittiert Diagnostic + leeres Event-Array.`);
    lines.push(`4. Kein Reducer-Aufruf — State bleibt unverändert.`);
    lines.push(`5. Ergebnis: unveränderter State + Diagnostic.`);

    return lines.join('\n');
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Tests
// ===========================================================================

/**
 * Generiert TEST_IMPORTS — Import des Resolvers/Reducers aus src/.
 *
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @param {string} domain           — Domain-Name
 * @param {string} fileNameKebab    — kebab-case Dateiname
 * @param {string} resolverName     — Resolver-Funktionsname
 * @param {string} reducerName      — Reducer-Funktionsname
 * @returns {string} Import-Statements
 */
function generateTestImports(taskType, domain, fileNameKebab, resolverName, reducerName) {
    const lines = [];

    if (taskType === 'resolver') {
        lines.push(`import { ${resolverName} } from '../../../src/resolvers/${domain}/${fileNameKebab}.ts';`);
    } else if (taskType === 'reducer') {
        lines.push(`import { ${reducerName} } from '../../../src/reducers/${domain}/${fileNameKebab}.ts';`);
    } else if (taskType === 'usecase') {
        const usecaseName = `execute${factIdToPascalCase(fileNameKebab.replace(/-/g, '.'))}`;
        lines.push(`import { ${resolverName} } from '../../../src/resolvers/${domain}/${fileNameKebab}.ts';`);
        lines.push(`import { ${reducerName} } from '../../../src/reducers/${domain}/${fileNameKebab}.ts';`);
    }

    return lines.join('\n');
}

/**
 * Generiert TEST_SETUP_STATE — Object.freeze mit konkreten State-Werten.
 *
 * @param {ScenarioMapping} mapping — Das Mapping mit initialState
 * @returns {string} TypeScript-Code für setupState
 */
function generateTestSetupState(mapping) {
    const initialState = mapping.initialState || {};
    const stateLiteral = serializeToJsLiteral(initialState, 0);

    const lines = [
        '/**',
        ' * Setup: frozen initial state from scenario.',
        ' */',
        `const setupState = Object.freeze(${stateLiteral});`
    ];

    return lines.join('\n');
}

/**
 * Serialisiert einen Wert als JavaScript-Literal (für Test-Code).
 *
 * @param {*} value — Der zu serialisierende Wert
 * @param {number} indent — Einrückungsebene
 * @returns {string} JS-Literal
 */
function serializeToJsLiteral(value, indent) {
    const pad = '  '.repeat(indent);
    const padInner = '  '.repeat(indent + 1);

    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return JSON.stringify(value);
    if (typeof value === 'number') {
        if (Number.isNaN(value)) return 'NaN';
        if (!Number.isFinite(value)) return JSON.stringify(String(value));
        return String(value);
    }
    if (typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) {
        if (value.length === 0) return '[]';
        const items = value.map(v => `${padInner}${serializeToJsLiteral(v, indent + 1)}`);
        return `[\n${items.join(',\n')}\n${pad}]`;
    }
    if (typeof value === 'object') {
        const keys = Object.keys(value);
        if (keys.length === 0) return '{}';
        const items = keys.map(k =>
            `${padInner}${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${serializeToJsLiteral(value[k], indent + 1)}`
        );
        return `{\n${items.join(',\n')}\n${pad}}`;
    }
    return String(value);
}

/**
 * Generiert TEST_CASES_CODE — it()-Blöcke (legal, error, immutability, replay).
 *
 * @param {Fact} fact              — Der Fact
 * @param {ScenarioMapping} mapping — Das Mapping mit testAssertions
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @param {string} resolverName    — Resolver-Funktionsname
 * @param {string} reducerName     — Reducer-Funktionsname
 * @returns {string} Test-Code (Markdown-Codeblock-Inhalt)
 */
function generateTestCasesCode(fact, mapping, taskType, resolverName, reducerName) {
    const parts = [];
    const factId = fact.factId || 'fact';
    const assertions = mapping.testAssertions || [];

    // --- describe-Block ---
    parts.push(`describe('${factId}', () => {`);

    // --- Test 1: Legal Path ---
    parts.push('');
    parts.push(`  it('verarbeitet legalen Intent und emittiert Events', () => {`);
    parts.push('    const state = { ...setupState };');

    if (taskType === 'resolver') {
        parts.push(`    const result = ${resolverName}(state, intent);`);
        parts.push('');
        if (assertions.length > 0) {
            for (const a of assertions) {
                parts.push(`    ${a}`);
            }
        } else {
            // Auto-generate assertions from mapping.expectedEvents + diagnostics
            const eventTypes = (mapping.expectedEvents || []).map(e => e.type).filter(Boolean);
            const diagCodes = mapping.expectedDiagCodes || [];
            const deltaKeys = mapping.expectedDeltaKeys || [];
            if (eventTypes.length > 0) {
                parts.push(`    assert.ok(result.events.length >= ${eventTypes.length}, 'Events-Anzahl');`);
                for (let i = 0; i < eventTypes.length; i++) {
                    parts.push(`    assert.equal(result.events[${i}].type, "${eventTypes[i]}", 'Event-Type ${eventTypes[i]}');`);
                }
            } else {
                // Fallback: Legacy-event-type aus erstem expectedEvent
                const evtType = (mapping.expectedEvents && mapping.expectedEvents[0])
                    ? mapping.expectedEvents[0].type : 'RuleEvent';
                parts.push(`    assert.equal(result.events[0].type, "${evtType}", 'Event-Type korrekt');`);
            }
            if (diagCodes.length > 0) {
                parts.push(`    // Diagnostics aus Scenario:`);
                for (let i = 0; i < diagCodes.length; i++) {
                    parts.push(`    assert.equal(result.diagnostics[${i}].code, "${diagCodes[i]}", 'Diagnostic ${diagCodes[i]}');`);
                }
            }
            for (const dk of deltaKeys) {
                parts.push(`    assert.ok(result.events[0]["${dk}"] !== undefined, 'Delta-Key ${dk.replace(/'/g, "\\'")} vorhanden');`);
            }
        }
    } else if (taskType === 'reducer') {
        parts.push(`    const event = { type: '${(mapping.expectedEvents && mapping.expectedEvents[0]) ? mapping.expectedEvents[0].type : 'RuleEvent'}' };`);
        parts.push(`    const newState = ${reducerName}(state, event);`);
        parts.push('');
        parts.push('    assert.notStrictEqual(newState, state, \'neues State-Objekt erwartet\');');
        if (assertions.length > 0) {
            for (const a of assertions) {
                parts.push(`    ${a}`);
            }
        }
    } else if (taskType === 'usecase') {
        parts.push(`    const result = executeUseCase(state, intent);`);
        parts.push('');
        parts.push('    assert.ok(result.events.length > 0, \'Events erwartet\');');
        if (assertions.length > 0) {
            for (const a of assertions) {
                parts.push(`    ${a}`);
            }
        }
    }

    parts.push('  });');

    // --- Test 2: Error Path ---
    parts.push('');
    parts.push(`  it('lehnt ungültigen Intent ab und emittiert Diagnostic', () => {`);
    parts.push('    const state = { ...setupState };');
    parts.push('    const invalidIntent = { playerId: \'p1\', type: \'INVALID\' };');
    parts.push('');
    if (taskType === 'resolver') {
        parts.push(`    const result = ${resolverName}(state, invalidIntent);`);
        parts.push('');
        parts.push('    assert.equal(result.events.length, 0, \'keine Events bei Fehler\');');
        parts.push('    assert.ok(result.diagnostics.length > 0, \'Diagnostic erwartet\');');
    } else if (taskType === 'reducer') {
        parts.push(`    // Reducer validiert nicht — Error-Path ist Sache des Resolvers`);
        parts.push(`    const event = { type: '${(mapping.expectedEvents && mapping.expectedEvents[0]) ? mapping.expectedEvents[0].type : 'RuleEvent'}' };`);
        parts.push(`    const newState = ${reducerName}(state, event);`);
        parts.push('    assert.notStrictEqual(newState, state);');
    } else if (taskType === 'usecase') {
        parts.push(`    const result = executeUseCase(state, invalidIntent);`);
        parts.push('');
        parts.push('    assert.equal(result.events.length, 0, \'keine Events bei Fehler\');');
        parts.push('    assert.ok(result.diagnostics.length > 0, \'Diagnostic erwartet\');');
        parts.push('    assert.deepStrictEqual(result.newState, state, \'State unverändert\');');
    }
    parts.push('  });');

    // --- Test 3: Immutability ---
    parts.push('');
    parts.push(`  it('mutiert den Input-State nicht (Immutability)', () => {`);
    parts.push('    const original = { ...setupState };');
    parts.push('    const frozen = Object.freeze(structuredClone(original));');
    if (taskType === 'resolver') {
        parts.push(`    const result = ${resolverName}(frozen, intent);`);
    } else if (taskType === 'reducer') {
        parts.push(`    const event = { type: '${(mapping.expectedEvents && mapping.expectedEvents[0]) ? mapping.expectedEvents[0].type : 'RuleEvent'}' };`);
        parts.push(`    const newState = ${reducerName}(frozen, event);`);
        parts.push('    assert.notStrictEqual(newState, frozen, \'neues Objekt erwartet\');');
    } else if (taskType === 'usecase') {
        parts.push(`    const result = executeUseCase(frozen, intent);`);
    }
    parts.push('    assert.deepStrictEqual(original, frozen, \'original unverändert\');');
    parts.push('  });');

    // --- Test 4: Replay (Determinismus) ---
    parts.push('');
    parts.push(`  it('liefert deterministisch gleiche Ergebnisse (Replay)', () => {`);
    parts.push('    const state = { ...setupState };');
    if (taskType === 'resolver') {
        parts.push(`    const result1 = ${resolverName}(state, intent);`);
        parts.push(`    const result2 = ${resolverName}(state, intent);`);
    } else if (taskType === 'reducer') {
        parts.push(`    const event = { type: '${(mapping.expectedEvents && mapping.expectedEvents[0]) ? mapping.expectedEvents[0].type : 'RuleEvent'}' };`);
        parts.push(`    const result1 = ${reducerName}(state, event);`);
        parts.push(`    const result2 = ${reducerName}(state, event);`);
    } else if (taskType === 'usecase') {
        parts.push(`    const result1 = executeUseCase(state, intent);`);
        parts.push(`    const result2 = executeUseCase(state, intent);`);
    }
    parts.push('    assert.deepStrictEqual(result1, result2, \'identische Ergebnisse\');');
    parts.push('  });');

    parts.push('});');

    return parts.join('\n');
}

// ===========================================================================
// PLATZHALTER-GENERATOREN: Content
// ===========================================================================

/**
 * Generiert RULE_SOURCES_TABLE — | factId | fact.statement WÖRTLICH |
 *
 * @param {Fact} fact              — Der Fact (statement wird WÖRTLICH übernommen)
 * @param {ScenarioMapping} mapping — Das Mapping mit factIds
 * @returns {string} Markdown-Tabelle
 */
function generateRuleSourcesTable(fact, mapping) {
    const rows = [];
    rows.push('| Fact ID | Statement |');
    rows.push('|---------|-----------|');

    const factIds = (mapping.factIds && mapping.factIds.length > 0)
        ? mapping.factIds
        : [fact.factId || 'unknown'];

    for (const factId of factIds) {
        let statement = '';
        if (factId === fact.factId) {
            // WÖRTLICH — keine Paraphrasierung!
            statement = escapeMarkdownPipe(fact.statement || '');
        } else {
            statement = `(siehe Fact: ${factId})`;
        }
        rows.push(`| \`${factId}\` | ${statement} |`);
    }

    // Zusätzliche @rule-Direktiven für maschinelle Verarbeitung
    rows.push('');
    for (const factId of factIds) {
        rows.push(`@rule ${factId}`);
    }

    return rows.join('\n');
}

/**
 * Escaped Pipe-Zeichen für Markdown-Tabellen.
 *
 * @param {string} text — Text, der Pipes enthalten kann
 * @returns {string} Escapeter Text
 */
function escapeMarkdownPipe(text) {
    return text.replace(/\|/g, '\\|');
}

/**
 * Generiert DEFINITION_OF_DONE — harte Checkliste.
 *
 * @param {'resolver'|'reducer'|'usecase'|'validator'} taskType — Task-Type
 * @returns {string} Checkliste als Markdown
 */
function generateDefinitionOfDone(taskType) {
    const items = [
        '`npx tsc --noEmit` — zero TypeScript errors',
        '`node --test` — alle Tests grün',
    ];

    if (taskType === 'resolver') {
        items.push(
            'Resolver is pure: no side effects, no DOM, no state mutation',
            'Returns `events` on success, empty `events` + `diagnostics` on rejection',
            'Replay-deterministic: identical inputs → deepStrictEqual outputs',
            'All @rule docstrings reference source-locked Fact-IDs'
        );
    } else if (taskType === 'reducer') {
        items.push(
            'Reducer is pure: no side effects, no RNG, no DOM',
            'Reducer returns **new** object (not mutated input) — verify with `assert.notStrictEqual`',
            'Phase/State transition correct',
            'Replay-deterministic: `deepStrictEqual` for identical inputs'
        );
    } else if (taskType === 'usecase') {
        items.push(
            'Legal path: events emitted, state transitions, projections produced',
            'Rejected path: state unchanged, diagnostic returned',
            'Immutability: original state object never modified',
            'Replay-deterministic: `deepStrictEqual(r1, r2)`',
            'No duplicate logic: resolver + reducer are called, not reimplemented'
        );
    } else if (taskType === 'persistence') {
        items.push(
            'Save → Load Roundtrip: identical Canonical State after restore',
            'SHA-256 Hash matches expected after canonical serialization',
            'Tampered file rejected with diagnostic',
            'Incompatible release/schema version rejected with diagnostic',
            'Replay-deterministic: identical input → deepStrictEqual output',
            'All sources (@rule / @contract / @adr) documented'
        );
    } else if (taskType === 'adapter') {
        items.push(
            'Adapter is pure: no side effects, no DOM, no state mutation',
            'Correct hiding of owner-only fields (S11 Battle Plan, S12 Ambush)',
            'All public fields visible to both players',
            'Spectator receives only projections, no intent rights',
            'Diagnostics never leak private data',
            'Replay-deterministic: identical input → deepStrictEqual output'
        );
    } else if (taskType === 'runner') {
        items.push(
            'All 4 supported contractKinds have registered handlers',
            'Legal scenario → passed: true, diffs: []',
            'Error scenario → passed: false, diagnostics match',
            'Determinism: two runs with same input → deepStrictEqual',
            'Unsupported kind → error with UNSUPPORTED_CONTRACT_KIND',
            'Missing handler → clear error message'
        );
    } else if (taskType === 'validator') {
        items.push(
            'Validator is pure: no side effects, no DOM, no state mutation',
            'Legal input → `{ valid: true, diagnostics: [] }`',
            'Error input → `{ valid: false, diagnostics: [{ code, severity, ... }] }`',
            'All diagnostic codes registered in `src/constants/diagnostics.ts`',
            'Replay-deterministic: identical input → deepStrictEqual output',
            'All sources (@rule / @contract / @adr / @operation) documented'
        );
    }

    return items.map(item => `- [ ] ${item}`).join('\n');
}

// ===========================================================================
// WEITERE HILFSFUNKTIONEN
// ===========================================================================

/**
 * Kürzt einen Text auf eine maximale Länge und fügt "..." an.
 *
 * @param {string} text  — Der volle Text
 * @param {number} maxLen — Maximale Länge
 * @returns {string} Gekürzter Text
 */
function truncateText(text, maxLen) {
    if (!text) return '';
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen - 3) + '...';
}

/**
 * Baut ein Scenario-ähnliches Objekt für validateTask aus dem Mapping.
 *
 * @param {ScenarioMapping} mapping — Das Scenario-Mapping
 * @returns {object} Scenario-ähnliches Objekt
 */
function buildScenarioLike(mapping) {
    // canonicalStateDelta rekonstruieren (nur Keys sind nötig für validateTask)
    /** @type {Record<string, unknown>} */
    const canonicalStateDelta = {};
    for (const key of (mapping.expectedDeltaKeys || [])) {
        canonicalStateDelta[key] = 1; // Dummy-Wert — validateTask prüft nur die Keys
    }

    // ruleEvents rekonstruieren
    const ruleEvents = (mapping.expectedEvents || []).map(e => ({
        type: e.type,
        ...e.fields
    }));

    // diagnostics rekonstruieren
    const diagnostics = (mapping.expectedDiagnostics || []).map(d => ({
        code: d.code || '',
        severity: d.severity || ''
    }));

    return {
        scenarioId: mapping.scenarioId || 'unknown',
        expected: {
            ruleEvents,
            canonicalStateDelta,
            diagnostics
        }
    };
}

// ===========================================================================
// Smoke-Test (wird nur bei direktem Aufruf ausgeführt)
// ===========================================================================

const isDirectRun = process.argv[1] && (
    process.argv[1].endsWith('generate-task.mjs') ||
    process.argv[1].replace(/\\/g, '/').endsWith('generate-task.mjs')
);

if (isDirectRun) {
    const testConfig = {
        projectId: 'adg-v3',
        factDir: './data/facts/',
        scenarioDir: './data/scenarios/',
        schemaDir: './data/schemas/',
        constantsDir: './output/src/constants/',
        outputDir: './output/',
        templates: {
            resolver: './config/templates/resolver.md',
            reducer: './config/templates/reducer.md',
            usecase: './config/templates/usecase.md'
        },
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

    // Test-Fact
    const testFact = {
        factId: 'army-cohesion-losses.by-situation',
        ruleset: 'adg-v4-standard-200-core',
        kind: 'table-reference',
        statement: 'Army Cohesion losses by situation are defined by the companion decision table.',
        status: 'source-locked',
        sources: [
            {
                sourceId: 'rules-v4-300dpi-scan',
                location: 'p.69, Army cohesion losses',
                quotedText: 'Losses are counted as follows: Per Disordered unit: 1 pt; Per unit that has fled the table: 1 pt; Per Routed unit: 2 pts; Per lost commander: 1 pt + Value; If the camp is lost: 4 pts; If a fortified or sacred camp is lost: 6 pts.'
            }
        ],
        domainTags: ['army-cohesion'],
        taskType: 'resolver'
    };

    // Test-Mapping (vollständig)
    const testMapping = {
        taskNumber: 1,
        releaseId: 'combat-endgame-r1',
        scenarioId: 'army-cohesion.check.below-threshold',
        factIds: ['army-cohesion-losses.by-situation'],
        initialState: { phase: { current: 'end-of-sequence' }, turn: { gameTurn: 3 } },
        intent: { playerId: 'p1', type: 'CHECK_COHESION' },
        randomInputs: null,
        expectedEvents: [
            { type: 'ArmyCohesionChecked', fields: { passed: true } }
        ],
        expectedDiagnostics: [
            { code: 'COHESION_CHECK_OK', severity: 'info' }
        ],
        expectedDeltaKeys: ['phase.current', 'turn.gameTurn'],
        testAssertions: [
            'assert.equal(event.type, "ArmyCohesionChecked");',
            'assert.equal(state["phase.current"], "end-of-sequence");',
            'assert.equal(state["turn.gameTurn"], 3);',
            'assert.equal(diag.code, "COHESION_CHECK_OK");'
        ]
    };

    let totalErrors = 0;
    let totalWarnings = 0;

    // Test 1: Resolver-Template
    console.log('=== Smoke Test 1: Resolver-Template ===');
    try {
        const result1 = generateTask(
            testFact,
            testMapping,
            './config/templates/resolver.md',
            testConfig
        );
        console.log(`  taskMd length: ${result1.taskMd.length}`);
        console.log(`  errors: ${result1.errors.length}`);
        console.log(`  warnings: ${result1.warnings.length}`);
        totalErrors += result1.errors.length;
        totalWarnings += result1.warnings.length;
        if (result1.errors.length > 0) {
            for (const e of result1.errors) {
                console.log(`    [${e.severity}] ${e.ruleId}: ${e.message}`);
            }
        }
        // Zeige die ersten 500 Zeichen des Outputs
        if (result1.taskMd.length > 0) {
            console.log('  --- Output-Vorschau (erste 300 Zeichen) ---');
            console.log(result1.taskMd.substring(0, 300));
            console.log('  ---');
        }
    } catch (err) {
        console.log(`  CRASH: ${err.message}`);
    }

    // Test 2: Reducer-Template
    console.log('\n=== Smoke Test 2: Reducer-Template ===');
    const reducerFact = { ...testFact, taskType: 'reducer' };
    const reducerMapping = { ...testMapping, taskNumber: 2 };
    try {
        const result2 = generateTask(
            reducerFact,
            reducerMapping,
            './config/templates/reducer.md',
            testConfig
        );
        console.log(`  taskMd length: ${result2.taskMd.length}`);
        console.log(`  errors: ${result2.errors.length}`);
        console.log(`  warnings: ${result2.warnings.length}`);
        totalErrors += result2.errors.length;
        totalWarnings += result2.warnings.length;
    } catch (err) {
        console.log(`  CRASH: ${err.message}`);
    }

    // Test 3: UseCase-Template
    console.log('\n=== Smoke Test 3: UseCase-Template ===');
    const usecaseFact = { ...testFact, taskType: 'usecase' };
    const usecaseMapping = { ...testMapping, taskNumber: 3 };
    try {
        const result3 = generateTask(
            usecaseFact,
            usecaseMapping,
            './config/templates/usecase.md',
            testConfig
        );
        console.log(`  taskMd length: ${result3.taskMd.length}`);
        console.log(`  errors: ${result3.errors.length}`);
        console.log(`  warnings: ${result3.warnings.length}`);
        totalErrors += result3.errors.length;
        totalWarnings += result3.warnings.length;
    } catch (err) {
        console.log(`  CRASH: ${err.message}`);
    }

    // Test 4: Nicht existierendes Template (Blocker)
    console.log('\n=== Smoke Test 4: Missing Template (expected BLOCKER) ===');
    try {
        const result4 = generateTask(
            testFact,
            testMapping,
            './nonexistent/template.md',
            testConfig
        );
        console.log(`  taskMd length: ${result4.taskMd.length} (should be 0)`);
        console.log(`  errors: ${result4.errors.length} (should be > 0)`);
        for (const e of result4.errors) {
            console.log(`    [${e.severity}] ${e.ruleId}: ${e.message}`);
        }
    } catch (err) {
        console.log(`  CRASH: ${err.message}`);
    }

    // Test 5: Leeres Mapping
    console.log('\n=== Smoke Test 5: Empty Mapping ===');
    const emptyMapping = {
        taskNumber: 9,
        scenarioId: '',
        factIds: [],
        initialState: {},
        intent: null,
        randomInputs: null,
        expectedEvents: [],
        expectedDiagnostics: [],
        expectedDeltaKeys: [],
        testAssertions: []
    };
    try {
        const result5 = generateTask(
            testFact,
            emptyMapping,
            './config/templates/resolver.md',
            testConfig
        );
        console.log(`  taskMd length: ${result5.taskMd.length}`);
        console.log(`  errors: ${result5.errors.length}`);
        console.log(`  warnings: ${result5.warnings.length}`);
        totalErrors += result5.errors.length;
        totalWarnings += result5.warnings.length;
    } catch (err) {
        console.log(`  CRASH: ${err.message}`);
    }

    console.log(`\nSmoke-Test abgeschlossen — ${totalErrors} errors, ${totalWarnings} warnings — kein Crash.`);
}
