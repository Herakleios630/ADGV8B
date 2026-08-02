/**
 * map-scenarios.mjs — Modul 3: Scenario → ScenarioMapping
 *
 * Liest eine einzelne Scenario-JSON-Datei und extrahiert deren Struktur
 * für die Task-Card-Generierung (generate-task.mjs).
 *
 * @module map-scenarios
 */

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// ---------------------------------------------------------------------------
// JSDoc Interface
// ---------------------------------------------------------------------------

/**
 * @typedef {object} ScenarioMapping
 * @property {string}   scenarioId        — Fachlicher Bezeichner des Scenarios
 * @property {string[]} factIds           — Referenzierte Fact-IDs (aus recordDependencies.factIds)
 * @property {object}   initialState      — Kanonischer Startzustand
 * @property {object|null} intent         — Spieler-Intent (null wenn nicht vorhanden)
 * @property {Array<{purpose: string; result: number}>|null} randomInputs
 *                                        — Vorab festgelegte Zufallswerte (null wenn nicht vorhanden)
 * @property {Array<{type: string; fields: Record<string, unknown>}>} expectedEvents
 *                                        — Erwartete Rule-Events (type + alle weiteren Felder)
 * @property {Array<{code: string; severity: string}>} expectedDiagnostics
 *                                        — Erwartete Diagnostics (code + severity)
 * @property {string[]} expectedDeltaKeys — Keys des canonicalStateDelta (exakt aus dem Scenario)
 * @property {string[]} testAssertions    — Generierte assert.equal/assert.ok Zeilen
 */

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------

/**
 * Serialisiert einen beliebigen Wert in eine JavaScript-Literal-Darstellung,
 * die in assert.equal()-Aufrufen verwendet werden kann.
 *
 * @param {*} value - Der zu serialisierende Wert.
 * @returns {string} JavaScript-Literal-String.
 */
function serializeValue(value) {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return JSON.stringify(value);
    if (typeof value === 'number') {
        // NaN und Infinity müssen als String ausgegeben werden
        if (Number.isNaN(value)) return 'NaN';
        if (!Number.isFinite(value)) return JSON.stringify(String(value));
        return String(value);
    }
    if (typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) return JSON.stringify(value);
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

// ---------------------------------------------------------------------------
// Hauptfunktion
// ---------------------------------------------------------------------------

/**
 * Liest eine einzelne Scenario-JSON-Datei und extrahiert das ScenarioMapping.
 *
 * @param {string} scenarioPath — Pfad zur Scenario-JSON-Datei (absolut oder relativ).
 * @returns {ScenarioMapping} Die extrahierte Mapping-Struktur.
 * @throws {Error} Wenn die Datei nicht gelesen werden kann oder ungültiges JSON enthält.
 */
export function mapScenario(scenarioPath) {
    // 1. Datei lesen
    let raw;
    try {
        raw = readFileSync(scenarioPath, 'utf-8');
    } catch (err) {
        throw new Error(`Failed to read scenario file: ${scenarioPath}`, { cause: err });
    }

    // 2. JSON parsen
    let scenario;
    try {
        scenario = JSON.parse(raw);
    } catch (err) {
        throw new Error(`Invalid JSON in scenario file: ${scenarioPath}`, { cause: err });
    }

    // 3. Felder extrahieren (gemäß Spec 4)

    // 3.1 scenarioId
    const scenarioId = scenario.scenarioId;

    // 3.2 factIds aus recordDependencies
    const factIds = scenario.recordDependencies?.factIds ?? [];

    // 3.3 initialState
    const initialState = scenario.initialState ?? {};

    // 3.4 intent — kann null sein (kein Fehler)
    const intent = scenario.intent ?? null;

    // 3.5 randomInputs — kann null sein (kein Fehler)
    const randomInputs = scenario.randomInputs ?? null;

    // 3.6 expected.ruleEvents[] — bei fehlenden events → leeres Array
    const rawEvents = scenario.expected?.ruleEvents ?? [];
    const expectedEvents = rawEvents.map(evt => {
        const { type = '', ...fields } = evt;
        return { type, fields };
    });

    // 3.7 expected.diagnostics[] — bei fehlenden diagnostics → leeres Array
    const rawDiagnostics = scenario.expected?.diagnostics ?? [];
    const expectedDiagnostics = rawDiagnostics.map(diag => ({
        code: diag.code ?? '',
        severity: diag.severity ?? ''
    }));

    // 3.8 canonicalStateDelta → Keys exakt übernehmen (keine Umbenennung)
    const canonicalDelta = scenario.expected?.canonicalStateDelta ?? {};
    const expectedDeltaKeys = Object.keys(canonicalDelta);

    // 3.9 testAssertions generieren
    const testAssertions = [];

    // Für jedes Event → assert.equal(event.type, "X")
    for (const evt of rawEvents) {
        const type = evt.type ?? '';
        testAssertions.push(`assert.equal(event.type, ${JSON.stringify(type)});`);
    }

    // Für jedes Delta → assert.equal(state["key"], value)
    for (const key of expectedDeltaKeys) {
        const value = canonicalDelta[key];
        testAssertions.push(`assert.equal(state[${JSON.stringify(key)}], ${serializeValue(value)});`);
    }

    // Für jedes Diagnostic → assert.equal(diag.code, "X")
    for (const diag of rawDiagnostics) {
        const code = diag.code ?? '';
        testAssertions.push(`assert.equal(diag.code, ${JSON.stringify(code)});`);
    }

    return {
        scenarioId,
        factIds,
        initialState,
        intent,
        randomInputs,
        expectedEvents,
        expectedDiagnostics,
        expectedDeltaKeys,
        testAssertions
    };
}

// ---------------------------------------------------------------------------
// Smoke-Test (wird nur bei direktem Aufruf ausgeführt)
// ---------------------------------------------------------------------------

const isDirectRun = process.argv[1] && (
    process.argv[1].endsWith('map-scenarios.mjs') ||
    process.argv[1].replace(/\\/g, '/').endsWith('map-scenarios.mjs')
);

if (isDirectRun) {
    const { globSync } = await import('node:fs');
    const scenarioFiles = globSync('data/scenarios/**/*.json');
    if (scenarioFiles.length === 0) {
        console.log('smoke: No scenario files found — OK (no crash)');
    } else {
        const first = scenarioFiles[0];
        const result = mapScenario(first);
        console.log(`smoke: Mapped scenario "${result.scenarioId}" from ${scenarioFiles.length} files — OK`);
        console.log(`  factIds:       ${result.factIds.length}`);
        console.log(`  expectedEvents: ${result.expectedEvents.length}`);
        console.log(`  diagnostics:   ${result.expectedDiagnostics.length}`);
        console.log(`  deltaKeys:     ${result.expectedDeltaKeys.length}`);
        console.log(`  assertions:    ${result.testAssertions.length}`);
    }
}
