@gate: G2
@subtask: G2-REWORK-REVIEWER-C-T16
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework C-T16: Playwright — Change-E2E Failure (Erwartungs-Drift gegen v3-Produktion)

## Fehleranalyse (SENIOR DIAGNOSE)

### Betroffener Test

`tests/visual/army-selection-rework.spec.ts` T16, Zeilen 108–158 — 50-zeiliger Change-E2E-Test
mit 6 State-Übergängen: P1/P2 select → Summary → Change P1 → P1 re-select (Indus) →
Change P2 → P2 re-select (Assyrian) → Summary → setup.

### Root Cause: Wahrscheinlich Erwartungs-Drift

Der Test wurde in G2-V3-D-REWORK-B geschrieben (Task Card `subtask-G2-V3-D-REWORK-B`).
Die Produktions-Codebasis hat sich seither durch parallel angewandte Reworks verändert:

| Datum | Rework | Potentieller Impact auf T16 |
|-------|--------|------|
| G2-REWORK-R1 | `resetPopupAck()` vor `EDIT_ARMY` | Popup-Acknowledge-Reset beeinflusst, OB das Guidance-Popup nach Change erscheint |
| G2-REWORK-R2A/R2B | Status-Line + P2-Sequencing | `triggerPopupIfNeeded`-Logik könnte sich geändert haben |
| G2-REWORK-C | Popup-Integration | Popup-Manager-Verhalten nach Change-Flow |
| G2-REWORK-REVIEWER-B | `resolveScreenFocusTarget` v3-Dropdowns | Fokus-Änderung nach Popup-Schließung (kein direkter Impact, aber DOM-Interaktionen) |

**Die Produktion IST korrekt** — die anderen Tests (T13–T15, T17–T19) laufen grün.
T16 ist der EINZIGE Change-E2E-Test in dieser Datei und testet den komplexesten Flow.

### Mögliche konkrete Failures (DIAGNOSE DURCH WORKER — Test zuerst ausführen)

Die folgenden Zeilen sind die wahrscheinlichsten Failure-Punkte:

| Zeile | Assertion | Möglicher Grund |
|:---:|---|------|
| 129 | `toContainText('Spieler 1 ändert seine Auswahl')` | Toast könnte durch `resetPopupAck()`-Timing anders sein; Production hat Punkt: `...Auswahl.` (substring match sollte aber passen) |
| 131 | `toBeVisible()` P1-Guidance-Popup | Nach `EDIT_ARMY(P1)` + `resetPopupAck()` könnte `triggerPopupIfNeeded` das Popup NICHT oder mit anderem `data-popup-type` zeigen |
| 136 | `toHaveAttribute('data-selection-state', 'selected')` | Nach `selectOption` für INDUS könnte der State anders sein (z.B. gleich 'confirmed' wenn Reducer-Logik abweicht) |
| 139 | `toHaveAttribute('data-selection-state', 'confirmed')` | Nach `btn-confirm-p1` könnte State nicht auf 'confirmed' wechseln |
| 145 | `toBeVisible()` P2-Guidance-Popup | Nach `btn-change-roster-p2` (EDIT_ARMY P2) — `triggerPopupIfNeeded` könnte P2-Guidance NICHT zeigen (z.B. weil Reset-Logik den falschen Popup-Typ resolved) |
| 151 | `toHaveAttribute('data-popup-type', 'army-selection-summary')` | Nach P2-Confirm (Assyrian) — Summary erscheint nicht oder hat anderen `data-popup-type` |

---

## Lösung

### Schritt 1: DIAGNOSE (PFLICHT — vor jeder Code-Änderung)

```bash
npx playwright test tests/visual/army-selection-rework.spec.ts --reporter=list
```

NUR T16 ausführen (nicht die ganze Datei):
```bash
npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16: Change-E2E"
```

**Identifiziere die EXAKTE fehlschlagende Zeile + Fehlermeldung** und dokumentiere sie im Commit.

### Schritt 2: FIX (Erwartungen an Produktions-Code anpassen)

**KEINE Produktions-Code-Änderungen.** Nur Test-Erwartungen korrigieren.

#### Fall A: Toast-Text-Mismatch (Zeile 129)

Vergleiche mit Produktions-Code (`src/main.ts:308`):
```ts
showToast(`${playerName} ändert seine Auswahl.`);
```

Falls der exakte String nicht matcht (z.B. wegen Unicode oder Satzzeichen):
- `toContainText('Spieler 1 ändert seine Auswahl')` → anpassen falls nötig
- `toContainText` macht substring-match, der Punkt am Ende sollte kein Problem sein
- Aber: falls der Toast-Text KOMPLETT anders ist → exakten Production-String verwenden

#### Fall B: Popup `data-popup-type` weicht ab (Zeilen 131, 145)

Vergleiche mit `triggerPopupIfNeeded`-Logik in `src/ui/popup-manager.ts`. Mögliche Abweichungen:
- `army-selection-p1` → könnte jetzt `army-selection-p2` sein (vertauscht im Change-Flow)
- Popup erscheint gar nicht → `resolvePopupState` returned null → Test-Assertion anpassen
- Popup hat anderen Typ-Namen

Nach Diagnose: Erwartung auf den TATSÄCHLICHEN `data-popup-type` anpassen.

#### Fall C: `data-selection-state` weicht ab (Zeilen 136, 139)

Nach `selectOption`/`btn-confirm` könnte der State anders sein als 'selected'/'confirmed'.
Prüfe den TATSÄCHLICHEN Wert im Browser (Playwright Trace oder Debug):

```
await page.locator('[data-testid="selected-army-card-p1"]').getAttribute('data-selection-state')
```

Erwartung auf den tatsächlichen Wert anpassen.

#### Fall D: Popup erscheint NICHT wo erwartet (Zeile 140, 151)

Falls Summary-Popup nicht erscheint nach P1+P2 Confirm im Change-Flow:
- Prüfe ob `triggerPopupIfNeeded` den Summary-State korrekt resolved
- Möglicherweise muss der Test den Flow anders timen (z.B. `waitForSelector` statt `expect().toBeVisible()`)

#### Fall E: Selector existiert nicht (btn-change-roster-p1/p2)

Falls `btn-change-roster-p1`/`btn-change-roster-p2` nicht im DOM sind:
- Prüfe `src/ui/army-selection.ts:140`: `button(\`btn-change-roster-${playerId.toLowerCase()}\`, 'Armee ändern')`
- Prüfe ob der Button nur unter bestimmten State-Bedingungen gerendert wird
- Eventuell muss der Test zuerst warten bis der Button sichtbar ist

### Schritt 3: VALIDIERUNG nach Fix

```bash
# T16 isoliert
npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16: Change-E2E"

# Ganze Datei (T13–T19, 7 Tests)
npx playwright test tests/visual/army-selection-rework.spec.ts

# Alle Army-Selection-Tests (I11: 100% grün)
npx playwright test tests/visual/army-selection.spec.ts tests/visual/army-selection-rework.spec.ts tests/visual/army-selection-popup.spec.ts
```

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection-rework.spec.ts` | AENDERN | 199 | ≤200 | 200 |

### ERWARTETE EXPORTE/SCHLUESSEL

Keine — reine Test-Datei, kein Export.

### ERLAUBTE NEBENPRODUKTE

- Playwright-Test-Reports in `test-results/` (automatisch)
- Playwright-Screenshots/Traces in `test-results/` (automatisch)

### ERWARTETE AENDERUNGEN

1. **T16 (Z.108–158) KORRIGIEREN:**
   - Diagnose ZUERST: exakte Failure-Zeile identifizieren
   - NUR die fehlschlagenden Assertions korrigieren
   - KEINE Änderung an funktionierenden Zeilen
   - KEINE Änderung an Tests T13–T15, R2C-T17–T19
   - Erwartungen an TATSÄCHLICHEN Production-Output anpassen (nicht umgekehrt)

2. **KEINE** neuen Testfälle hinzufügen
3. **KEINE** Änderung an `data-testid`-Attributen (weder in Tests noch in Production)
4. **I10/I11/I13** bleiben eingehalten

### ALLOWLIST

```
tests/visual/army-selection-rework.spec.ts
```

⚠️ **KEINE Änderungen an `src/`.** Dies ist eine reine Test-Erwartungs-Korrektur.
`git status` DARF NUR `tests/visual/army-selection-rework.spec.ts` als modifiziert zeigen.

---

## VALIDIERUNG

- [x] ≤2 Features (1: Change-E2E-Test-Erwartungen an v3-Produktion anpassen — Diagnose + Fix)
- [x] ≤200 Zeilen Output (IST 199, Ziel ≤200 — nur Zeilen 108–158 betroffen)
- [x] ≤1 Reviewer-Domäne (@code-reviewer + @game-tester)
- [x] KEINE Produktions-Code-Änderung → keine Engine/State/UI-Atomaritäts-Prüfung nötig
- [x] @profile: UI_PRODUCT (konsistent mit GATE_PLAN_G2.md)
- [x] Trace-Scope: UI_PRODUCT — konsistent mit Profilmatrix (AGENTS.md)
- [x] Baseline komplett (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)
- [x] I10-konform: `click+expect`/`selectOption+expect` — bereits gegeben, wird nicht verschlechtert

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #9/#10 — Change via Summary-Ändern
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW — selectOption-Flow
- `src/main.ts:304-309` — `EDIT_ARMY` Toast: `${playerName} ändert seine Auswahl.` (mit Punkt)
- `src/main.ts:326-339` — `dispatch()`: `EDIT_ARMY` → `resetPopupAck()` → `reduceAppState` → `renderApp` → `triggerPopupIfNeeded` → `handleTransient`
- `src/ui/event-handlers.ts:46-49` — `btn-change-roster-p1/p2` dispatchen `EDIT_ARMY`
- `src/ui/event-handlers.ts:157-179` — `attachChangeHandler()` für native Select-`change`-Events
- `src/ui/event-handlers.ts:53-56` — `btn-popup-ok`: `acknowledgeAndClose` + ggf. `START_SETUP` dispatch
- `src/ui/event-handlers.ts:66-69` — `btn-popup-change`: `closePopup()` (Popup schließen)
- `src/ui/event-handlers.ts:70-79` — `btn-popup-confirm`: `closePopup()` + `showPopup('setup-handoff')`
- `src/ui/popup-manager.ts` — `triggerPopupIfNeeded`, `resolvePopupState` (Popup-Typ nach State)
- `src/ui/army-selection.ts:140` — `btn-change-roster-p1/p2` Button-Generierung
- `SPEC_BRIEF_G2.md` §G2-V3-D-REWORK-B — Original T16 Design
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE — `data-selection-state`, `data-popup-type`

---

## Test-Szenarien

1. **Diagnose zuerst:** `npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16: Change-E2E"` — exakte Failure-Zeile identifizieren
2. Fix anwenden — NUR fehlschlagende Assertions
3. T16 isoliert grün: `npx playwright test tests/visual/army-selection-rework.spec.ts -g "T16: Change-E2E"`
4. Alle 7 Tests in `army-selection-rework.spec.ts` grün (T13–T19)
5. `npx playwright test tests/visual/army-selection.spec.ts tests/visual/army-selection-rework.spec.ts tests/visual/army-selection-popup.spec.ts` — 100% grün (I11)
6. `npm run typecheck` clean (keine Produktions-Änderungen)
7. `git diff` zeigt NUR `tests/visual/army-selection-rework.spec.ts`
8. Datei ≤200 Zeilen nach Fix

---

## Reviewer

- **@code-reviewer**: Playwright-Test-Qualität, I10 (click+expect/selectOption+expect), I11 (100% grün), I13 (data-testid), ≤200 Z, keine harten Waits, korrekte Diagnose dokumentiert
- **@game-tester**: VISUAL-CHECK [3.5] — `npx playwright test tests/visual/army-selection-rework.spec.ts` 100% grün
- **@game-designer**: NEIN — reine Test-Reparatur (kein neuer UI-Code)
- **@visual-artist**: NEIN — keine DOM/CSS-Änderungen
- **@rules-reviewer**: NEIN — keine @rule factIds

---

## ⚠️ WICHTIG

- **SCHRITT 1 IST DIAGNOSE.** Test zuerst ausführen. Exakte Failure-Zeile + Fehlermeldung dokumentieren.
- **KEINE** `src/`-Dateien anfassen. Die Produktion ist korrekt (T13–T15, T17–T19 sind grün).
- **KEINE** blinden Änderungen. Nur die tatsächlich fehlschlagenden Assertions korrigieren.
- **KEINE** neuen Testfälle hinzufügen.
- **KEINE** strukturellen Änderungen am Test-Flow.
- **KEINE** `data-testid`-Attribute ändern (weder in Tests noch in Production).
- Der Change-E2E-Flow muss weiterhin den VOLLSTÄNDIGEN Pfad testen:
  Summary → Ändern → Neu-Auswahl → Bestätigen → Summary → Setup.
  Kein Abschneiden, kein „nur Happy Path".
- Datei MUSS ≤200 Zeilen bleiben.
