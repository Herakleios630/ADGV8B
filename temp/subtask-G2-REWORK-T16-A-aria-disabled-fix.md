@gate: G2
@subtask: G2-REWORK-T16-A
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md
@depends: none

# Rework T16-A: aria-disabled-Semantik-Fix + Unit-Test (Production)

## Fehleranalyse (SENIOR DIAGNOSE — bestätigt)

### Symptom

Nachdem BEIDE Spieler ihre Armeen bestätigt haben (Summary-Popup sichtbar), ist der
`btn-change-roster-p2`-Button nicht klickbar/fokussierbar, OBWOHL:
- Der Button selbst `disabled=false` hat (`army-selection.ts:141`: `changeBtn.disabled = !confirmed`)
- Der Button `display: block` hat (`army-selection.ts:142`)
- Das Summary-Popup erlaubt explizit beiden Spielern das Ändern

### Root Cause: `aria-disabled` auf Spaltenebene (army-selection.ts:118)

```ts
// Z.117–118:
const active = selectActivePlayer(state) === playerId;
const col = el('div', { data: { ..., 'aria-disabled': String(!active) }, ...});
```

`selectActivePlayer()` (`army-selection-state.ts:17–21`) liefert bei beiden Confirmed `'P1'`.
→ P2 = nicht aktiv → `aria-disabled="true"` auf P2-Spalte.
→ Playwright wertet den Change-Button als „not enabled" (Container-Disabled vererbt).

Zusätzlich betroffen: **P1-Spalte nach P1-Confirm** (P1 confirmed, P2 noch nicht):
`selectActivePlayer` → `'P2'` → P1 nicht aktiv → `aria-disabled="true"` auf P1-Spalte (hat Change-Button!)

### Betroffene States

| State | P1 conf | P2 conf | `aria-disabled` P1 | `aria-disabled` P2 | Problem? |
|-------|:---:|:---:|:---:|:---:|:---:|
| Initial (P1 dran, P2 gesperrt) | ❌ | ❌ | `false` ✓ | `true` ✓ | Keins |
| P1 confirmed, P2 dran | ✅ | ❌ | `true` ✗ | `false` ✓ | **P1 fälschlich disabled** |
| Beide confirmed (Summary) | ✅ | ✅ | `false` ✓ | `true` ✗ | **P2 fälschlich disabled** |
| P2 confirmed, P1 ändert | ❌ | ✅ | `false` ✓ | `true` ✗ | **P2 fälschlich disabled** |

---

## Lösung

### Fix: `src/ui/army-selection.ts` — `playerColumn()` (3 Zeilen)

**Regel:** Eine Spalte ist NUR dann `aria-disabled`, wenn sie KEINERLEI Interaktion erlaubt.
Das ist GENAU EIN Fall: P2 vor P1-Confirm (keine Dropdowns, kein Change-Button).

`p2BlockedByP1` ist bereits auf Z.122 definiert. Verschieben VOR `col`-Erstellung und
`aria-disabled` daran binden.

**AKTUELL (Z.117–118):**
```ts
const active = selectActivePlayer(state) === playerId;
const col = el('div', { data: { 'data-player': playerId, 'data-active-player': String(active), 'aria-disabled': String(!active) }, style: { ... } });
```

**FIX:**
```ts
const p2BlockedByP1 = playerId === 'P2' && !state.ui.confirmedP1;
const active = selectActivePlayer(state) === playerId;
// aria-disabled NUR wenn Spalte wirklich keine Interaktion erlaubt:
// P2 vor P1-Confirm → keine Dropdowns, kein Change-Button.
// Bestätigte Spieler haben Change-Button → NICHT aria-disabled.
const col = el('div', { data: { 'data-player': playerId, 'data-active-player': String(active), 'aria-disabled': String(p2BlockedByP1) }, style: { ... } });
```

**UND** die alte `p2BlockedByP1`-Deklaration auf Z.122 ENTFERNEN (ist jetzt früher).

**KEINE Änderungen an:**
- Period-Dropdown-Disabled (Z.123: `confirmed || p2BlockedByP1`)
- Roster-Dropdown-Disabled (Z.52, Z.128)
- Confirm/Change-Button-Sichtbarkeit/Disabled (Z.139–142)
- `data-active-player`-Attribut (bleibt unverändert)
- `selectActivePlayer()` (keine State-Änderung)
- `event-handlers.ts`, `main.ts`, `game-state.ts`, `types.ts`

### Neuer Unit-Test: `src/ui/__tests__/army-selection-aria.test.ts`

**Grund:** `army-selection.test.ts` ist 200/200 Zeilen (Limit). Neuer Test in eigener Datei.

4 Testfälle:

| # | Test | Erwartung |
|---|------|----------|
| 1 | P1 nicht confirmed → P2 gesperrt | P2-Spalte: `aria-disabled="true"`, P1: `"false"` |
| 2 | P1 confirmed, P2 nicht | P1-Spalte: `aria-disabled="false"` (Change-Button), P2: `"false"` (aktiv) |
| 3 | Beide confirmed (Summary) | Beide Spalten: `aria-disabled="false"`, beide Change-Buttons `disabled=false` |
| 4 | Change-Button P2 bei beiden confirmed | `btn-change-roster-p2`: `disabled=false`, `display≠none` |

Verwendet dieselben Mock-Roster + `uiState()`-Factory wie `army-selection.test.ts`.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | ÄNDERN | 173 | ~174 | 200 |
| `src/ui/__tests__/army-selection-aria.test.ts` | NEU | 0 | ≤100 | 200 |

### ERWARTETE EXPORTE/SCHLÜSSEL

| Datei | Export/Schlüssel |
|-------|-----------------|
| `src/ui/army-selection.ts` | `renderArmySelection` (unverändert), `optionRow` (Re-Export, unverändert) |
| `src/ui/__tests__/army-selection-aria.test.ts` | Keine (Test-Datei, keine Exports) |

### ERLAUBTE NEBENPRODUKTE

- `node_modules/.vitest/` (Vitest-Cache, automatisch)

### ERWARTETE ÄNDERUNGEN

1. **`src/ui/army-selection.ts` — `playerColumn()`:**
   - `p2BlockedByP1`-Deklaration VOR `col`-Erstellung verschieben (war Z.122 → jetzt vor `col`)
   - `aria-disabled` von `String(!active)` → `String(p2BlockedByP1)`
   - Alte `p2BlockedByP1`-Deklaration auf Z.122 entfernen
   - Kommentar-Zeile zur Dokumentation der Semantik

2. **`src/ui/__tests__/army-selection-aria.test.ts` — NEU:**
   - 4 Testfälle für `aria-disabled` auf Spaltenebene
   - Verwendet Mock-Roster + `uiState()`-Factory analog zu `army-selection.test.ts`

### ALLOWLIST

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection-aria.test.ts
```

⚠️ **KEINE Änderungen an:** `src/state/`, `src/main.ts`, `src/ui/event-handlers.ts`,
`src/ui/popup-manager.ts`, `src/domain/types.ts`, `src/ui/army-detail-card.ts`,
`src/ui/__tests__/army-selection.test.ts`, `tests/visual/`

---

## VALIDIERUNG

- [x] **≤2 Features** (1 Feature: aria-disabled-Semantik-Fix + begleitender Unit-Test)
- [x] **≤200 Zeilen Output** (~3 Z army-selection.ts + ≤100 Z neuer Test)
- [x] **≤1 Reviewer-Domäne** → 2 Domänen: @code-reviewer + @game-designer (REWORK-AUTO-SPLIT: ≤2, ok)
- [x] **@profile: UI_PRODUCT** (konsistent mit GATE_PLAN_G2.md)
- [x] **Trace-Scope: UI_PRODUCT** — konsistent mit zentraler SPEC_TRACE-Profilmatrix (AGENTS.md)
- [x] **Baseline komplett** (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)
- [x] **Engine/State/UI atomar:** 1 UI-Logik-Datei + 1 Test-Datei

---

## SPEC_BRIEF-Referenz

- `src/ui/army-selection.ts:111–144` — `playerColumn()` (gesamte Funktion, Z.117–118 Fix-Stelle)
- `src/state/army-selection-state.ts:17–21` — `selectActivePlayer` (bei beiden confirmed → 'P1')
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #9/#10 — Change via Summary-Ändern (beide Spieler)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §DOM-ATTRIBUTE — `data-player`, `data-active-player`
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.220 — `data-selection-state`
- `src/ui/__tests__/army-selection.test.ts` — Mock-Roster + `uiState()`-Factory (Referenz für neuen Test)
- `temp/subtask-G2-REWORK-REVIEWER-C-T16-change-e2e-failure-fix.md` — VORHERIGE (falsche) Diagnose (nur Test-Erwartungs-Drift)

---

## Test-Szenarien

1. `npm test -- src/ui/__tests__/army-selection-aria.test.ts` — 4/4 grün
2. `npm test -- src/ui/__tests__/army-selection.test.ts` — 100% grün (T1–T11, F6 — unverändert)
3. `npm run typecheck` — 0 Fehler
4. `npm test` — alle Tests 100% grün (keine Regression)
5. `git diff` zeigt NUR `src/ui/army-selection.ts` + `src/ui/__tests__/army-selection-aria.test.ts`
6. Dateigrößen: `army-selection.ts` ≤200, `army-selection-aria.test.ts` ≤200

---

## Reviewer

- **@code-reviewer**: tsc clean, Unit-Tests 100%, ≤200 Z, keine toten Code-Pfade, `aria-disabled`-Logik korrekt, keine Regression in bestehenden Tests
- **@game-designer**: UI-Änderung (`aria-disabled`-Semantik) — prüft ob beide Spalten nach Fix korrekt zugänglich sind (P1-Change-Button nach P1-Confirm erreichbar, P2-Change-Button nach beiden Confirmed erreichbar)
- **@game-tester**: NEIN — kein Playwright-Touch in dieser Card (→ T16-B)
- **@visual-artist**: NEIN — keine DOM/CSS-Layout-Änderung (nur `aria-disabled`-Attribut)
- **@rules-reviewer**: NEIN — keine @rule factIds

---

## ⚠️ WICHTIG

- **DAS IST EIN PRODUKTIONS-FIX.** Die vorherige Diagnose (REWORK-REVIEWER-C-T16) behandelte
  nur das Symptom (Test-Erwartung anpassen), nicht die Ursache.
- **`selectActivePlayer()` wird NICHT geändert.** Der Selector ist korrekt — er steuert
  `data-active-player` (Gold-Border). Nur `aria-disabled` wird entkoppelt.
- **`p2BlockedByP1` ist bereits definiert** (Z.122) — nur verschieben, kein neues Konzept.
- **`data-active-player` bleibt unverändert** (steuert weiterhin Gold-Border-Highlighting).
- **Dropdowns + Confirm BLEIBEN disabled nach Confirm.** Der Fix ändert NUR `aria-disabled`
  auf dem Container-`<div>`. `disabled` auf `<select>` und `<button>` ist unberührt.
- **Nach T16-A MUSS T16-B folgen** (Playwright-Test-Update), damit der E2E-Test den
  P2-Change-Pfad wieder vollständig prüft.
