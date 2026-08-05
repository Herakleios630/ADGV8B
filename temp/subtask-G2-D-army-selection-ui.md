# TASK CARD — G2-D: Army-Selection UI

@gate: G2
@subtask: G2-D
@version: 1
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 ausschließlich Schritt 1 „BEIDE Spieler wählen eine Armee". Keine Initiative, Terrain, Region, Camps, Battle Plans, Ambush, Deployment, Dismounting, Battle oder separater Army Builder.

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | Status |
|-----------|------|-------|:------:|
| Kontext-Tokens (geschätzt) | ~12K | ~32K | ✅ |
| Output-Zeilen (Summe) | ~295 Z (~195 + ~100) | ~200 Z je Datei | ✅ |
| Features | 2 (Roster-Cards + Auswahl-Flow) | ≤2 | ✅ |
| Source-Dateien (Logik) | 1 (army-selection.ts) | 1 | ✅ |
| Reviewer-Domänen | 3 (@code-reviewer, @game-designer, @visual-artist) | — | ✅ |

---

## QUELLEN (verbindlich — @worker liest NUR diese + SPEC_BRIEF_G2.md §G2-D)

| # | Quelle | Relevanz |
|---|--------|----------|
| 1 | `SPEC_BRIEF_G2.md` §G2-D (autoritative Kurz-Spec) | Komplette DOM-Vertrag, Design, Keyboard, Option-Trace |
| 2 | `GATE_PLAN_G2.md` §G2-D (Subtask-Definition, Tests) | Subtask-Umfang, Test-Szenarien |
| 3 | `INTERACTION_BRIEF_G2.md` gesamte Datei | UI-FLOW, HEADLESS-INTENTS, DOM-ATTRIBUTE, TRANSIENT-EVENTS |
| 4 | `specs/02-architektur/ui-layout.md` §Programm-Flow (Z. 244–259) | Armee wählen P1 → P2 → Setup |
| 5 | `specs/04-product/visual-direction.md` §1 (Dark panels, Parchment), §8 (Font) | Design-Tokens, Farben, Schrift |
| 6 | `specs/04-product/visual-semantics.md` §1–§2 (Token-Farben) | selection=gold, illegal=red, inactive=gray |
| 7 | `specs/04-product/accessibility.md` §1 (WCAG AA, Keyboard, kein Color-Only) | Keyboard Enter/Space, aria-disabled, Kontrast |
| 8 | `DATA_RULES_G2.md` §§7–10 (Replacement/Option-Trace) | rosterOptions[]-Rendering (appliedCount, dateCondition, pointsDelta) |
| 9 | `DATA_TRACE_G2.md` §3.1–3.7 (effectiveDate, rosterOptions[]) | Werte für Anzeige (effectiveDate.year, rosterOptions[]-Struktur) |
| 10 | `GAME_VISION.md` §4 (Army-Selection) | Liste verfügbarer Armeen, Einheiten-Übersicht, P1→P2→Start |
| 11 | `GOLDEN_ACTIONS_G2.md` (G2-A1 ANZEIGE, G2-A2 VOLL, G2-A3 VOLL, G2-A4 VOLL, G2-A6 VOLL) | MVP-Aktionen, die G2-D UI-seitig realisiert |

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Typ | Aktion | IST-Zeilen* | SOLL-Zeilen | Δ |
|-------|-----|--------|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | UI (Limit 200 Z) | NEU | 0 | ~195 | +195 |
| `src/ui/__tests__/army-selection.test.ts` | Test (Limit 200 Z) | NEU | 0 | ~100 | +100 |

> *Keine Vorgänger-Datei. G2-D ist der erste UI-Subtask für diesen Screen.

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/army-selection.ts` — EINZIGER Export:**
- `renderArmySelection(container: HTMLElement, state: AppState): void` — Rendert den Army-Selection-Screen-DOM in den Container (Replace-Children-Pattern wie `renderStartScreen`). KEINE dispatch-Logik im UI (dispatch erfolgt via Event-Delegation in `main.ts`, G2-E). KEINE Regel-Logik. KEIN State-Import außer Type.

**KEINE weiteren Exporte.** Insbesondere nicht:
- Keine dispatch-Funktion (main.ts G2-E übernimmt Event-Delegation)
- Keine State-Mutation
- Keine Engine-Imports

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/ui/__tests__/army-selection.test.ts` (NEU) | Co-located Unit-Tests für DOM-Generation (I13 data-testid-Checks, State-abhängiges Rendering) |

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A, unverändert)
- `src/engine/army/roster-loader.ts` (G2-B, unverändert)
- `src/state/game-state.ts` (G2-C-A + G2-C-B abgeschlossen, unverändert)
- `src/ui/start-screen.ts` (G1-B, unverändert)
- `src/main.ts` (G2-E)
- `tests/visual/army-selection.spec.ts` (G2-E Playwright)
- `package.json`, `tsconfig.json`, `vitest.config.ts`
- `data/`, `schemas/`, `contracts/`, `specs/`

### ERWARTETE AENDERUNGEN

**`src/ui/army-selection.ts` (NEU, ~195 Z):**

#### A. Design-Tokens (identisch mit `start-screen.ts` G1-B — wiederverwenden)

```ts
const PANEL_BG = '#1a1a2e';
const TEXT_COLOR = '#e0d5c0';
const BORDER_COLOR = '#c4b599';
const PARCHMENT_COLOR = '#d4c5a9';
const BUTTON_BG = '#2a2a4e';
const FONT_FAMILY = 'Georgia, "Times New Roman", serif';
const GOLD_HIGHLIGHT = '#d4a017';
const RED_INVALID = '#c0392b';
const GRAY_INACTIVE = '#7f8c8d';
```

#### B. Signatur & Import

```ts
import type { AppState, PrebuiltRoster, PrebuiltCorps, PrebuiltUnit, RosterOption, EffectiveDate } from '../domain/types';

export function renderArmySelection(container: HTMLElement, state: AppState): void {
```

#### C. Screen-Container (Top-Level)

- `container.replaceChildren()` (Replace-Children-Pattern)
- Äußerstes Element: `<div data-testid="screen-army-selection" data-screen="army-selection">`
- Hintergrund: `PANEL_BG`, Text: `TEXT_COLOR`, Font: `FONT_FAMILY`
- Max-Width: `720px`, Margin: `40px auto`, Padding: `24px`, Border: `1px solid ${BORDER_COLOR}`, Border-Radius: `6px`

#### D. Header (Titel + P1/P2-Indikator)

- `<h1>`: "ART DE LA GUERRE — Armee-Auswahl" (TEXT_COLOR, 1.6rem, centered)
- **P1-Indikator:** `<div data-testid="player-indicator-p1" data-player="P1">` — Inhalt: "Spieler 1" + Status („Wähle deine Armee" | „Bestätigt" | „Bereit")
  - `data-active-player`: `"true"` wenn `selectActivePlayer(state) === 'P1'`
  - Gold-Highlight (`GOLD_HIGHLIGHT` border) wenn aktiv
  - `aria-disabled`: `"false"` wenn aktiv
- **P2-Indikator:** `<div data-testid="player-indicator-p2" data-player="P2">` — analog P2
- Anordnung: nebeneinander (flex row), P1 links, P2 rechts

#### E. Roster-Cards (6 Stück — aus `state.availableRosters`)

Jede Card ist ein `<div>` mit:

**Card-Container:**
- `data-testid="roster-card-{roster.rosterId}"`
- `data-roster-id` = exakte `rosterId`
- `data-points` = `"200"`
- `data-effective-year` = `effectiveDate?.year` (String, z.B. `"-745"`) oder `"N/A"` wenn undefined
- `data-roster-options` = `roster.rosterOptions?.length ?? 0` (String)
- `data-selection-state`:
  - `"selected"` wenn `state.ui.selectedRosterP1 === rosterId || state.ui.selectedRosterP2 === rosterId`
  - `"confirmed"` wenn `(state.ui.selectedRosterP1 === rosterId && state.ui.confirmedP1) || (state.ui.selectedRosterP2 === rosterId && state.ui.confirmedP2)`
  - `"available"` sonst
- Style:
  - `background: BUTTON_BG`, `border: 1px solid ${BORDER_COLOR}`, `border-radius: 4px`
  - `padding: 12px`, `margin: 8px`
  - `cursor: pointer` bei `"available"`/`"selected"`, `cursor: default` bei `"confirmed"`
  - **Gold-Highlight:** `border: 2px solid ${GOLD_HIGHLIGHT}` bei `data-selection-state="selected"`
  - **Confirmed grau:** `opacity: 0.6`, `border-color: ${GRAY_INACTIVE}` bei `data-selection-state="confirmed"`
  - `tabindex="0"` (Keyboard-Parität)
  - `role="button"` (Accessibility)

**Card-Inhalt (Kurz-Ansicht):**
- `<strong>`: `roster.armyName` (TEXT_COLOR, 1.1rem)
- `<div>`: `roster.dateRange` + ` | ` + `roster.region` (BORDER_COLOR, 0.85rem)
- `<div>`: `Command Value: ${roster.commandValue}` (TEXT_COLOR, 0.9rem)
- `<div>`: `200 Punkte · ${roster.corps.length} Corps` (BORDER_COLOR, 0.85rem)
- Corps-Übersicht: `roster.corps.map(c => c.name).join(' · ')` (z.B. "Left · Centre · Right")
- `<span data-unit-count>`: Gesamtanzahl Units über alle Corps summiert

**Details-Button:**
- `<button data-testid="btn-roster-details-{roster.rosterId}" data-roster-id="{roster.rosterId}">`
- Text: "Details ▼" (collapsed) / "Details ▲" (expanded)
- KEIN eigener State — Toggle rein UI-only (DOM-Klasse `expanded` toggeln, kein State-Change)

#### F. Details-Panel (innerhalb der Card, Standard: hidden)

Bei `btn-roster-details-{rosterId}` Klick → CSS-Klasse `expanded` toggeln (zeigt/versteckt den Details-Container):

**Commander-Info:**
- `<div data-commander-info>`: Pro Corps: Corps-Name, Commander-Qualität (`ordinary`/`competent`/`brilliant`), `isCic`-Marker (★), Kosten (0/3/6)
- Beispiel: "Centre: Brilliant (★ CiC) — 6 Pkt"

**Budget-Trace:**
- `<div data-budget-trace>`: `roster.pointBreakdown.units + roster.pointBreakdown.commanders + roster.pointBreakdown.camp = ${roster.pointBreakdown.total}` (z.B. `197 + 3 + 0 = 200`)
- Farbe: `TEXT_COLOR`, Monospace-Schrift für Zahlen

**effectiveDate:**
- `<div data-effective-date>`: Nur wenn `roster.effectiveDate` vorhanden
- Anzeige: `Effektiv ab: ${Math.abs(effectiveDate.year)} BC` (negative Integer → pos. BC-Darstellung)
- `month`/`day` → ignorieren (nur Jahr relevant)

**rosterOptions[]-Trace:**
- `<div data-roster-options-trace>`: Für JEDES `RosterOption` im `roster.rosterOptions[]`:
  - `<div data-roster-option>`: `data-option-mode`, `data-option-source`, `data-option-target`, `data-option-applied`, `data-option-max`, `data-option-delta`
  - **appliedCount = 0:** Text `"geprüft, nicht gewählt"` (NICHT "0×")
  - **appliedCount > 0:** Text `"${appliedCount}×: ${source} → ${target} (${sign}${Math.abs(pointsDelta)} Pkt)"`
  - **dateCondition:** z.B. `after -900 BC` → `"ab 900 BC"` (User-Semantik: after = vor, ab = inklusiv — VEREINFACHT: Text 1:1 aus JSON)
  - **allowedMax:** `null` → nicht anzeigen; Zahl → `"max ${allowedMax}"`
  - **exactSource:** wenn vorhanden → `" (exakt: ${exactSource})"`

**Unit-Tabelle (pro Corps):**
- `<table data-units-table>`:
  - Pro Corps: `<thead>` mit Corps-Name + Commander
  - `<tbody>` mit Unit-Rows:
    - `<tr data-corps-id="{corps.corpsId}" data-unit-profile="{unit.profileType}" data-unit-count="{unit.count}">`
    - Spalten: `entryName` | `profileType` | `category` | `quality` | `points` | `count` | `Total` (points × count)

**Select-Button:**
- `<button data-testid="btn-select-roster-{roster.rosterId}" data-roster-id="{roster.rosterId}">`
- Text: `"Diese Armee wählen"`
- Sichtbar nur wenn `data-selection-state !== "confirmed"` ODER Spieler ist aktiver Spieler
- Style: `BUTTON_BG`, `cursor: pointer`
- `tabindex="0"`, `role="button"`

#### G. Action-Bereich (unter den Cards)

**Confirm/Change P1:**
- `<button data-testid="btn-confirm-p1" data-player="P1">` — Sichtbar wenn `P1 ausgewählt UND !confirmedP1`
- `<button data-testid="btn-change-p1" data-player="P1">` — Sichtbar wenn `P1 ausgewählt` (auch wenn confirmed; Change hebt Confirm auf)
- Style: `BUTTON_BG`, Gold-Border wenn aktiv

**Confirm/Change P2:**
- `<button data-testid="btn-confirm-p2" data-player="P2">` — analog P2
- `<button data-testid="btn-change-p2" data-player="P2">` — analog P2

**Start-Setup-Button:**
- `<button data-testid="btn-start-setup">`
- `disabled` Attribut wenn `!selectCanStartSetup(state)`
- `data-validation-status` = `"valid"` | `"invalid"` (via `selectArmyValidation(state).status`)
- Style: `disabled` → `opacity: 0.5`, `cursor: not-allowed`; enabled → `BUTTON_BG`, Gold-Border
- `aria-disabled` synchron mit `disabled`

**Validation-Feedback:**
- `<div data-testid="army-validation-feedback">`
- Inhalt: `selectArmyValidation(state).diagnostics` als Liste (`<ul><li>`)
- Sichtbar NUR wenn `selectArmyValidation(state).status === 'invalid'`
- Farbe: `RED_INVALID` Text + ⚠ Icon (WCAG AA: kein Information-Only-Color)

**Back-Button:**
- `<button data-testid="btn-back-army-selection">`
- Text: `"← Zurück zum Start"`
- Style: `BUTTON_BG`, `BORDER_COLOR` border

#### H. Keyboard-Parität (Accessibility)

- Alle Buttons: `tabindex="0"`, `role="button"`
- Roster-Cards: `tabindex="0"`, `role="button"` (fokussierbar)
- Tab-Reihenfolge (Dokument-Reihenfolge):
  1. P1-Indikator
  2. Roster-Card 1 → Roster-Card 2 → ... → Roster-Card 6
  3. Confirm/Change P1
  4. Confirm/Change P2
  5. Start-Setup
  6. Back
- `aria-disabled` auf disabled-Elementen (SEMANTISCH, blockiert keine Events — Verhalten wie G0-Legacy)
- Kein Information-Only-Color: Red-Text immer mit ⚠ Icon; Gold-Highlight immer mit Text-Indikator

### ALLOWLIST (exakt — NUR diese Pfade darf der Worker ändern)

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
```

**KEINE weiteren Dateien.** Insbesondere NICHT:
- `src/domain/types.ts` (G2-A — unverändert)
- `src/engine/army/roster-loader.ts` (G2-B — unverändert)
- `src/state/game-state.ts` (G2-C-A + G2-C-B — unverändert)
- `src/ui/start-screen.ts` (G1-B — unverändert)
- `src/main.ts` (G2-E — unverändert)
- `tests/visual/` (G2-E — unverändert)
- `src/state/__tests__/` (G2-C — unverändert)
- `data/`, `schemas/`, `contracts/`, `specs/` (Spec-Artefakte)
- `package.json`, `tsconfig.json`, `vitest.config.ts`

---

## RELEVANTE CHECKS

| Check | Wer? | Kriterium |
|-------|------|-----------|
| `npm run typecheck` | @code-reviewer | 0 Fehler (I2) |
| `npm test` — army-selection.test.ts + alle bestehenden Tests weiterhin grün | @code-reviewer | 100% grün (I3) |
| Dateigrößen | @code-reviewer | army-selection.ts ≤200 Z, army-selection.test.ts ≤200 Z |
| I13 (data-testid) | @code-reviewer | ALLE interaktiven/statischen Elemente haben `data-testid` (Cards, Buttons, Indikatoren, Feedback) |
| I6 (Keine toten Code-Pfade) | @code-reviewer | Alle Zweige (selection, confirmed, available, invalid, valid) erreichbar |
| I12-Verdrahtung | @code-reviewer | UI liest State via Parameter: `selectAvailableRosters`, `selectActivePlayer`, `selectArmyValidation`, `selectCanStartSetup` (I12 für UI_PRODUCT ✅) |
| Kein Import von `main.ts` oder `game-state.ts` (außer Types) | @code-reviewer | `import type { ... }` NUR für Types, KEIN `import { dispatch }` |
| Immutability | @code-reviewer | `state`-Parameter wird nur gelesen, nie mutiert; DOM wird via `createElement` aufgebaut |
| Design: Dark panels + Parchment-Theme | @visual-artist | `#1a1a2e`, `#e0d5c0`, `#2a2a4e`, `#c4b599`, `#d4c5a9` korrekt verwendet |
| Design: Token-Farben (visual-semantics.md) | @visual-artist | selection=gold `#d4a017`, illegal=red `#c0392b`, inactive=gray `#7f8c8d` |
| Design: WCAG AA (accessibility.md) | @visual-artist | Kein Information-Only-Color (Red+Icon, Gold+Text), ausreichend Kontrast |
| Design: DOM-Struktur vs INTERACTION_BRIEF | @game-designer | data-testid, data-screen, data-roster-id, data-points, data-effective-year, data-roster-options, data-corps-id, data-unit-profile, data-unit-count, data-selection-state, data-validation-status, data-player — alle exakt wie spezifiziert |
| Design: Screen-Flow (ui-layout.md) | @game-designer | P1→P2→Start Setup Flow korrekt abgebildet |
| Keyboard-Parität | @visual-artist | Enter/Space auf Cards und Buttons; Tab-Reihenfolge dokumentiert |
| Bestehende Tests weiterhin grün | @code-reviewer | Keine Regression in G0/G1/G2-A/G2-B/G2-C-Tests |

---

## REVIEWER-LISTE

| Reviewer | Erforderlich? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, tests, 200-Z-Limit, I13 data-testid, I12-Verdrahtung, Immutability, keine Regression |
| @rules-reviewer | ❌ | Keine `@rule factId`-Referenzen im Code; UI zeigt Daten aus PrebuiltRoster an, validiert nicht selbst |
| **@game-designer** | ✅ | Gegen `specs/02-architektur/ui-layout.md` §Programm-Flow + `INTERACTION_BRIEF_G2.md` (UI-FLOW, DOM-ATTRIBUTE, Screen-Flow P1→P2→Start) |
| **@visual-artist** | ✅ | DOM/CSS: Cards, Buttons, Spieler-Indikator, Parchment-Theme, Token-Farben (selection=gold, illegal=red, inactive=gray), WCAG AA, Keyboard-Parität |

---

## TEST-SZENARIEN (10 — in army-selection.test.ts, jsdom, ≤200 Z)

> **Framework:** vitest + jsdom. Tests prüfen NUR DOM-Generation (kein dispatch-Verhalten — das kommt in G2-E Playwright).
> **Mock-Daten:** Mindestens 2 `PrebuiltRoster`-Objekte mit allen Pflichtfeldern (rosterId, armyName, points: 200, corps: [...] mit 3 Corps + Commander + Units, pointBreakdown, effectiveDate, rosterOptions). Mock via Type-Casting (nur Felder, die renderArmySelection tatsächlich liest).

1. **6 Roster-Cards gerendert:**
   - Mock-State mit 6 availableRosters → 6 Cards mit `data-testid^="roster-card-"` im DOM
   - Jede Card hat korrekte `data-roster-id`, `data-points="200"`, `data-effective-year`

2. **Roster-Card-Inhalt (Kurz-Ansicht):**
   - First Card zeigt `armyName`, `dateRange`, `region`, `commandValue`, `200 Punkte · 3 Corps`
   - Corps-Namen-Übersicht (z.B. "Left · Centre · Right")
   - Unit-Count-Span mit korrekter Summe

3. **Details-Panel — Commander + Budget:**
   - `btn-roster-details-{id}` klicken (via DOM `.click()`) → Details-Panel sichtbar
   - Commander-Info zeigt Qualität, `isCic`-Marker, Kosten
   - Budget-Trace zeigt `197 + 3 + 0 = 200` (Textinhalt)

4. **Details-Panel — Unit-Tabelle:**
   - `<table data-units-table>` mit `<tr data-corps-id>` und `<tr data-unit-profile>`, `<td data-unit-count>`
   - Einheit pro Zeile: entryName, profileType, category, quality, points, count, Total

5. **Details-Panel — rosterOptions[]:**
   - `appliedCount: 0` → Text enthält "geprüft, nicht gewählt" (NICHT "0×")
   - `appliedCount: 4` → Text enthält "4×:" + source → target + Punkte-Delta
   - `dateCondition: "after -900 BC"` → Text enthält Datum
   - `data-roster-options` auf Card = korrekte Anzahl

6. **P1-Auswahl — Selection-State:**
   - State mit `ui.selectedRosterP1 = rosterId1` → Card hat `data-selection-state="selected"`
   - Gold-Highlight-CSS auf selektierter Card
   - P1-Indikator `data-active-player="true"`

7. **P1-Auswahl — Confirm/Change:**
   - P1 selected → `btn-confirm-p1` und `btn-change-p1` sichtbar
   - P1 confirmed → `data-selection-state="confirmed"`, Card grau/opacity, `btn-change-p1` weiter sichtbar
   - P2-Indikator wird `data-active-player="true"` nach P1-Confirm

8. **Start-Setup-Button:**
   - `selectCanStartSetup(state) === false` → Button hat `disabled` Attribut + `data-validation-status="invalid"`
   - `selectCanStartSetup(state) === true` → Button OHNE `disabled` + `data-validation-status="valid"`

9. **Validation-Feedback:**
   - `selectArmyValidation(state).status === 'invalid'` → `army-validation-feedback` enthält `<li>`-Diagnostik + ⚠ Icon
   - `selectArmyValidation(state).status === 'valid'` → `army-validation-feedback` versteckt oder leer

10. **Back-Button:**
    - `btn-back-army-selection` mit Text "← Zurück zum Start" vorhanden

---

## ABHÄNGIGKEITEN

- **Benötigt:** G2-A (Types: PrebuiltRoster, AppState, ArmyValidationStatus, Action-Union) + G2-B (Reducer LOAD_ROSTERS → `state.availableRosters`, Selector `selectAvailableRosters`) + G2-C-A (SELECT_ARMY + CONFIRM_ARMY Reducer, `selectActivePlayer`) + G2-C-B (START_SETUP Reducer, `selectArmyValidation`, `selectCanStartSetup`, `validateArmies`)
- **Sequentiell NACH:** G2-A, G2-B, G2-C-A, G2-C-B (alle abgeschlossen)
- **Benötigt von:** G2-E (main.ts Screen-Routing, Click-/Key-Handler, dispatch-Verdrahtung, Playwright-Tests)

---

## DEFINITION OF DONE

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (inkl. aller 10 neuen Tests + alle bestehenden Tests aus G0/G1/G2-A/G2-B/G2-C)
- [ ] `src/ui/army-selection.ts` ≤ 200 Z (SOLL: ~195 Z)
- [ ] `src/ui/__tests__/army-selection.test.ts` ≤ 200 Z (SOLL: ~100 Z)
- [ ] `renderArmySelection(container, state)` exportiert und aufrufbar
- [ ] Screen-Container: `data-testid="screen-army-selection"`, `data-screen="army-selection"`
- [ ] 6 Roster-Cards mit `data-testid="roster-card-{rosterId}"`, `data-roster-id`, `data-points`, `data-effective-year`, `data-roster-options`, `data-selection-state`
- [ ] Pro Card: Kurz-Ansicht (Name, Region, Zeitraum, CommandValue, Corps) + Details-Button
- [ ] Details-Panel: Commander-Info, Budget-Trace (`N + N + N = 200`), Unit-Tabelle mit `data-corps-id`/`data-unit-profile`/`data-unit-count`, rosterOptions[]-Trace
- [ ] Select-Button `data-testid="btn-select-roster-{rosterId}"` pro Card
- [ ] P1-/P2-Indikatoren: `data-testid="player-indicator-p1"`/`"player-indicator-p2"`, `data-player`, `data-active-player`
- [ ] Confirm/Change-Buttons: `data-testid="btn-confirm-p1"`/`"btn-confirm-p2"`, `data-testid="btn-change-p1"`/`"btn-change-p2"`
- [ ] Start-Setup-Button `data-testid="btn-start-setup"` mit `disabled` + `data-validation-status`
- [ ] Validation-Feedback `data-testid="army-validation-feedback"` mit Diagnostik + ⚠ bei invalid
- [ ] Back-Button `data-testid="btn-back-army-selection"`
- [ ] Design-Tokens: `#1a1a2e`, `#e0d5c0`, `#2a2a4e`, `#c4b599`, `#d4c5a9`, `#d4a017` (gold), `#c0392b` (red), `#7f8c8d` (gray)
- [ ] Gold-Highlight auf selektierter Card, Grau/Opacity auf confirmed Card
- [ ] WCAG AA: Red-Text + ⚠ Icon (kein Information-Only-Color)
- [ ] Keyboard: `tabindex="0"`, `role="button"` auf Cards und Buttons; `aria-disabled` auf disabled-Elementen
- [ ] `appliedCount: 0` → "geprüft, nicht gewählt" (NICHT "0×")
- [ ] Kein Import von `main.ts` oder `game-state.ts` (außer Types)
- [ ] Keine neuen Dateien außerhalb ALLOWLIST
- [ ] Keine Änderung an `src/domain/types.ts`, `src/state/`, `src/engine/`, `src/main.ts`
