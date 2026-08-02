# Testing-Strategie – Unit, Integration, Browser, Replay

> **Wie testen wir das Spiel? Definierter Aufbau von Engine-Tests über State bis UI.**
> **Das Replay-System ist Teil der Test-Strategie, nicht nur eine Spieler-Funktion.**

## Test-Pyramide

        ┌──────┐
        │  UI  │ ← Browser-Tests (was der Benutzer sieht)
        ├──────┤
        │ Int. │ ← Integrations-Tests (Phasen-Übergänge, kompletter Spielzug)
        ├──────┤
        │State │ ← State-Tests (Reducer, Selektoren)
        ├──────┤
        │Engine│ ← Engine-Tests (pure Funktionen, der GROSSTE Teil)
        └──────┘

## Engine-Tests (höchste Priorität)

**Jede Engine-Funktion bekommt einen eigenen Test.** Das sind die meisten und wichtigsten Tests.

```js
// src/engine/movement/advance.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { calculateAdvanceEndPose } from './advance.js';

describe('calculateAdvanceEndPose', () => {
  it('moves unit straight ahead by given distance', () => {
    const start = { xUd: 10, yUd: 20, rotationRadians: 0 };
    const result = calculateAdvanceEndPose(start, 2);
    assert.strictEqual(result.xUd, 12);
    assert.strictEqual(result.yUd, 20);
    assert.strictEqual(result.rotationRadians, 0);
  });

  it('handles rotated advance (facing 90°)', () => {
    const start = { xUd: 10, yUd: 20, rotationRadians: Math.PI / 2 };
    const result = calculateAdvanceEndPose(start, 2);
    assert.ok(Math.abs(result.xUd - 10) < 0.001);
    assert.ok(Math.abs(result.yUd - 22) < 0.001);
  });
});
```

**Was Engine-Tests testen:**
- Normale Fälle (Front-Angriff, einfache Bewegung)
- Edge-Cases (Rotation 0°, 90°, 180°, 270°)
- Grenzwerte (Entfernung 0, maximale Entfernung)
- Fehlerfälle (ungültige Eingaben, null, undefined)

**Was Engine-Tests NIE tun:**
- DOM-Manipulation
- State-Manipulation
- Browser-spezifische Dinge

## State-Tests

**Reducer müssen deterministisch sein.** Jeder Action-Typ bekommt mindestens einen Test.

```js
// src/state/movement-reducer.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { reduceMovement } from './movement-reducer.js';

describe('reduceMovement', () => {
  it('BEGIN_ADVANCE_PREVIEW erzeugt Preview im State', () => {
    const state = { preview: null };
    const action = { type: 'BEGIN_ADVANCE_PREVIEW', payload: { unitId: '5', direction: 0 } };
    const result = reduceMovement(state, action);
    assert.notStrictEqual(result.preview, null);
    assert.strictEqual(result.preview.unitId, '5');
  });
});
```

**State-Tests prüfen:**
- Jeder Action-Typ verändert den State korrekt
- Unbekannte Actions verändern NICHTS (kein Crash)
- Selektoren geben korrekte Werte zurück
- State bleibt serialisierbar (JSON.stringify/parse)

## Integrations-Tests

**Mehrere Phasen im Zusammenspiel testen.**

```js
// tests/integration/movement-to-shooting.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Movement → Shooting Übergang', () => {
  it('nach Movement aller Corps beginnt Shooting-Phase', () => {
    const game = createTestGame({ units: [...] });
    
    // Movement-Phase durchführen
    game.dispatch({ type: 'BEGIN_MOVEMENT_PHASE' });
    game.dispatch({ type: 'CONFIRM_MOVEMENT', unitId: '1' });
    game.dispatch({ type: 'END_CORPS_MOVEMENT', corpsId: 'A' });
    game.dispatch({ type: 'END_CORPS_MOVEMENT', corpsId: 'B' });
    game.dispatch({ type: 'END_CORPS_MOVEMENT', corpsId: 'C' });
    
    // Sollte jetzt in Shooting-Phase sein
    const state = game.getState();
    assert.strictEqual(state.currentPhase, 'shooting');
  });
});
```

**Integrations-Tests prüfen:**
- Phase-Übergänge (Movement → Shooting → Melee)
- Spieler-Wechsel (P1 → P2)
- Setup → Battle-Übergang
- Gesamter Spielzyklus (Setup → Bewegung → Schießen → Nahkampf → Ergebnis)

## Browser-Tests (mit Playwright)

**WICHTIG: Viele Probleme im alten Projekt wurden erst durch manuelles Bewegen der Einheiten im Browser sichtbar.**
Browser-Tests automatisieren genau das.

```js
// tests/browser/charge-drill.test.js
import { test, expect } from '@playwright/test';

test('Charge Drill: Einheit 5 kann Einheit 3 von vorne angreifen', async ({ page }) => {
  await page.goto('http://localhost:5173/?scenario=charge-drill');
  
  // Einheit 5 auswählen
  await page.click('[data-unit-id="5"]');
  
  // Charge-Button klicken
  await page.click('[data-action="charge"]');
  
  // Einheit 3 als Ziel auswählen
  await page.click('[data-unit-id="3"]');
  
  // Reaktions-Dialog sollte erscheinen
  await expect(page.locator('[data-testid="reaction-dialog"]')).toBeVisible();
  
  // No-Evade wählen
  await page.click('[data-action="no-evade"]');
  
  // Kontakt sollte erkannt sein
  await expect(page.locator('[data-testid="contact-result"]')).toContainText('Front');
});
```

**Was Browser-Tests prüfen:**
- Szenarien aus dem Szenario-Builder (Charge Drill, Melee Drill)
- UI-Interaktionen (Klicks, Drag-and-Drop, Tastatur)
- Dialog-Flows (Charge → Reaction → Evade → Conformation)
- Visuelle Anzeige (Einheiten an korrekter Position, Overlays sichtbar)

**Browser-Test-Setup:**
- Playwright als Test-Framework
- Tests nur für kritische Pfade (nicht jede kleine UI-Änderung)
- Szenarien werden über URL-Parameter geladen (`?scenario=charge-drill`)
- Jeder Test hat einen `data-testid`-Selektor (kein CSS-Klassen-Selektor)

## Replay-System

**Das Replay-System dient zwei Zwecken:**
1. **Spieler-Funktion**: "Undo" und Spiel-Verlauf anzeigen
2. **Debug-Funktion**: Ein gemeldeter Bug kann als Replay gespeichert und vom Entwickler exakt nachgestellt werden

### Replay-Modell

Jede Spieler-Aktion wird als **serialisierbarer Eintrag** in einem Action-Log gespeichert:

```js
// Jeder Eintrag im Action-Log
{
  "timestamp": "2026-06-03T14:22:31.123Z",
  "actionType": "CONFIRM_ADVANCE",
  "payload": {
    "unitId": "5",
    "fromPose": { "xUd": 10.0, "yUd": 20.0, "rotationRadians": 0 },
    "toPose": { "xUd": 12.0, "yUd": 20.0, "rotationRadians": 0 },
    "distanceUd": 2.0,
    "spentCp": 1
  },
  "randomSeed": 1234567,
  "stateHashBefore": "abc123",
  "stateHashAfter": "def456"
}
```

### Replay-Ablauf für Bug-Reports

1. **Spieler spielt** – Alle Aktionen werden geloggt
2. **Spieler findet Bug** – Er speichert das Replay (Button "Replay speichern")
3. **Replay wird exportiert** – Eine JSON-Datei wird heruntergeladen
4. **Entwickler lädt Replay** – Startet das Spiel mit `?replay=pfad/zur/datei.json` oder über den Szenario-Builder
5. **Entwickler spielt Replay ab** – Sieht exakt die gleichen Aktionen, kann vor- und zurückspulen
6. **Entwickler debuggt** – Setzt Breakpoints, inspiziert State, findet den Fehler

### Replay-Anforderungen an den Code

Damit Replays funktionieren, MUSS der Code:
- **Deterministisch sein**: Gleiche Aktion + gleicher State = gleiches Ergebnis
- **Alle Zufallszahlen über einen Seed**: Kein `Math.random()`, sondern eine Seeded-RNG-Funktion
- **Alle Aktionen loggen**: Jede State-Änderung erzeugt einen Log-Eintrag
- **State-Hashes berechnen**: `hashState(state)` erzeugt einen kurzen Hash, der Replay-Integrität prüft

### Seed-basierte Zufallszahlen

```js
// src/engine/core/random.js
// Alle Zufallszahlen im Spiel verwenden DIESEN Generator
let currentSeed = Date.now();

export function setSeed(seed) {
  currentSeed = seed;
}

export function getRandomDieRoll() {
  // Deterministic pseudo-random (Mulberry32)
  currentSeed |= 0;
  currentSeed = currentSeed + 0x6D2B79F5 | 0;
  let t = Math.imul(currentSeed ^ currentSeed >>> 15, 1 | currentSeed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) % 6 + 1;
}
```

### Action-Log

```js
// src/state/action-log.js
const actionLog = [];

export function logAction(actionType, payload, stateBefore, stateAfter) {
  actionLog.push({
    timestamp: new Date().toISOString(),
    actionType,
    payload,
    stateHashBefore: hashState(stateBefore),
    stateHashAfter: hashState(stateAfter),
  });
}

export function exportReplay() {
  return JSON.stringify(actionLog, null, 2);
}

export function loadReplay(jsonString) {
  return JSON.parse(jsonString);
}
```

## Szenario-Dateien für Tests

Alle Test-Szenarien werden als **serialisierbare JSON-Dateien** gespeichert:

```json
{
  "scenarioId": "charge-drill-front",
  "description": "Front-Charge mit Light Cavalry gegen Heavy Infantry",
  "battlefield": { "widthUd": 40, "heightUd": 30 },
  "units": [
    { "id": "5", "profileId": "light-cavalry", "xUd": 20, "yUd": 15, "rotationRadians": 0, "owner": "p1" },
    { "id": "3", "profileId": "heavy-infantry", "xUd": 20, "yUd": 10, "rotationRadians": 0, "owner": "p2" }
  ],
  "expectedOutcome": {
    "contactType": "front",
    "chargerId": "5",
    "targetId": "3"
  }
}
```

Diese JSON-Dateien werden sowohl für Unit-Tests als auch für Browser-Tests verwendet.

## Test-Befehle

```bash
# Alle Engine-Tests (schnell, kein Browser)
node --test src/engine/**/*.test.js

# Alle State-Tests
node --test src/state/**/*.test.js

# Alle Unit-Tests (Engine + State)
npm test

# Browser-Tests (Playwright)
npx playwright test

# Alle Tests inkl. Browser
npm run test:all
```

## Replay-Testing (neu)

Das Replay-System benötigt eigene Tests, um Integrität und Korrektheit zu gewährleisten:

### Test-Kategorien

| Kategorie | Test | Beschreibung |
|-----------|------|-------------|
| **Validator** | `replay-validator.test.js` | Gültiges JSON, erforderliche Felder, Version, Hash-Format |
| **Snapshot-Konsistenz** | `snapshot-stack.test.js` | `saveSnapshot(State, Aktion)` → Lade Snapshot → State identisch |
| **Reverse-Roundtrip** | `replay-controller.test.js` | Step(0→5) → reverseStep(3) → Step(3→5) → identischer State |
| **Sprung-Konsistenz** | `replay-controller.test.js` | `jumpToAction(7)` liefert gleichen State wie `step(0→1→...→7)` |
| **Seed-Determinismus** | `replay-controller.test.js` | Gleiche Aktionen + gleicher Seed = gleiche Würfelergebnisse |
| **Korruption** | `replay-validator.test.js` | Fehlerhafte Actions, fehlende Felder, inkonsistente Hashes |
| **Header-Schema** | `replay-header-schema.test.js` | Valid/Invalid Header gegen JSON-Schema |
| **Versionierung** | `replay-validator.test.js` | Kompatible/inkompatible Versionen, Migration |

### Roundtrip-Test (zentral)

```js
// tests/replay/roundtrip.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Replay-Roundtrip', () => {
  it('exportReplay() → loadReplay() → abspielen = identischer Endzustand', () => {
    const game = createTestGame({ units: [...] });
    
    // Spielzug durchführen
    game.dispatch({ type: 'BEGIN_MOVEMENT_PHASE' });
    game.dispatch({ type: 'CONFIRM_ADVANCE', unitId: '5', distanceUd: 2.0 });
    game.dispatch({ type: 'BEGIN_CHARGE', unitId: '5', targetId: '3' });
    game.dispatch({ type: 'RESOLVE_CHARGE' });
    
    const stateAfter = game.getState();
    const replayJson = game.exportReplay();
    
    // Neues Spiel mit Replay
    const newGame = createEmptyGame();
    newGame.loadReplay(replayJson);
    newGame.playReplay();  // dispatches alle Aktionen
    
    const replayedState = newGame.getState();
    assert.deepStrictEqual(replayedState, stateAfter);
  });

  it('Snapshots sind konsistent: save → load → vergleiche', () => {
    const stack = new SnapshotStack();
    const state = createTestState();
    stack.save(state, 0, 'INIT', 0);
    const loaded = stack.load(0);
    assert.deepStrictEqual(loaded.state, state);
  });
});
```

### Test-Governance

- **Jede neue Engine-Funktion MUSS einen Test haben.** Kein Code ohne Test.
- **State-Actions brauchen mindestens einen Test.**
- **Integration-Tests für jeden Phasen-Übergang.**
- **Browser-Tests für kritische Pfade** (Charge, Evade, Melee).
- **Tests werden mit der Aufgabenkarte geschrieben**, nicht nachträglich.
- **Test-Fehler = Task nicht fertig.** Kein "merged" ohne grüne Tests.

## CI/CD Checks (Build Pipeline)

### 1. TypeScript-Typecheck

```bash
npm run typecheck  # tsc --noEmit
```

**Schlägt fehl bei:** Typfehlern, `any` ohne explizite Annotation, fehlenden Imports.

### 2. Linting

```bash
npm run lint  # eslint src/ test/
```

**Regeln (angepasst aus V1-Erfahrung):**

```js
// eslint.config.js
export default [
  {
    rules: {
      // V1-Anti-Patterns verhindern
      'max-params': ['error', 4],            // Max 4 Parameter (keine 70-Parameter-Funktionen)
      'max-lines': ['warn', 200],            // Ziel: < 200 Zeilen
      'max-lines-per-function': ['warn', 80], // Ziel: < 80 Zeilen pro Funktion
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['**/ui/**'], message: 'Engine darf UI nicht importieren' },
        ],
      }],
      // Keine zirkulären Importe (wird zusätzlich über dependency-cruiser geprüft)
    },
  },
  // Spezifische Regeln pro Schicht
  {
    files: ['src/engine/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['**/ui/**', '**/state/**'], message: 'Engine: keine UI/State-Imports' },
        ],
      }],
    },
  },
  {
    files: ['src/state/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['**/ui/**'], message: 'State: keine UI-Imports' },
        ],
      }],
    },
  },
];
```

### 3. Dependency-Checker

```bash
npm run deps:check  # dependency-cruiser --config .dependency-cruiser.js src/
```

**Prüft:**
- Keine zirkulären Abhängigkeiten (`no-circular: error`)
- State/Engine importiert kein UI
- Max 8 Importer pro Datei (außer Core/Constants)

### 4. Dateigrößen-Check

```bash
npm run size:check  # node scripts/check-file-sizes.js
```

Check-Skript:

```js
// scripts/check-file-sizes.js
import { readFileSync } from 'node:fs';
import { glob } from 'node:fs/promises';

const MAX_LINES = 200;
const EXCLUDE = ['src/data/', 'src/constants/', '.test.ts'];

for await (const file of glob('src/**/*.ts')) {
  if (EXCLUDE.some((e) => file.includes(e))) continue;
  const lines = readFileSync(file, 'utf-8').split('\n').length;
  if (lines > MAX_LINES) {
    console.error(`❌ ${file}: ${lines} Zeilen (max ${MAX_LINES})`);
    process.exitCode = 1;
  }
}
```

### 5. Alle Checks

```bash
npm run check  # typecheck + lint + deps:check + size:check
```

Sollte als Pre-Commit-Hook und in CI laufen.