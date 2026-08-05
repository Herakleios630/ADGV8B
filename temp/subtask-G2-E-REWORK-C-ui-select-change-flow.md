# G2-E-REWORK-C: UI — Same-Roster-Select sichtbar + Confirmed-Marker + Change-Flow-Rendering

@gate: G2
@subtask: G2-E-REWORK-C
@version: 3
@generated: 2026-08-03
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-03
@corrected: v1 Rechenfehler (+2 Z). v2 Dead-Code-Entfernung (ownedByActive). v3: army-selection.test.ts Test 7 Z.153 codiert alten Bug — Assertion muss von toBe('none') auf not.toBe('none') für Same-Roster-Semantik.

@rework-cause: @game-designer-Blocker — Drei UI-Probleme im Army-Selection-Screen:
  1. **Same-Roster-Select unsichtbar:** Wenn P1 Roster X bestätigt hat und P2 aktiv ist, versteckt `rosterCard()` Z.82 (`sel === 'confirmed' && !ownedByActive ? 'none'`) den Select-Button für Roster X. P2 kann denselben Roster nicht wählen — Spiegelmatch geblockt.
  2. **Confirmed-Marker-Rendering:** `data-selection-state="confirmed"` wird korrekt gesetzt (Z.52–53), aber die Bedingung für die Select-Button-Sichtbarkeit ist falsch.
  3. **Change-Flow-Rendering:** Change-Button ist vorhanden (Z.158–160), aber Card B's `EDIT_ARMY` muss im Flow sichtbar werden: nach Change → Auswahl gelöscht → alle Select-Buttons wieder aktiv.

> **@source:** GATE_PLAN_G2.md §G2-D; SPEC_BRIEF_G2.md §G2-D; INTERACTION_BRIEF_G2.md §ROSTER-LISTE/§P1-/P2-FLOW UI-FLOW #6

---

## 24GB-VRAM-CHECK (KORRIGIERT v2)

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Same-Roster-Select-Fix + Change-Flow-Rendering) | ≤2 | ✅ |
| `src/ui/army-selection.ts` IST | 199 Z | 200 | ✅ |
| `src/ui/army-selection.ts` Änderung | **−1 Z** (→ 198 Z) | 200 | ✅ **UNTER Limit** |
| `src/ui/__tests__/army-selection.test.ts` IST | 199 Z | 200 | ✅ |
| `src/ui/__tests__/army-selection.test.ts` Änderung | **0 Z** (1 Assertion: `toBe('none')`→`not.toBe('none')`, Z.153) | 200 | ✅ |
| `src/ui/__tests__/army-selection-rework.test.ts` | **NEU ~45 Z** | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Source-Datei | =1 | ✅ |

---

## ZIEL

**NUR `src/ui/army-selection.ts` ändern — zwei minimal-edits, netto −1 Zeile.**

### Fix 1: Same-Roster-Select-Button-Sichtbarkeit (Z.82 ERSETZEN)

**Problem:** `rosterCard()` Z.82:
```ts
selectBtn.style.display = sel === 'confirmed' && !ownedByActive ? 'none' : 'block';
```
Wenn P1 Roster X bestätigt hat und P2 aktiv ist: `sel === 'confirmed'` UND `!ownedByActive` (P2 ist nicht Owner) → Button versteckt. P2 kann denselben Roster nicht wählen.

**Fix (Z.82 ersetzen):**
```ts
selectBtn.style.display = (active === 'P1' ? confirmedP1 : confirmedP2) ? 'none' : 'block';
```

**Logik:** Select-Button NUR verstecken wenn der AKTIVE Spieler bereits bestätigt hat. Wenn aktiver Spieler noch nicht bestätigt hat → alle Select-Buttons sichtbar (Spiegelmatch erlaubt).

`confirmedP1`, `confirmedP2`, `active` sind bereits im Scope (Z.51: `const { ..., confirmedP1, confirmedP2 } = state.ui;`, Z.54: `const active = selectActivePlayer(state);`). Keine neuen Variablen-Deklarationen nötig.

### Fix 2: Dead-Code-Entfernung — `ownedByActive` (Z.55 LÖSCHEN)

`ownedByActive` wird NUR auf Z.82 verwendet. Nach Fix 1 hat Z.82 keine Referenz mehr auf `ownedByActive`. Die Zeile 55 ist toter Code:

```ts
const ownedByActive = (active === 'P1' && selectedRosterP1 === roster.rosterId) || (active === 'P2' && selectedRosterP2 === roster.rosterId);
```

→ **Z.55 ERSATZLOS LÖSCHEN.** Keine sonstigen Referenzen in der Datei (Grep bestätigt: `ownedByActive` kommt nur Z.55 + Z.82 vor).

**Netto-Änderung `army-selection.ts`: −1 Zeile (Z.55 entfällt, Z.82 wird ersetzt aber bleibt 1 Zeile). 199 → 198.**

### Fix 3: Change-Flow-Rendering — KEINE Code-Änderung nötig

`actionArea()` Z.157–160:
```ts
if (state.ui.selectedRosterP1 !== null && !state.ui.confirmedP1) area.appendChild(playerAction('btn-confirm-p1', ...));
if (state.ui.selectedRosterP1 !== null) area.appendChild(playerAction('btn-change-p1', ...));
```

Diese Logik ist KORREKT:
- Confirm-Button: sichtbar wenn selected AND not confirmed
- Change-Button: sichtbar wenn selected (auch confirmed — damit Change klickbar)

Nach `EDIT_ARMY` (Card B) wird `selectedRosterP1=null` → beide Buttons verschwinden, P1 kann via Select-Buttons (Fix 1) neu wählen. **Keine Code-Änderung.**

### Fix 4: Start-Setup confirmed-abhängig — KEINE Code-Änderung nötig

Z.161–162:
```ts
const canStart = selectCanStartSetup(state);
```

`selectCanStartSetup` wird in Card B erweitert (prüft `confirmedP1 && confirmedP2`). UI verwendet bereits diesen Selector. **Keine Code-Änderung.**

---

**Fazit: Genau 2 Edits in `army-selection.ts` — Z.55 löschen, Z.82 ersetzen. Netto −1 Z. Alles andere ergibt sich aus Card B's State-Änderungen.**

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen | Limit |
|-------|--------|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN | 199 → **198** (−1) | 200 ✅ |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN (1 Assertion) | 199 → 199 (Z.153: `toBe('none')`→`not.toBe('none')`) | 200 ✅ |
| `src/ui/__tests__/army-selection-rework.test.ts` | **NEU** (Split wegen 199-Z-Limit) | ~45 | 200 ✅ |

### ERWARTETE EXPORTE/SCHLUESSEL (UNVERÄNDERT)

| Export | Status |
|--------|--------|
| `renderArmySelection(container, state)` | ✅ UNVERÄNDERT (Signatur + Rückgabe) |

### ERLAUBTE NEBENPRODUKTE

| Datei | Begründung |
|-------|------------|
| `src/ui/__tests__/army-selection-rework.test.ts` (NEU) | Co-located Unit-Tests für Same-Roster-Select + confirmed-Pflicht (Constraint #11: Test-Split bei >200 Z). Bestehende Testdatei ist auf 199/200 — keine Erweiterung möglich. |

### ERWARTETE AENDERUNGEN

---

#### Änderung 1: `src/ui/army-selection.ts` Z.55 LÖSCHEN

```ts
// VORHER (Z.55):
  const ownedByActive = (active === 'P1' && selectedRosterP1 === roster.rosterId) || (active === 'P2' && selectedRosterP2 === roster.rosterId);

// NACHHER:
// [Zeile entfernt — Dead Code nach Fix 2, keine Referenz mehr]
```

---

#### Änderung 2: `src/ui/army-selection.ts` Z.82 ERSETZEN (wird nach Löschung zu Z.81)

```ts
// VORHER:
  selectBtn.style.display = sel === 'confirmed' && !ownedByActive ? 'none' : 'block';

// NACHHER:
  selectBtn.style.display = (active === 'P1' ? confirmedP1 : confirmedP2) ? 'none' : 'block';
```

---

#### Änderung 3: `src/ui/__tests__/army-selection.test.ts` Test 7 Z.153 — Bug-codierte Assertion korrigieren

**IST-Zustand (Z.153):**
```ts
    expect((container.querySelector(`[data-testid="btn-select-roster-${ROSTER_1}"]`) as HTMLElement).style.display).toBe('none');
```

**Problem:** Test 7 setzt `confirmedP1: true` + `selectedRosterP1: ROSTER_1`. `selectActivePlayer` → `'P2'`. Die alte Bug-Logik (`sel === 'confirmed' && !ownedByActive`) versteckt den Button → `toBe('none')` war KORREKT für die ALTE Semantik. Die neue Semantik (`(active === 'P1' ? confirmedP1 : confirmedP2)`) fragt: "Hat P2 bestätigt?" → `false` → Button sichtbar. Die Assertion codiert den alten Bug und muss korrigiert werden.

**SOLL:**
```ts
    expect((container.querySelector(`[data-testid="btn-select-roster-${ROSTER_1}"]`) as HTMLElement).style.display).not.toBe('none');
```

**Begründung:** P2 ist aktiver Spieler und hat noch nicht bestätigt → Select-Button für ROSTER_1 MUSS sichtbar sein (Spiegelmatch). `not.toBe('none')` prüft exakt die neue Same-Roster-Semantik.

**KEINE weiteren Assertion-Änderungen** in Test 7. Alle anderen Assertions (opacity, border, background, marker, change/confirm-Buttons, player-indicator) bleiben unverändert — sie prüfen confirmed-Rendering, nicht Select-Button-Sichtbarkeit.

---

#### Neue Testdatei: `src/ui/__tests__/army-selection-rework.test.ts` (~45 Z)

```ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../state/game-state';
import type { AppState, ArmyValidationStatus, PrebuiltCorps, PrebuiltRoster, PrebuiltUnit, RosterOption } from '../../domain/types';
import { renderArmySelection } from '../army-selection';

// === Mock-Infrastruktur (identisch mit army-selection.test.ts — minimal dupliziert) ===
const INVALID: ArmyValidationStatus = { status: 'invalid', diagnostics: ['P2 hat keine gültige Armee gewählt'] };
const VALID: ArmyValidationStatus = { status: 'valid', diagnostics: [] };

function unit(profileType: string, category: PrebuiltUnit['category'], points: number, count: number): PrebuiltUnit {
  return { entryName: `${profileType} unit`, profileType, category, quality: 'ordinary', points, count };
}
function corps(corpsId: 'left' | 'centre' | 'right', name: string, isCic: boolean, cost: number, units: readonly PrebuiltUnit[]): PrebuiltCorps {
  return { corpsId, name, commander: { quality: isCic ? 'competent' : 'ordinary', isCic, cost }, units };
}
function roster(id: string, armyName: string): PrebuiltRoster {
  return {
    rosterId: `roster.${id}.200`, armyListId: id, armyName, dateRange: '1000 - 500 BC', region: 'Test Region',
    commandValue: 3, points: 200, format: 'standard-200',
    corps: [corps('left', 'Left', false, 0, [unit('Infantry', 'MI', 4, 2)]), corps('centre', 'Centre', true, 3, [unit('Swordsmen', 'HI', 6, 3)]), corps('right', 'Right', false, 0, [unit('Cavalry', 'Cv', 9, 2)])],
    camp: { type: 'standard', cost: 0 }, pointBreakdown: { units: 197, commanders: 3, camp: 0, total: 200 },
    sources: [{ sourceId: `army-lists/${id}`, sourceType: 'army-list' }],
  };
}

const ROSTERS: readonly PrebuiltRoster[] = [roster('assyr', 'Assyrian Army'), roster('bedou', 'Bedouin Army')];
const ROSTER_1 = ROSTERS[0].rosterId;
const ROSTER_2 = ROSTERS[1].rosterId;

function uiState(overrides: Partial<AppState['ui']> = {}): AppState {
  const base = createInitialState();
  return { ...base, availableRosters: ROSTERS, ui: { ...base.ui, ...overrides } };
}
function render(state: AppState): HTMLElement {
  const container = document.createElement('div');
  renderArmySelection(container, state);
  return container;
}

describe('G2-E-REWORK-C: Same-Roster-Select + Confirmed-Pflicht', () => {
  it('P1 confirmed Roster A, P2 aktiv → Select-Button für Roster A sichtbar (Spiegelmatch erlaubt)', () => {
    const container = render(uiState({
      selectedRosterP1: ROSTER_1, selectedRosterP2: null, confirmedP1: true, confirmedP2: false, armyValidation: INVALID,
    }));
    const selectBtn = container.querySelector(`[data-testid="btn-select-roster-${ROSTER_1}"]`) as HTMLElement;
    expect(selectBtn.style.display).not.toBe('none');
  });

  it('P1+P2 beide confirmed → ALLE Select-Buttons unsichtbar', () => {
    const container = render(uiState({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true, armyValidation: VALID,
    }));
    expect((container.querySelector(`[data-testid="btn-select-roster-${ROSTER_1}"]`) as HTMLElement).style.display).toBe('none');
    expect((container.querySelector(`[data-testid="btn-select-roster-${ROSTER_2}"]`) as HTMLElement).style.display).toBe('none');
  });

  it('P1 confirmed + P2 selected aber NICHT confirmed → Start-Setup disabled (confirmed-Pflicht)', () => {
    const container = render(uiState({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: false,
      armyValidation: { status: 'valid', diagnostics: [] }, // strukturell valide, aber P2 nicht confirmed
    }));
    const start = container.querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start.hasAttribute('disabled')).toBe(true);
  });
});
```

> **⚠️ Duplikation:** Mock-Infrastruktur ist aus `army-selection.test.ts` dupliziert (FUNKTIONEN — keine Types). Constraint #11 erlaubt dies explizit für Test-Splits (pro Feature eine Test-Datei). Kein Shared-Mock-Modul — das wäre Overengineering für 45 Zeilen.

---

## ALLOWLIST (exakte Pfade — Worker darf NUR diese ändern)

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
src/ui/__tests__/army-selection-rework.test.ts
```

⚠️ **`army-selection.test.ts` — NUR Z.153:** Exakt EINE Assertion von `toBe('none')` auf `not.toBe('none')`. Alle anderen Zeilen (1–152, 154–199) UNVERÄNDERT. Test 7 ist der EINZIGE bestehende Test, der den alten Bug codiert — die Assertion muss mit der neuen Select-Button-Logik synchronisiert werden (I3).

⚠️ **KEINE anderen Dateien anfassen.** Kein `src/state/`, kein `src/domain/`, kein `src/main.ts`, kein `src/engine/`, keine Spec-Artefakte, keine Playwright-Tests.

---

## QUELLEN (liest @worker — autoritativ)

| Quelle | Relevanz |
|--------|----------|
| `SPEC_BRIEF_G2.md` §G2-D Z.257–331 | DOM-Vertrag, Select-Button, Confirm/Change, Start-Setup |
| `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW UI-FLOW #1–#6 | Select → Confirm → Change → P2 wählt (auch Same-Roster) → Start |
| `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE | `data-selection-state`, `data-validation-status`, `disabled` |
| `GATE_PLAN_G2.md` §G2-D Z.302 (Spiegelmatch erlaubt), Z.323 (Start disabled bis beide valide) | Feature-Spec: Same-Roster erlaubt, Start-Setup disabled-Logik |
| `src/ui/army-selection.ts` Z.50–85 | `rosterCard()` — Select-Button-Logik (Z.55 + Z.82), `sel`/`active`/`ownedByActive` |
| `src/state/game-state.ts` Z.253–257, 285–287 | `selectActivePlayer`, `selectCanStartSetup` Semantik (Card B updated) |

---

## ABHÄNGIGKEITEN

- **G2-E-REWORK-A** (Domain EDIT_ARMY-Type): `EDIT_ARMY` in Action-Union ✅
- **G2-E-REWORK-B** (State EDIT_ARMY + confirmed-Pflicht): `selectCanStartSetup` prüft confirmed-Flags ✅
- **G2-D** (Army-Selection UI): `renderArmySelection`, `rosterCard`, `actionArea` existieren ✅

---

## WAS DIESER SUBTASK NICHT DARF

- ❌ Keine dispatch-Logik im UI (dispatch bleibt in `main.ts`, Card D)
- ❌ Keine neuen DOM-Elemente oder `data-testid`-Attribute
- ❌ Keine Änderungen an Design-Tokens, Farben, Schriftarten
- ❌ Keine Änderungen an `actionArea()`-Logik (Confirm/Change/Start-Buttons — bereits korrekt)
- ❌ Keine Änderungen an `playerIndicator()` oder `validationFeedback()`
- ❌ **Keine Änderungen an `src/ui/__tests__/army-selection.test.ts` AUSSER Z.153** (`toBe('none')`→`not.toBe('none')`). Alle anderen 198 Zeilen + 9 Tests unverändert.
- ❌ Keine Änderungen an `src/state/game-state.ts` (Card B)
- ❌ Keine `src/main.ts`-Änderungen (Card D)
- ❌ KEINEN @worker starten (das macht der @build-manager)

---

## REVIEWER

| Reviewer | Benötigt? | Grund |
|----------|:---:|-------|
| **@code-reviewer** | ✅ | tsc, `npm test` 100% grün, UI ≤200 Z (198 ✅), data-testid (I13), Immutability, keine toten Code-Pfade (I6 — `ownedByActive`-Entfernung bestätigt) |
| **@rules-reviewer** | ❌ | Keine @rule factIds |
| **@game-designer** | ✅ | UI-Flow gegen `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW: Same-Roster-Select sichtbar, confirmed-Marker korrekt, Start-Setup disabled bis beide bestätigt |
| **@visual-artist** | ❌ | Kein neues CSS — nur eine Zeile Display-Logik. Bestehende Tokens unverändert. Keine neuen DOM-Elemente. |

---

## POST-REWORK VERIFIKATION

- [ ] `npm run typecheck` = 0 Fehler
- [ ] `npm test` = 100% grün (3 neue Tests in `army-selection-rework.test.ts` + Test 7 Z.153 korrigiert + alle bestehenden unverändert)
- [ ] `git diff --stat` NUR `src/ui/army-selection.ts` + `src/ui/__tests__/army-selection.test.ts` + `src/ui/__tests__/army-selection-rework.test.ts`
- [ ] `src/ui/__tests__/army-selection.test.ts`: **NUR Z.153** geändert (git diff zeigt 1-line change: `toBe('none')`→`not.toBe('none')`)
- [ ] Test 7 (`army-selection.test.ts`): Select-Button `not.toBe('none')` — Same-Roster-Semantik bestätigt
- [ ] Test 1–6, 8–10 (`army-selection.test.ts`): alle unverändert grün
- [ ] `src/ui/army-selection.ts` = **198 Z** (≤200 ✅)
- [ ] `ownedByActive` existiert NICHT mehr im Source (Grep: 0 matches)
- [ ] P1 confirmed Roster A, P2 aktiv → Select-Button für Roster A `display ≠ none`
- [ ] P1+P2 beide confirmed → alle Select-Buttons `display: none`
- [ ] P1 confirmed + P2 selected aber NICHT confirmed → Start-Setup `disabled`
- [ ] P1+P2 confirmed + strukturell valide → Start-Setup enabled (bestehender Test 8 in `army-selection.test.ts` bleibt grün)
- [ ] Keine visuellen Regressionen (bestehende Tests 1–10 in `army-selection.test.ts` unverändert grün)

---

## SEQUENZIELLE REIHENFOLGE

Dies ist **Card C von 5** (A→B→**C**→D→E). Voraussetzung: Cards A+B abgeschlossen. Nächste Card: **G2-E-REWORK-D** (Main — Change dispatcht EDIT_ARMY + Toast).
