# Logging & Debugging Schema

> **Verbindliche Spezifikation für strukturiertes Logging, Diagnostics, Error-Handling, Performance-Tracing und Debug-Overlays.**
> Alle Engine-Funktionen, State-Transitions und UI-Debug-Komponenten folgen diesem Schema.

---

## 1. Diagnostics-Pattern (Engine-Kontrakt)

Jede Engine-Funktion, die eine Regel-Validierung durchführt, MUSS ein `DiagnosticsResult`-Objekt zurückgeben.

### Typdefinition

```typescript
// src/engine/core/diagnostics.js (NEU)

/**
 * @typedef {Object} DiagnosticEntry
 * @property {string} code – Eindeutiger Fehler-/Hinweis-Code (z.B. 'zoc-blocked', 'out-of-range')
 * @property {'blocker' | 'error' | 'warning' | 'info'} severity – Schweregrad
 * @property {string} message – Für den Spieler lesbare Meldung (i18n-ready)
 * @property {string} [rule] – Regel-Referenz (z.B. 'docs/spec/01-regelwerk/zoc.md §ZOCBand')
 * @property {Object} [details] – Optionale technische Details (Koordinaten, Distanzen, IDs)
 */

/**
 * @typedef {Object} DiagnosticsResult
 * @property {boolean} legal – Ist die Aktion regelkonform?
 * @property {DiagnosticEntry[]} diagnostics – Liste aller Diagnosen (leer wenn legal)
 */

/**
 * Erzeugt ein legales Ergebnis ohne Diagnosen.
 * @returns {DiagnosticsResult}
 */
export function okResult() {
  return { legal: true, diagnostics: [] };
}

/**
 * Erzeugt ein illegales Ergebnis mit einer oder mehreren Diagnosen.
 * @param {...DiagnosticEntry} entries
 * @returns {DiagnosticsResult}
 */
export function failResult(...entries) {
  return { legal: false, diagnostics: entries };
}

/**
 * Erzeugt eine einzelne DiagnosticEntry.
 * @param {Object} params
 * @param {'blocker'|'error'|'warning'|'info'} params.severity
 * @param {string} params.code
 * @param {string} params.message
 * @param {string} [params.rule]
 * @param {Object} [params.details]
 * @returns {DiagnosticEntry}
 */
export function diag({ severity, code, message, rule, details }) {
  return { severity, code, message, ...(rule && { rule }), ...(details && { details }) };
}
```

### Verbindliche Regeln für Engine-Funktionen

1. **Jede Validierungs-Funktion** gibt `DiagnosticsResult` zurück (nie `boolean` oder `undefined`).
2. **Keine Exceptions werfen** für erwartete Fehler (illegale Aktionen). Exception = Programmfehler, nicht Regelverstoß.
3. **DiagnosticEntry.code** ist `kebab-case` und eindeutig im jeweiligen Engine-Modul.
4. **DiagnosticEntry.text** ist auf Deutsch, aber als Template für spätere i18n (keine Hartkodierung von UI-Texten in der Engine).
5. **DiagnosticEntry.rule** ist optional, aber bei regel-spezifischen Prüfungen anzugeben.
6. **Keine Side-Effects**: Diagnostics-Erzeugung darf keine State-Änderungen oder Logging-Aufrufe enthalten.

### Beispiele

```js
// src/engine/movement/validation.js
import { diag, okResult, failResult } from '../core/diagnostics.js';

export function validateAdvance(unit, endPose, enemyUnits) {
  const problems = [];

  if (isInEnemyZoc(endPose, enemyUnits)) {
    problems.push(diag({
      severity: 'error',
      code: 'zoc-blocked',
      message: 'Zielposition ist in feindlicher ZOC',
      rule: 'docs/spec/01-regelwerk/zoc.md §ZOCBand',
      details: { endPose, nearestEnemyId: findNearestEnemy(endPose, enemyUnits)?.id },
    }));
  }

  if (exceedsMovementBudget(unit, endPose)) {
    problems.push(diag({
      severity: 'error',
      code: 'budget-exceeded',
      message: 'Bewegungsbudget überschritten',
      rule: 'docs/spec/01-regelwerk/movement.md §MovementAllowance',
      details: { budget: unit.remainingMoveUd, required: distance(endPose, unit.pose) },
    }));
  }

  if (problems.length === 0) return okResult();

  // Warnungen filtern: Nur error-Level macht Aktion illegal
  const hasError = problems.some(p => p.severity === 'error');
  return { legal: !hasError, diagnostics: problems };
}
```

```js
// Engine-Funktion ohne Validierung (reine Berechnung)
// → Kein DiagnosticsResult nötig, nur regulären Rückgabetyp
export function calculateAdvanceEndPose(startPose, distanceUd) {
  return {
    xUd: startPose.xUd + distanceUd * Math.cos(startPose.rotationRadians),
    yUd: startPose.yUd + distanceUd * Math.sin(startPose.rotationRadians),
    rotationRadians: startPose.rotationRadians,
  };
}
```

---

## 2. Log-Level & JSON-Schema

### Log-Level (priorisiert)

| Level | Wert | Verwendung | Im Dev-Build | Im Prod-Build |
|-------|------|------------|--------------|---------------|
| `ERROR` | 0 | Unerwartete Fehler, State-Inkonsistenzen, Programmfehler | ✅ immer | ✅ immer |
| `WARN` | 1 | Regelverstöße (vom Spieler), Config-Probleme, Abwärtskompatibilität | ✅ immer | ✅ immer |
| `INFO` | 2 | Phase-Transitions, Action-Dispatch, Benutzeraktionen | ✅ immer | ❌ deaktiviert |
| `DEBUG` | 3 | Engine-Details, Validierungsergebnisse, Berechnungen | ✅ immer | ❌ deaktiviert |
| `TRACE` | 4 | Performance-Timing, Schritt-für-Schritt-Details | nur explizit aktiviert | ❌ deaktiviert |

### JSON-Schema für Log-Einträge

```typescript
// src/constants/log-levels.js (NEU)
export const LOG_LEVEL = Object.freeze({
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
  TRACE: 4,
});

export const LOG_LEVEL_NAMES = Object.freeze({
  0: 'ERROR',
  1: 'WARN',
  2: 'INFO',
  3: 'DEBUG',
  4: 'TRACE',
});
```

```typescript
// Jeder Log-Eintrag (JSONL)
interface LogEntry {
  /** ISO-8601 Timestamp */
  timestamp: string;           // z.B. "2025-07-11T14:30:25.123Z"
  /** Log-Level numerisch */
  level: number;               // 0-4 gemäß LOG_LEVEL
  /** Log-Level als String */
  levelName: string;           // "ERROR" | "WARN" | "INFO" | "DEBUG" | "TRACE"
  /** Bereich des Geschehens */
  module: string;              // z.B. "movement", "charge", "state", "ui", "system"
  /** Kurzer, maschinenlesbarer Code (kebab-case) */
  code: string;                // z.B. "advance-confirmed", "zoc-violation"
  /** Für Menschen lesbare Nachricht */
  message: string;
  /** Aktuelle Spielphase zum Zeitpunkt des Logs (optional) */
  phase?: string;              // z.B. "movement", "shooting"
  /** Aktueller Spieler (optional) */
  playerId?: number;
  /** Optionale Detail-Daten (strukturiert, kein nested Chaos) */
  data?: Record<string, unknown>;
  /** Stack-Trace nur bei ERROR-Level (optional) */
  stack?: string;
  /** Performance-Daten (nur bei TRACE-Level) */
  perf?: {
    durationMs: number;
    label: string;
  };
}
```

### JSONL-Format

Logs werden als [JSONL](https://jsonlines.org/) (eine Zeile = ein JSON-Objekt) gespeichert:

```jsonl
{"timestamp":"2025-07-11T14:30:25.123Z","level":2,"levelName":"INFO","module":"state","code":"action-dispatched","message":"Action BEGIN_ADVANCE_PREVIEW für Einheit u5","phase":"movement","playerId":1}
{"timestamp":"2025-07-11T14:30:25.124Z","level":3,"levelName":"DEBUG","module":"movement","code":"validate-advance","message":"Advance-Validierung: start=(10,15) end=(12,15,rot=0)","data":{"unitId":"u5","startPose":{"xUd":10,"yUd":15,"rotationRadians":0},"endPose":{"xUd":12,"yUd":15,"rotationRadians":0}}}
{"timestamp":"2025-07-11T14:30:25.125Z","level":1,"levelName":"WARN","module":"movement","code":"zoc-blocked","message":"Zielposition ist in feindlicher ZOC","phase":"movement","playerId":1,"data":{"unitId":"u5","nearestEnemyId":"e3"}}
```

### Filter-Möglichkeiten (für Debug-Inspector)

- Nach Level: `level >= WARN` (nur Warnungen und Fehler)
- Nach Modul: `module === 'movement'`
- Nach Code: `code === 'zoc-blocked'`
- Nach Phase: `phase === 'shooting'`
- Zeitbereich: `timestamp > '2025-07-11T14:00:00Z'`
- Kombinationen: `level >= DEBUG && module !== 'trace'`

---

## 3. Error-Handling-Konzept

### Drei Fehler-Kategorien

| Kategorie | Beschreibung | Behandlung |
|-----------|-------------|------------|
| **Erwartete Regelverstöße** | Spieler versucht illegale Aktion (ZOC, Budget, etc.) | Engine gibt `DiagnosticsResult` mit `legal: false` → Reducer blockt → UI zeigt Meldung |
| **State-Inkonsistenz** | State-Validierung schlägt fehl (ungültiger Phasen-Übergang, fehlende Felder) | Reducer wirft `StateError` → Error-Handler setzt State zurück auf letzten konsistenten Snapshot |
| **Programmfehler** | Bug, TypeError, undefined access, etc. | `try/catch` im Action-Dispatch → Error-Handler loggt und zeigt "Interner Fehler" im UI |

### Error-Handler (State-Ebene)

```typescript
// src/state/error-handler.js (NEU)

/**
 * @typedef {Object} ErrorState
 * @property {boolean} hasError
 * @property {'state' | 'engine' | 'ui'} category
 * @property {string} code
 * @property {string} message
 * @property {string} [stack]
 * @property {Object} [stateBefore]
 */

export function createErrorState(category, code, message, stack) {
  return {
    hasError: true,
    category,
    code,
    message,
    ...(stack && { stack }),
  };
}

export function clearErrorState() {
  return { hasError: false, category: null, code: null, message: null };
}

/**
 * Wrapper für Action-Dispatch mit Error-Boundary.
 * @param {Function} dispatch – Die originale Dispatch-Funktion
 * @returns {Function} Gecurryte Dispatch-Funktion mit Error-Handling
 */
export function withErrorHandling(dispatch) {
  return function (state, action) {
    try {
      const newState = dispatch(state, action);

      // State-Konsistenz-Prüfung nach dem Dispatch
      if (newState && newState.phase && !isValidPhase(newState.phase)) {
        throw new StateError('invalid-phase', `Ungültige Phase: ${newState.phase}`);
      }

      return newState;
    } catch (err) {
      const errorState = createErrorState(
        err instanceof StateError ? 'state' : 'engine',
        err.code || 'unexpected-error',
        err.message || 'Ein unerwarteter Fehler ist aufgetreten.',
        err.stack
      );

      // Loggen
      logEntry({
        level: LOG_LEVEL.ERROR,
        module: 'system',
        code: errorState.code,
        message: errorState.message,
        data: { stateBefore: hashState(state) },
        stack: errorState.stack,
      });

      // State zurücksetzen (letzten konsistenten Snapshot laden)
      return { ...state, error: errorState };
    }
  };
}
```

### Phase-Transition-Fehler

```typescript
// src/engine/phase-protocol/validation.js
import { diag, failResult } from '../core/diagnostics.js';

export function validatePhaseTransition(currentPhase, targetPhase, state) {
  const problems = [];

  if (!isValidTransition(currentPhase, targetPhase)) {
    problems.push(diag({
      severity: 'error',
      code: 'invalid-phase-transition',
      message: `Übergang von ${currentPhase} nach ${targetPhase} ist nicht erlaubt.`,
      rule: 'docs/spec/02-architektur/phase-protocol.md',
      details: { currentPhase, targetPhase },
    }));
  }

  if (targetPhase === 'movement' && !hasActiveCorps(state)) {
    problems.push(diag({
      severity: 'error',
      code: 'no-active-corps',
      message: 'Kein aktives Corps für die Movement-Phase.',
    }));
  }

  if (problems.length > 0) return failResult(...problems);
  return { legal: true, diagnostics: [] };
}
```

---

## 4. Performance-Tracing

### Was wird gemessen

| Messpunkt | Typ | Gemessene Größe |
|-----------|-----|-----------------|
| Engine-Funktion | Einzelfunktion | Dauer in ms, Input-Größe (z.B. Einheitenanzahl) |
| Action-Dispatch | Dispatch-Zyklus | Dauer gesamt, Dauer Engine-Teil, Dauer State-Update |
| Phase-Transition | Kompletter Durchlauf | Dauer, Anzahl geänderter Einheiten |
| UI-Rendering | Rendering-Durchlauf | Dauer, Anzahl DOM-Updates |
| Spatial Grid Query | Grid-Operation | Dauer, Ergebnisgröße |

### Tracing-API

```typescript
// src/debug/perf-tracer.js (NEU)

/**
 * @typedef {Object} TraceEntry
 * @property {string} label
 * @property {number} durationMs
 * @property {string} category – 'engine' | 'state' | 'ui'
 * @property {number} [inputSize]
 * @property {number} [outputSize]
 * @property {number} timestamp
 */

const traceBuffer = [];
const TRACE_BUFFER_SIZE = 1000;

/**
 * Misst die Dauer einer Funktion und schreibt einen Trace-Eintrag.
 * @param {string} label
 * @param {string} category
 * @param {() => T} fn
 * @returns {{ result: T, trace: TraceEntry }}
 */
export function trace(label, category, fn) {
  const start = performance.now();
  const result = fn();
  const durationMs = performance.now() - start;

  const trace = { label, durationMs, category, timestamp: Date.now() };
  traceBuffer.push(trace);
  if (traceBuffer.length > TRACE_BUFFER_SIZE) traceBuffer.shift();

  return { result, trace };
}

/**
 * Gibt alle aktuellen Trace-Daten aus.
 * @param {Object} [filter]
 * @param {number} [filter.minDurationMs]
 * @param {string} [filter.category]
 * @returns {TraceEntry[]}
 */
export function getTraces(filter) {
  let entries = [...traceBuffer];
  if (filter?.minDurationMs) entries = entries.filter(e => e.durationMs >= filter.minDurationMs);
  if (filter?.category) entries = entries.filter(e => e.category === filter.category);
  return entries;
}

/**
 * Leert den Trace-Buffer.
 */
export function clearTraces() {
  traceBuffer.length = 0;
}
```

### Anwendung in Engine-Funktionen (optional, nur bei TRACE-Level)

```js
// Beispiel: Spatial Grid Query mit Tracing
export function queryGrid(grid, rect, unitId) {
  // Nur im Dev-Build & TRACE-Level aktiv
  if (__DEV__ && currentLogLevel >= LOG_LEVEL.TRACE) {
    return trace('spatial-grid-query', 'engine', () => {
      const start = performance.now();
      const result = grid.query(rect);
      logTrace({
        code: 'grid-query',
        message: `Grid-Query für ${unitId}: ${result.length} Ergebnisse`,
        data: { rect, resultCount: result.length },
        perf: { durationMs: performance.now() - start, label: 'spatial-grid-query' },
      });
      return result;
    }).result;
  }
  return grid.query(rect);
}
```

### Overhead-Grenze

- Performance-Tracing DARF **maximal 0.5ms pro Aufruf** kosten.
- Tracing wird bei `__DEV__ = false` komplett aus dem Build entfernt (Tree-Shaking).
- Der Trace-Buffer ist auf 1000 Einträge begrenzt (Ringbuffer).

---

## 5. Debug-Overlay-Konzept

### Toggle-System

```typescript
// src/constants/build-mode.js (NEU)

/** @type {boolean} True im Dev-Build, False im Prod-Build */
export const __DEV__ = typeof window !== 'undefined'
  ? window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  : false;
```

```typescript
// src/debug/debug-overlay.js (NEU – NUR im Dev-Build)

/**
 * Debug-Overlay-Typen (ein-/ausschaltbar)
 * @readonly
 * @enum {string}
 */
export const OVERLAY_TYPE = Object.freeze({
  ZOC: 'zoc',
  RANGE: 'range',
  GHOST: 'ghost',       // Preview-Ghosts (immer sichtbar, aber Dev-Version zeigt zusätzliche Infos)
  GRID: 'grid',         // Spielfeld-Gitter + Koordinaten
  UNIT_IDS: 'unit-ids', // Einheiten-IDs über ihren Bases
  PHASE_FLOW: 'phase-flow', // Aktuelle Phase + Historie als Overlay
  LOG_CONSOLE: 'log-console', // Live-Log-Konsole im Browser
});

// Zustand der Overlays (Default: nur Ghost aktiv)
const overlayState = new Map([
  [OVERLAY_TYPE.ZOC, false],      // ZOC nur auf Tastendruck
  [OVERLAY_TYPE.RANGE, false],    // Reichweite nur auf Tastendruck
  [OVERLAY_TYPE.GHOST, true],     // Ghosts immer an
  [OVERLAY_TYPE.GRID, false],     // Grid aus, per Toggle aktivierbar
  [OVERLAY_TYPE.UNIT_IDS, false], // Einheiten-IDs aus
  [OVERLAY_TYPE.PHASE_FLOW, false],
  [OVERLAY_TYPE.LOG_CONSOLE, false],
]);
```

### Hotkeys (Dev-Build)

| Taste | Overlay | Status |
|-------|---------|--------|
| `Z` | ZOC an/aus | Dev-only |
| `R` | Range an/aus | Dev-only |
| `G` | Grid an/aus | Dev-only |
| `I` | Unit IDs an/aus | Dev-only |
| `L` | Log-Konsole an/aus | Dev-only |
| `F12` | Debug-Inspector öffnen | Dev-only |
| `` ` `` (Gravis) | Performance-Overlay an/aus | Dev-only |

### Implementierungs-Prinzipien

1. **Overlays sind reine UI-Komponenten** in `src/ui/overlays.js`. Sie lesen State über Selectors, rendern DOM-Elemente.
2. **Toggle-Zustand** lebt in `src/state/ui-state.js` (ein Teil des globalen State), damit er auch im Replay erhalten bleibt.
3. **Transparenz**: Jedes Overlay hat eine eigene Opacity (Default 0.4 für ZOC/Range, 0.8 für Ghosts).
4. **Dev-only vs. Spieler**: `Z`, `R`, `G`, `I` sind auch für Spieler sinnvoll (z.B. Grid zur Orientierung). `F12`, `` ` ``, `L` sind reine Dev-Tools und funktionieren nur im Dev-Build. Die Unterscheidung erfolgt über `__DEV__`.

---

## 6. Build-Flags (Dev/Prod)

### Konstanten

```javascript
// src/constants/build-mode.js
export const __DEV__ = /* siehe oben */;
export const __LOG_LEVEL__ = __DEV__ ? 3 : 0; // DEBUG im Dev, ERROR+WARN im Prod
export const __TRACE_ENABLED__ = __DEV__;      // Tracing nur im Dev
export const __INSPECTOR_ENABLED__ = __DEV__;  // Debug-Inspector nur im Dev
```

### Tree-Shaking

Alle Debug-Dateien (`src/debug/*`) werden nur im Dev-Build geladen:

```javascript
// Vite-Konfiguration (vite.config.js)
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  define: {
    __DEV__: mode === 'development',
    __LOG_LEVEL__: mode === 'development' ? 3 : 0,
    __TRACE_ENABLED__: mode === 'development',
    __INSPECTOR_ENABLED__: mode === 'development',
  },
  build: {
    rollupOptions: {
      // Debug-Module nur im Dev-Build einschließen
      external: mode === 'production' ? [/src\/debug\//] : [],
    },
  },
}));
```

### Verhalten im Prod-Build

- `src/debug/` wird nicht ausgeliefert (Tree-Shaking)
- `__LOG_LEVEL__ = 0` → nur ERROR und WARN werden geloggt
- `src/state/error-handler.js` bleibt aktiv (ERROR+WARN logging)
- `Action-Log` für Replay bleibt aktiv (ist kein Debug-Feature, sondern State-Feature)

---

## 7. Datei-Übersicht (alle NEU oder ANPASSEN)

| Datei | Status | Inhalt |
|-------|--------|--------|
| `src/engine/core/diagnostics.js` | **NEU** | `okResult()`, `failResult()`, `diag()`, Typdefinitionen |
| `src/constants/log-levels.js` | **NEU** | `LOG_LEVEL`-Enum, `LOG_LEVEL_NAMES` |
| `src/constants/build-mode.js` | **NEU** | `__DEV__`, `__LOG_LEVEL__`, `__TRACE_ENABLED__`, `__INSPECTOR_ENABLED__` |
| `src/state/error-handler.js` | **NEU** | `withErrorHandling()`, `createErrorState()`, `clearErrorState()` |
| `src/debug/logging.js` | **NEU** | `logEntry()`, JSONL-Writer, Filter-Funktionen |
| `src/debug/inspector.js` | **NEU** | Dev-UI für State-Inspektion, Log-Viewer, Trace-Viewer |
| `src/debug/perf-tracer.js` | **NEU** | `trace()`, `getTraces()`, `clearTraces()`, Ringbuffer |
| `src/debug/debug-overlay.js` | **NEU** | Overlay-Toggle-System, `OVERLAY_TYPE`-Enum |
| `src/ui/overlays.js` | **ANPASSEN** | Vereinheitlichtes Overlay-System nutzen |
| `vite.config.js` | **ANPASSEN** | `define`-Flags, Tree-Shaking für `src/debug/` |

---

## 8. Abhängigkeiten und Einordnung in die Roadmap

### Wann wird was benötigt?

| Gate | Benötigt | Grund |
|-------|----------|-------|
| **G0 (Cross-Cutting)** | `build-mode.js`, `log-levels.js` | Build-Flags müssen von Anfang an im Scaffold sein |
| **G1 (Foundation)** | `diagnostics.js` | Engine-Funktionen brauchen sofort das Diagnostics-Pattern |
| **G2 (State + Phase)** | `error-handler.js`, `logging.js` | State + Phase-Protocol brauchen Error-Handling und Action-Log |
| **G3+** | Alle Engine-Validatoren nutzen `diagnostics.js` | Kontinuierliche Anwendung |
| **G13+ (Debug)** | `inspector.js`, `perf-tracer.js`, `debug-overlay.js` | Debug-Tools als Krönung, aber basieren auf früheren Patterns |

### Roadmap-Anpassung

**G0 (Cross-Cutting)** bekommt zusätzlich:
- `src/constants/build-mode.js`
- `src/constants/log-levels.js`

**G1 (Foundation)** bekommt zusätzlich:
- `src/engine/core/diagnostics.js`
- Alle Engine-Validierungsfunktionen MÜSSEN `DiagnosticsResult` zurückgeben (kein `boolean`)

**G2 (State + Phase-Protocol)** bekommt zusätzlich:
- `src/state/error-handler.js`
- `src/debug/logging.js` (Grundgerüst: Log-Level, JSONL-Writer)

**G13+ (Debug Tools)**:
- `src/debug/inspector.js`
- `src/debug/perf-tracer.js`
- `src/debug/debug-overlay.js`
- `src/ui/overlays.js` (finale Vereinheitlichung)

---

## 9. Regel-Referenzen

| Code-Bereich | Regel-Dokument |
|-------------|----------------|
| `diagnostics.js` | Dieses Dokument (§1) |
| `log-levels.js` | Dieses Dokument (§2) |
| `build-mode.js` | Dieses Dokument (§6) |
| `error-handler.js` | Dieses Dokument (§3) |
| `logging.js` | Dieses Dokument (§2) |
