# TASK CARD — G1-A: State-Schicht — START-SCREEN freischalten

@gate: G1
@subtask: G1-A
@version: 2
@generated: 2026-08-02
@profile: UI_PRODUCT
@trace-scope: ZERO GAME_VISION-§2-Gameplay-Zeilen — G1 = START-SCREEN UI only (SPEC_TRACE-Profilmatrix UI_PRODUCT)

---

## ⚠️ REVISION-HISTORY (v1 → v2)

**v1-Problem:** Workspace-Verifikation Check 5 (npm test) FAILED: 111/114.
3 Tests in `src/__tests__/main.test.ts` erwarten noch G0-Werte (`readOnly: true`,
`data-capability-state: 'placeholder'` fuer `start`), die G1-A in `game-state.ts`
geaendert hat. `main.test.ts` war NICHT in der v1-ALLOWLIST.

**v2-Loesung:** `main.test.ts` wird in den Subtask aufgenommen. 1 State-Source +
2 Test-Dateien = innerhalb der harten Grenze (Constraint #11). Die 3 betroffenen
Tests werden auf G1-Realitaet aktualisiert — KEINE funktionalen Aenderungen an
`game-state.ts` oder `game-state.test.ts` (beide sind bereits auf G1-Stand).

**Aenderungen v1→v2:**
- ALLOWLIST: `src/__tests__/main.test.ts` hinzugefuegt
- ERWARTETE DATEIEN: `main.test.ts` (148→~160 Z) als AENDERN aufgenommen
- ERWARTETE AENDERUNGEN: Abschnitt 4.4-G ergaenzt (3 Tests in main.test.ts)
- Keine Aenderungen an game-state.ts / game-state.test.ts (bereits G1-ready)

---

## 1. ZIEL

`createInitialState()` liefert `currentScreen: 'start'` mit `readOnly: false`.
Der `NAVIGATE_TO`-Reducer erlaubt `'start'` (playable), erhaelt `'foundation-capability-status'`
(Legacy-Kompatibilitaet), und gibt Identity fuer alle anderen Screens
(`'army-selection'`, `'setup'`, `'battle'`, `'victory'`).
`CAPABILITY_MANIFEST.capabilities['start']` wird von `'placeholder'` auf `'playable'` gesetzt.

**npm test MUSS 100% gruen sein (114/114) nach diesem Subtask.** Dafuer werden
3 G0-Assertions in `main.test.ts` auf G1-Realitaet aktualisiert.

---

## 2. 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|:---:|:---:|
| Features | 1 (Initial State + Reducer fuer start) | ≤2 | ✅ |
| Geschaetzte Output-Zeilen (netto neu/aendern) | ~15 Z (nur main.test.ts) | ≤200 | ✅ |
| Reviewer-Domaenen | 1 (rules-reviewer; code-reviewer ist universell) | ≤1 | ✅ |
| Logik-Dateien | 1 (`game-state.ts`) | 1 atomar | ✅ |

**Entscheidung: KEINE SPLITTUNG.** Task ist innerhalb der 24GB-VRAM-Regel.

---

## 3. SPEC-REFERENZEN

| Spec | § | Relevanz |
|------|---|----------|
| SPEC_BRIEF_G1.md | §G1-A | Vollstaendige Kurz-Spec fuer diesen Subtask |
| capability-states.md | §2 | `playable` = volle Interaktion, `readOnly: false` |
| ADR-005 | §§21–29 | `placeholder` → `playable`; kein Phasen-Bypass; Capability-Manifest als Quelle |
| DATA_BRIEF_G1.md | §4 Implikation #7 | `'start': 'playable'` im Manifest |
| DATA_BRIEF_G1.md | §5 Pitfall #3 | State-Breaking-Change: G0 `foundation-capability-status` → G1 `start` |
| 05-lessons/state-architecture.md | §constraint #1 | Action-Map, kein Switch-Monster |
| 05-lessons/dependency-management.md | §constraint #3 | Kein UI-Import in State |
| GATE_PLAN_G1.md | §G1-A, §G1-C | main.test.ts-Update ist G1-A-Brueckenfix; voller Rewrite in G1-C |

---

## 4. BASELINE

### 4.1 ERWARTETE DATEIEN (exakte Liste)

| Datei | Typ | IST-Zeilen | SOLL-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `src/state/game-state.ts` | AENDERN (bereits G1-ready) | 124 | 124 | 300 (State-Reducer) |
| `src/state/__tests__/game-state.test.ts` | AENDERN (bereits G1-ready) | 179 | 179 | 200 (Test) |
| `src/__tests__/main.test.ts` | AENDERN (v2-NEU) | 148 | ~160 | 200 (Test) |

> **game-state.ts und game-state.test.ts sind bereits auf G1-Stand (v1-Worker hat geliefert).
> NUR main.test.ts benoetigt Aenderungen. Keine funktionalen Aenderungen an game-state.ts.**

### 4.2 ERWARTETE EXPORTE / SCHLUESSEL

**Keine neuen Exporte.** Alle bestehenden Exporte MUESSEN erhalten bleiben:

| Export | Typ | Anmerkung |
|--------|-----|-----------|
| `CAPABILITY_MANIFEST` | `const CapabilityManifest` | Wert von `capabilities['start']` = `'playable'` (bereits gesetzt) |
| `createInitialState` | `function(): AppState` | `currentScreen: 'start'`, `readOnly: false` (bereits gesetzt) |
| `reduceAppState` | `function(state, action): AppState` | `NAVIGATE_TO('start')` erlaubt (bereits implementiert) |
| `selectCurrentScreen` | `function(state): ScreenId` | unveraendert |
| `selectCapabilityState` | `function(state, id): CapabilityState` | unveraendert |
| `selectIsReadOnly` | `function(state): boolean` | unveraendert (liest `state.ui.readOnly`) |
| `selectTransientMessage` | `function(state): string \| null` | unveraendert |

### 4.3 ERLAUBTE NEBENPRODUKTE

**Keine.** Es duerfen KEINE weiteren Dateien erstellt werden.

### 4.4 ERWARTETE AENDERUNGEN (konkret)

> **Abschnitte A–E sind bereits durch v1-Worker umgesetzt und werden HIER NICHT WIEDERHOLT.**
> `game-state.ts` (124 Z) und `game-state.test.ts` (179 Z) sind G1-ready.
> Nur die zusaetzliche main.test.ts-Korrektur (Abschnitt F) ist NEU in v2.

**A) `src/state/game-state.ts` — CAPABILITY_MANIFEST (Zeile 15):** ✅ BEREITS UMGESETZT
```
'start': 'playable',
```

**B) `src/state/game-state.ts` — createInitialState() (Zeilen 47-48):** ✅ BEREITS UMGESETZT
```
currentScreen: 'start',
readOnly: false,
```

**C) `src/state/game-state.ts` — NAVIGATE_TO Reducer (Zeilen 81-96):** ✅ BEREITS UMGESETZT
```
case 'NAVIGATE_TO':
  if (action.screen === 'start') {
    return { ...state, ui: { ...state.ui, currentScreen: 'start', readOnly: false } };
  }
  if (action.screen === 'foundation-capability-status') {
    return { ...state, ui: { ...state.ui, currentScreen: 'foundation-capability-status', readOnly: true } };
  }
  return state;  // G2-Handoff
```

**D) `src/state/__tests__/game-state.test.ts` — Angepasste Tests:** ✅ BEREITS UMGESETZT
- `createInitialState` setzt currentScreen: `'start'` (Zeile 16)
- `createInitialState` setzt readOnly: `false` (Zeile 20)
- Neue Tests: NAVIGATE_TO('start'), NAVIGATE_TO('army-selection')→Identity, NAVIGATE_TO('foundation-capability-status'), Manifest (13 keys), selectCapabilityState('start')

**E) `src/state/game-state.ts` — @source-Docstring createInitialState:** ✅ BEREITS UMGESETZT
- Zeile 33: Foundation-Referenz → G1-Start-Screen-Referenz

**F) `src/__tests__/main.test.ts` — 3 G0-Tests auf G1-Realitaet aktualisieren (v2-NEU):**

> **WICHTIG:** Dies ist ein BRUECKENFIX. `main.ts` rendert aktuell noch die G0-Foundation-Tabelle
> (wird erst in G1-C durch renderStartScreen ersetzt). Die Tests muessen die tatsaechliche
> DOM-Ausgabe von G0-main.ts MIT G1-State-Daten abbilden. G1-C wird diese Tests dann komplett
> ueberschreiben.

**F1 — Test "rendert Container mit data-testid, read-only und foundation-Screen" (Zeile 30–35):**

BEFORE:
```ts
it('rendert Container mit data-testid, read-only und foundation-Screen', () => {
  const container = document.querySelector('[data-testid="foundation-capability-status"]');
  expect(container).not.toBeNull();
  expect(container?.getAttribute('data-read-only')).toBe('true');
  expect(container?.getAttribute('data-screen')).toBe('foundation-capability-status');
});
```

AFTER:
```ts
it('rendert Container mit data-testid, read-only=false und data-screen=start (G1)', () => {
  const container = document.querySelector('[data-testid="foundation-capability-status"]');
  expect(container).not.toBeNull();
  expect(container?.getAttribute('data-read-only')).toBe('false');
  expect(container?.getAttribute('data-screen')).toBe('start');
});
```

**F2 — Test "alle Zeilen sind placeholder mit aria-disabled=true" (Zeile 44–50):**

BEFORE:
```ts
it('alle Zeilen sind placeholder mit aria-disabled=true', () => {
  const rows = document.querySelectorAll('[data-testid="capability-row"]');
  rows.forEach((row) => {
    expect(row.getAttribute('data-capability-state')).toBe('placeholder');
    expect(row.getAttribute('aria-disabled')).toBe('true');
  });
});
```

AFTER:
```ts
it('alle Zeilen ausser start sind placeholder mit aria-disabled=true', () => {
  const rows = document.querySelectorAll('[data-testid="capability-row"]');
  const nonStartRows = Array.from(rows).filter(
    (r) => r.getAttribute('data-capability-id') !== 'start'
  );
  expect(nonStartRows.length).toBeGreaterThanOrEqual(11);
  nonStartRows.forEach((row) => {
    expect(row.getAttribute('data-capability-state')).toBe('placeholder');
    expect(row.getAttribute('aria-disabled')).toBe('true');
  });
});

it('start-Zeile ist playable ohne aria-disabled', () => {
  const startRow = document.querySelector('[data-testid="capability-row"][data-capability-id="start"]');
  expect(startRow).not.toBeNull();
  expect(startRow!.getAttribute('data-capability-state')).toBe('playable');
  expect(startRow!.hasAttribute('aria-disabled')).toBe(false);
});
```

**F3 — Test "jede Capability-Row ist fokussierbar (role=button, tabindex=0) und bleibt aria-disabled" (Zeile 112–121):**

BEFORE:
```ts
it('jede Capability-Row ist fokussierbar (role=button, tabindex=0) und bleibt aria-disabled', () => {
  const rows = document.querySelectorAll('[data-testid="capability-row"]');
  expect(rows.length).toBeGreaterThanOrEqual(12);
  rows.forEach((row) => {
    expect(row.getAttribute('role')).toBe('button');
    expect(row.getAttribute('tabindex')).toBe('0');
    expect(row.getAttribute('data-capability-state')).toBe('placeholder');
    expect(row.getAttribute('aria-disabled')).toBe('true');
  });
});
```

AFTER:
```ts
it('jede Capability-Row ist fokussierbar (role=button, tabindex=0)', () => {
  const rows = document.querySelectorAll('[data-testid="capability-row"]');
  expect(rows.length).toBeGreaterThanOrEqual(12);
  rows.forEach((row) => {
    expect(row.getAttribute('role')).toBe('button');
    expect(row.getAttribute('tabindex')).toBe('0');
  });
  // Nicht-start rows sind placeholder + aria-disabled
  const nonStartRows = Array.from(rows).filter(
    (r) => r.getAttribute('data-capability-id') !== 'start'
  );
  expect(nonStartRows.length).toBeGreaterThanOrEqual(11);
  nonStartRows.forEach((row) => {
    expect(row.getAttribute('data-capability-state')).toBe('placeholder');
    expect(row.getAttribute('aria-disabled')).toBe('true');
  });
});
```

### 4.5 ALLOWLIST (exakte Pfade, die der Worker aendern darf)

```
src/state/game-state.ts
src/state/__tests__/game-state.test.ts
src/__tests__/main.test.ts
```

**NUR diese drei Dateien.** Keine weiteren Dateien erstellen, loeschen oder aendern.
`game-state.ts` und `game-state.test.ts` sind BEREITS auf G1-Stand — der Worker
darf sie NICHT funktional aendern, nur `main.test.ts` korrigieren.

---

## 5. VERBINDLICHE CONSTRAINTS

| # | Constraint | Pruefung |
|---|-----------|---------|
| C1 | **Kein UI-Import.** `game-state.ts` importiert NICHTS aus `src/ui/`. | code-reviewer |
| C2 | **Immutability.** Identity-Cases geben `state` (gleiche Referenz) zurueck; Mutationen via Spread (neues Objekt). | code-reviewer |
| C3 | **Selector-Reinheit.** Alle Selectors sind pure functions: `(state, ...) => value`. | code-reviewer |
| C4 | **Manifest unveraendert ausser `start`.** 12 andere Capabilities bleiben `'placeholder'`. | code-reviewer + rules-reviewer |
| C5 | **Kein Switch-Wachstum zu Monster-Reducer.** Ergaenzung im bestehenden `switch (action.type)`, keine neuen Control-Structures. | code-reviewer |
| C6 | **@rule Docstrings** auf `CAPABILITY_MANIFEST` (F01), `reduceAppState` (F05, F06, F07) bleiben erhalten und aktuell. | rules-reviewer |
| C7 | **`npm test` = 114/114 (100% gruen).** Kein einziger Fail. | code-reviewer |

---

## 6. CHECKS (vor „done")

| # | Check | Befehl / Methode |
|---|-------|-----------------|
| ☐ 1 | TypeScript 0 Fehler | `npm run typecheck` |
| ☐ 2 | Alle Tests gruen (114/114) | `npm test` (vitest) |
| ☐ 3 | `game-state.ts` ≤ 300 Zeilen | `wc -l` / Get-Content |
| ☐ 4 | `game-state.test.ts` ≤ 200 Zeilen | `wc -l` / Get-Content |
| ☐ 5 | `main.test.ts` ≤ 200 Zeilen | `wc -l` / Get-Content |
| ☐ 6 | Kein UI-Import in `game-state.ts` | grep `from '../ui'` / `from './ui'` → muss leer sein |
| ☐ 7 | Identity-Test: gleiche Referenz | `expect(nextState).toBe(initialState)` fuer G2-Handoff-Cases |
| ☐ 8 | Immutability: neue Referenz bei Mutation | `expect(nextState).not.toBe(initialState)` fuer `NAVIGATE_TO('start')` |
| ☐ 9 | git status NUR in ALLOWLIST (3 Dateien) | Keine Fremddateien modifiziert |

---

## 7. DATEI-GROESSEN-LIMITS

| Datei | Kategorie | Max | IST | Erwartet nach Fix | Status |
|-------|-----------|:---:|:---:|:---:|:---:|
| `src/state/game-state.ts` | State-Reducer | 300 | 124 | 124 | ✅ 41% |
| `src/state/__tests__/game-state.test.ts` | Test | 200 | 179 | 179 | ✅ 90% |
| `src/__tests__/main.test.ts` | Test | 200 | 148 | ~160 | ✅ 80% |

---

## 8. REVIEWER

| Reviewer | Aktiv? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ IMMER | tsc, Tests, Immutability, Constraints C1–C7 |
| **@rules-reviewer** | ✅ JA | `@rule factId`: F01 (`product.feature-gates.structure`), F05 (`operational.data-flow.core-sequence`), F06 (`operational.data-flow.immutable-state`), F07 (`operational.phase-contracts.contract-definition`) |
| **@game-designer** | ❌ NEIN | Keine UI-Aenderung |
| **@visual-artist** | ❌ NEIN | Keine DOM/CSS-Aenderung |

---

## 9. ABHAENGIGKEITEN

- **Vorgaenger:** Keine (erster Subtask in G1)
- **Nachfolger:** G1-B benoetigt `start` als playable im State (G1-A muss VOR G1-B completed sein)
- **Brueckenfix-Handoff:** `main.test.ts` wird in G1-C komplett ueberschrieben (START-SCREEN-Tests). Die hier vorgenommenen Aenderungen sind ein reiner Korrektur-Fix zum Gruenhalten der Pipeline.

---

## 10. SENIOR-VALIDIERUNG

```
☐ Features: 1 — ≤2 ✅
☐ Output: ~15 Z (nur main.test.ts-Aenderungen) — ≤200 ✅
☐ Reviewer-Domaene: 1 (rules-reviewer, code-reviewer universell) ✅
☐ SPEC_BRIEF-Referenz: SPEC_BRIEF_G1.md §G1-A ✅
☐ Test-Szenarien: 7+4 Tests definiert (game-state.test.ts + main.test.ts) ✅
☐ @profile: UI_PRODUCT (aus erlaubter Menge) ✅
☐ Trace-Scope: ZERO GAME_VISION-§2 (konsistent mit SPEC_TRACE-Profilmatrix UI_PRODUCT) ✅
☐ Kein FOUNDATION-Gate → FOUNDATION-Gameplay-Check N/A ✅
☐ Engine/State/UI atomar: 1 State-Datei = 1 Task Card ✅
☐ Baseline komplett: ERWARTETE DATEIEN / EXPORTE / NEBENPRODUKTE / AENDERUNGEN / ALLOWLIST ✅
☐ npm test = 100% nach Fix: 3 G0-Assertions → G1-Realitaet aktualisiert ✅
```

**KEINE SPLITTUNG — Task ist innerhalb aller Limits. v2 fuegt main.test.ts zur ALLOWLIST hinzu (1 source + 2 tests ≤ Limit).**
