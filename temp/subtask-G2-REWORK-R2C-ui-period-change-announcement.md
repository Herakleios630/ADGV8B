@gate: G2
@subtask: G2-REWORK-R2C
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-REWORK-R2B (benötigt `transientMessage`-Signal aus SELECT_PERIOD Reducer)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-REWORK-R2C — UI: Period-Change Reset Announcement (army-selection.ts + main.ts Toast)

> **@game-designer Blocker aus R2A:**
> 1. `emptyStateReason()` und `createStatusLine()` MÜSSEN zwischen Erstauswahl
>    („Bitte Roster aus der Periode wählen.") und Period-Change-Reset
>    („Auswahl zurückgesetzt — Periode geändert.") unterscheiden.
> 2. Die Unterscheidung erfolgt über `state.ui.transientMessage`: wenn dieses Feld
>    auf `'Auswahl zurückgesetzt — Periode geändert.'` gesetzt ist (von R2B),
>    zeigen Empty-State und Statuszeile DIESEN Text statt des generischen.
> 3. Nach `DISMISS_TRANSIENT` (oder nächster Aktion) fällt die Anzeige zurück
>    auf die normale Zustandsmeldung — korrekt, da der Spieler dann eine neue
>    Roster-Auswahl treffen muss.
> 4. Die `handleTransient`-Toast-Funktion in main.ts MUSS einen Toast für
>    `SELECT_PERIOD` mit Period-Change auslösen (TRANSIENT-EVENTS: HINWEIS).
>
> ⚠️ **army-selection.ts ist 160/200 Zeilen.** Kein File-Split nötig.
> ⚠️ **army-selection.test.ts ist 200/200 Zeilen.** Alle neuen Tests in NEUER Datei.
> ⚠️ **main.ts Toast: +5 Zeilen.** Kein eigenes Test-File nötig (durch Playwright-Tests abgedeckt).
> ⚠️ **Constraint #11:** 1 UI-Source-Datei = 1 Task Card. Hauptänderung: army-selection.ts.
>    main.ts-Änderung ist minimal und rein deklarativ (Toast-Case).

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN | 160 | 200 | **≤175** |
| `src/ui/__tests__/army-selection-period-change.test.ts` | NEU | 0 | 200 | **~90** |
| `src/main.ts` | AENDERN | ~355 | 400 | **~360** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-selection.ts` (160→≤175 Z)

**1. `emptyStateReason()` — Erweiterung um Period-Change-Erkennung (modifiziere Z.57–62):**

```ts
/** Leere-Zustands-Text je Spieler (Leere Period / No-Match / Leeres Roster / Period-Change).
 *  Period-Change wird via transientMessage-Signal erkannt. 
 *  @source INTERACTION_BRIEF_G2.md §ZUSTÄNDE Z.225–235 */
function emptyStateReason(playerId: 'P1' | 'P2', state: AppState): string {
  const period = selectFilterPeriod(state, playerId);
  if (period === null) return 'Bitte zuerst eine Periode wählen.';
  // Period-Change-Reset: Signal via transientMessage (von SELECT_PERIOD Reducer gesetzt)
  if (state.ui.transientMessage === 'Auswahl zurückgesetzt — Periode geändert.') {
    return 'Auswahl zurückgesetzt — Periode geändert.';
  }
  if (selectRostersForPeriod(state, period).length === 0) return 'Kein Roster für diese Periode gefunden.';
  return 'Kein Roster gewählt. Bitte Roster aus der Periode wählen.';
}
```

> **Änderungsumfang:** +4 Zeilen (eine neue `if`-Bedingung + Kommentar). Vorher 6 Z → nachher 10 Z.

**2. `createStatusLine()` — Period-Change-Fall vor allen anderen Zuständen prüfen (modifiziere Z.72–97):**

In `createStatusLine()` wird VOR den bestehenden Zustands-Prüfungen (Z.87–95) eine
NEUE Prüfung eingefügt — nach der `Both confirmed`-Prüfung (Z.78–81) und VOR der
Bestimmung des aktiven Spielers (Z.83):

```ts
function createStatusLine(state: AppState): HTMLElement {
  const line = el('div', { testid: 'army-selection-status', data: { 'aria-live': 'polite' },
    style: { color: BORDER_COLOR, fontSize: '0.9rem', marginTop: '12px', minHeight: '1.3em' } });
  const p1c = state.ui.confirmedP1;
  const p2c = state.ui.confirmedP2;
  // 1. Both confirmed → Setup kann starten
  if (p1c && p2c && state.ui.armyValidation.status === 'valid') {
    line.textContent = 'Beide Armeen bestätigt. Setup beginnt.';
    return line;
  }
  // 2. Period-Change-Reset: Signal via transientMessage (hat Vorrang vor normalem Status)
  if (state.ui.transientMessage === 'Auswahl zurückgesetzt — Periode geändert.') {
    line.textContent = 'Auswahl zurückgesetzt — Periode geändert.';
    return line;
  }
  // 3. Bestimme aktiven Spieler (wer ist noch dran?)
  const active: 'P1' | 'P2' = !p1c ? 'P1' : 'P2';
  // ... bestehender Code Z.84–96 unverändert (Zustands-Ansage für aktiven Spieler)
```

> **Änderungsumfang:** +5 Zeilen (neuer Block vor `active`-Bestimmung). Die Nummerierung der
> bestehenden Kommentare verschiebt sich: `// 2.`→`// 3.`, `// 3.`→`// 4.`

**3. `playerColumn()` — `emptyStateReason`-Aufruf erhält jetzt `state` als zweiten Parameter:**

Der Aufruf in Z.123 `emptyStateReason(playerId, state)` bleibt syntaktisch unverändert.
NUR die Funktionssignatur von `emptyStateReason` liest jetzt `state.ui.transientMessage` —
keine Änderung an der Aufrufstelle.

> **Änderungsumfang:** 0 Zeilen (Aufrufstelle unverändert).

**Gesamt-Netto army-selection.ts:** +4 (emptyStateReason) + 5 (createStatusLine) = **+9 Zeilen → ~169 Zeilen ≤200 ✅**

---

### `src/main.ts` (~355→~360 Z) — Toast für SELECT_PERIOD Period-Change

In der `handleTransient`-Funktion (ab Z.264) wird ein neuer `case 'SELECT_PERIOD'` Block
eingefügt, der einen Toast auslöst, wenn `transientMessage` auf den Period-Change-Text
gesetzt wurde (der Reducer setzt `transientMessage` bei Period-Change-Reset).

**Einfügen NACH dem bestehenden `case 'SELECT_ARMY'` Block (Z.276–279), VOR `case 'EDIT_ARMY'`:**

```ts
case 'SELECT_PERIOD': {
  const msg = getAppState().ui.transientMessage;
  if (msg === 'Auswahl zurückgesetzt — Periode geändert.') {
    showToast(msg);
  }
  break;
}
```

> **Änderungsumfang:** +5 Zeilen. Keine bestehenden Cases betroffen.
> `getAppState().ui.transientMessage` liest das gerade vom Reducer gesetzte Signal —
> der State wurde bereits aktualisiert (dispatch → reduceAppState → getAppState).

---

## ERLAUBTE NEBENPRODUKTE

- `src/ui/__tests__/army-selection-period-change.test.ts` (NEU — alle neuen Tests; ≤90 Z)

## ERWARTETE AENDERUNGEN

1. **emptyStateReason Period-Change:** Wenn `state.ui.transientMessage === 'Auswahl zurückgesetzt — Periode geändert.'`,
   gibt die Funktion diesen Text zurück (überschreibt das generische „Kein Roster gewählt...").
   Nach `DISMISS_TRANSIENT` (transientMessage wird `null`) fällt sie auf das normale Verhalten zurück.

2. **createStatusLine Period-Change:** Vor der Bestimmung des aktiven Spielers wird geprüft, ob
   `transientMessage` den Period-Change-Text enthält. Falls ja, wird dieser via `textContent`
   gesetzt und via `aria-live="polite"` angesagt. Hat Vorrang vor der normalen Zustandsansage.

3. **main.ts Toast:** `handleTransient` zeigt einen Toast mit dem Period-Change-Text an,
   wenn `SELECT_PERIOD` dispatched wurde und `transientMessage` den Reset signalisiert.

4. **One-Page Overflow unverändert:** `renderOnePageLayout` wird NICHT modifiziert.
   `maxHeight: 'calc(100vh - 80px)'` + `overflow: 'hidden'` bleiben bestehen.

5. **Data-Option-Attribute unverändert:** `data-option-source`, `data-option-target`,
   `data-option-applied`, `data-option-max`, `data-option-delta`, `data-option-date`
   in `army-detail-card.ts` werden NICHT modifiziert.

## ALLOWLIST

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection-period-change.test.ts
src/main.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13 — unverändert + präzisiert)

**Statuszeile (erweitert):**
- `data-testid="army-selection-status"` — `aria-live="polite"` unverändert
- `textContent` zeigt bei Period-Change-Reset: `"Auswahl zurückgesetzt — Periode geändert."`
- Nach DISMISS_TRANSIENT: normales Verhalten (z. B. `"Spieler 1: Bitte Roster aus der Periode wählen."`)

**Empty-State (erweitert):**
- `data-testid="army-empty-state"` — unverändert
- `textContent` zeigt bei Period-Change-Reset: `"Auswahl zurückgesetzt — Periode geändert."`

**Toast (neu):**
- `data-testid="transient-message"` (bereits in main.ts vorhanden)
- Inhalt: `"Auswahl zurückgesetzt — Periode geändert."` (HINWEIS, nicht blockend)

**Unverändert (One-Page + Data-Attribute):**
- `data-selection-layout="one-page-period-roster"` ✅
- `data-filter-period`, `data-roster-count` ✅
- `data-roster-id`, `data-points`, `data-effective-year`, `data-region`, `data-command-value` ✅
- `data-roster-options` (Anzahl), `data-option-source`, `data-option-target`, `data-option-applied`, `data-option-max`, `data-option-delta`, `data-option-date` ✅
- `data-corps-id`, `data-unit-profile`, `data-unit-count` ✅
- `data-commander-name`, `data-commander-command` ✅
- `maxHeight: 'calc(100vh - 80px)'`, `overflow: 'hidden'` ✅

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-B (One-Page UI, Statuszeile, Empty-State-Tabelle)
- `INTERACTION_BRIEF_G2.md` §ZUSTÄNDE Z.225–235 — Vier Leere-Zustände inkl. Period-Change: „Auswahl zurückgesetzt — Periode geändert."
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.216–218 — `army-selection-status`, `aria-live="polite"`, `army-empty-state`
- `INTERACTION_BRIEF_G2.md` §TRANSIENT-EVENTS Z.247 — „Period geändert | Filter zurückgesetzt | HINWEIS"
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW #4 — „P1-Period ändern → bisherige Auswahl zurückgesetzt"
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY Z.260 — „aria-live='polite'; Zustandswechsel werden angesagt."
- `specs/04-product/accessibility.md` §1.5 — aria-live-Regionen

## TEST-SZENARIEN

### Neue Testdatei: `army-selection-period-change.test.ts` (~90 Z)

**Setup (identisch zu army-selection.test.ts):**
```ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createInitialState, reduceAppState } from '../../state/game-state';
import type { AppState, ArmyValidationStatus, PrebuiltRoster } from '../../domain/types';
import { renderArmySelection } from '../army-selection';

// ... ROSTERS, ASSYRIAN, BEDOUIN, uiState(), render() — wie in army-selection.test.ts
```

**Test 1: Empty-State zeigt Period-Change-Text nach Reset-Signal:**
```ts
it('P1: Period-Change nach vorheriger Roster-Wahl → Empty-State zeigt Reset-Text', () => {
  // State mit Roster-Auswahl, dann Period-Wechsel (simuliert R2B Reducer)
  const base = uiState();
  const withRoster = reduceAppState(
    { ...base, availableRosters: ROSTERS },
    { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN }
  );
  const afterPeriodChange = reduceAppState(withRoster,
    { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 }
  );
  // R2B hat transientMessage gesetzt
  expect(afterPeriodChange.ui.transientMessage).toBe('Auswahl zurückgesetzt — Periode geändert.');
  const c = render(afterPeriodChange);
  const empty = c.querySelector('[data-testid="army-empty-state"]');
  expect(empty?.textContent).toBe('Auswahl zurückgesetzt — Periode geändert.');
});
```

**Test 2: Empty-State zeigt normalen Text nach DISMISS_TRANSIENT:**
```ts
it('P1: Nach DISMISS_TRANSIENT → Empty-State zeigt normalen „Kein Roster gewählt" Text', () => {
  const base = uiState();
  const withRoster = reduceAppState(
    { ...base, availableRosters: ROSTERS },
    { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN }
  );
  const afterPeriodChange = reduceAppState(withRoster,
    { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 }
  );
  const afterDismiss = reduceAppState(afterPeriodChange, { type: 'DISMISS_TRANSIENT' });
  expect(afterDismiss.ui.transientMessage).toBeNull();
  const c = render(afterDismiss);
  const empty = c.querySelector('[data-testid="army-empty-state"]');
  expect(empty?.textContent).toBe('Kein Roster gewählt. Bitte Roster aus der Periode wählen.');
});
```

**Test 3: Erstauswahl (kein vorheriger Roster) → kein Reset-Text:**
```ts
it('P1: Erstauswahl (kein vorheriger Roster) → Empty-State zeigt normalen Text', () => {
  const base = uiState();
  const afterFirstPeriod = reduceAppState(
    { ...base, availableRosters: ROSTERS },
    { type: 'SELECT_PERIOD', playerId: 'P1', period: -745 }
  );
  // R2B hat KEIN transientMessage gesetzt (keine vorherige Auswahl)
  expect(afterFirstPeriod.ui.transientMessage).toBeNull();
  const c = render(afterFirstPeriod);
  const empty = c.querySelector('[data-testid="army-empty-state"]');
  expect(empty?.textContent).toBe('Kein Roster gewählt. Bitte Roster aus der Periode wählen.');
});
```

**Test 4: Statuszeile zeigt Period-Change-Text:**
```ts
it('P1: Statuszeile meldet „Auswahl zurückgesetzt — Periode geändert." bei Period-Change-Reset', () => {
  const base = uiState();
  const withRoster = reduceAppState(
    { ...base, availableRosters: ROSTERS },
    { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN }
  );
  const afterPeriodChange = reduceAppState(withRoster,
    { type: 'SELECT_PERIOD', playerId: 'P1', period: -999 }
  );
  const c = render(afterPeriodChange);
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Auswahl zurückgesetzt — Periode geändert.');
});
```

**Test 5: Statuszeile nach DISMISS_TRANSIENT → normale Meldung:**
```ts
it('P2: Period-Change nach P1-Confirm → Statuszeile Reset-Text, dann normale Meldung nach Dismiss', () => {
  const base = uiState();
  const p1Roster = reduceAppState(
    { ...base, availableRosters: ROSTERS },
    { type: 'SELECT_ARMY', playerId: 'P1', rosterId: ASSYRIAN }
  );
  const p1Conf = reduceAppState(p1Roster, { type: 'CONFIRM_ARMY', playerId: 'P1' });
  const p2Roster = reduceAppState(p1Conf,
    { type: 'SELECT_ARMY', playerId: 'P2', rosterId: BEDOUIN }
  );
  const p2PeriodChange = reduceAppState(p2Roster,
    { type: 'SELECT_PERIOD', playerId: 'P2', period: -745 }
  );
  // Statuszeile zeigt Reset-Text (P2 ist aktiver Spieler, P1 confirmed)
  const c1 = render(p2PeriodChange);
  expect(c1.querySelector('[data-testid="army-selection-status"]')?.textContent)
    .toBe('Auswahl zurückgesetzt — Periode geändert.');
  // Nach Dismiss: P2 hat Periode gewählt, kein Roster → normale Meldung
  const afterDismiss = reduceAppState(p2PeriodChange, { type: 'DISMISS_TRANSIENT' });
  const c2 = render(afterDismiss);
  expect(c2.querySelector('[data-testid="army-selection-status"]')?.textContent)
    .toBe('Spieler 2: Bitte Roster aus der Periode wählen.');
});
```

**Test 6: Both confirmed → Statuszeile ignoriert transientMessage:**
```ts
it('Both confirmed + valid → Statuszeile zeigt Bestätigungs-Text, NIE Reset-Text', () => {
  // Auch wenn transientMessage gesetzt wäre: "Both confirmed" hat höchste Priorität
  const base = uiState({
    filterPeriodP1: -745, selectedRosterP1: ASSYRIAN, confirmedP1: true,
    filterPeriodP2: -999, selectedRosterP2: BEDOUIN, confirmedP2: true,
    armyValidation: VALID, transientMessage: 'Auswahl zurückgesetzt — Periode geändert.',
  });
  const c = render(base);
  expect(c.querySelector('[data-testid="army-selection-status"]')?.textContent)
    .toBe('Beide Armeen bestätigt. Setup beginnt.');
});
```

**Test 7 (Quellcode-Check):**
```ts
it('verwendet kein innerHTML und kein insertAdjacentHTML', () => {
  const source = readFileSync(process.cwd() + '/src/ui/army-selection.ts', 'utf-8');
  expect(source).not.toContain('innerHTML');
  expect(source).not.toContain('insertAdjacentHTML');
});

it('KEINE Keyboard-Handler und KEIN dispatch() im UI-Modul', () => {
  const source = readFileSync(process.cwd() + '/src/ui/army-selection.ts', 'utf-8');
  expect(source).not.toMatch(/addEventListener\(\s*'keydown'/);
  expect(source).not.toMatch(/dispatch\s*\(/);
});
```

> **Alle 7 neuen Tests zusätzlich zu den bestehenden. Bestehende Tests in army-selection.test.ts**
> (200 Z, T1–T11b), army-selection-rework.test.ts (55 Z), army-selection-datecondition.test.ts (81 Z)
> bleiben unverändert grün.

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit (army-selection.ts ≤175 ✅), I13 data-testid,
  kein innerHTML/insertAdjacentHTML, bestehende Tests unverändert grün,
  `transientMessage`-Lesen im UI (pure read, keine Mutation)
- **@game-designer**: JA — gegen `INTERACTION_BRIEF_G2.md` §ZUSTÄNDE Z.225–235 (Period-Change:
  „Auswahl zurückgesetzt — Periode geändert."), §DOM-ATTRIBUTE (Statuszeile, Empty-State),
  §TRANSIENT-EVENTS (Period geändert = HINWEIS), §ONE-PAGE UI-FLOW #4 (P1-Period ändern →
  Auswahl zurückgesetzt). Prüft: Empty-State-Text korrekt? Statuszeilen-Ansage korrekt?
  Toast erscheint bei Period-Change? Nach Dismiss korrektes Fallback-Verhalten?
- **@visual-artist**: NEIN — kein CSS-Change (nur textContent)
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~10K Token (army-selection.ts + INTERACTION_BRIEF + SPEC_BRIEF lesen)
- Output: army-selection.ts ~9 Z Änderung + main.ts ~5 Z + neue Testdatei ~90 Z
- Max pro Datei: 90 Z (Test) ≤200 ✅
- Features: 1 (Period-Change Reset Announcement) ≤2 ✅
- 1 UI-Source-Datei (army-selection.ts) + 1 App-Wiring-Änderung (main.ts, deklarativ) ✅
- Kein weiteres Splitting nötig ✅
