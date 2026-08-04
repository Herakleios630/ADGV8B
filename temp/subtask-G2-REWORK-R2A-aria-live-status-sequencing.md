@gate: G2
@subtask: G2-REWORK-R2A
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: Keine (unabhängig — ändert disjunkte Bereiche von R2B: statusLine vs optionRow)
@reviewers: @code-reviewer, @game-designer

# Task Card: G2-REWORK-R2A — aria-live Status Messages + P2-Dropdown-Sequencing (army-selection.ts)

> **@game-designer Blocker:**
> 1. `army-selection-status` (aria-live=polite) meldet KEINE Zustände — nur "Beide Armeen bestätigt" oder
>    leer. INTERACTION_BRIEF_G2.md §ZUSTÄNDE Z.234 verlangt: "In JEDEM dieser Zustände [...] meldet
>    die Statuszeile den Zustand." → Statuszeile MUSS für Empty period, No roster selected, No match,
>    Period changed + Both confirmed ansagen.
> 2. P2-Period- und Roster-Dropdowns sind von Anfang an aktiv. INTERACTION_BRIEF_G2.md §ONE-PAGE
>    verlangt P1→P2-Sequencing: P2-Dropdowns erst aktiv nach P1-Confirm. → P2-Controls disabled
>    bis `confirmedP1 === true`.
>
> ⚠️ **army-selection.ts ist bei 199/200 Zeilen.** Netto-Änderungen müssen komprimiert werden.
> Kein File-Split. Keine main/state-Änderungen. Reine UI-DOM-Änderungen.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN | 199 | 200 | **≤200** |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | 169 | 200 | **~180** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-selection.ts` (199→≤200 Z)

**1. `createStatusLine()` — REBUILD mit Zustands-Ansage (ersetzt Z.137–141):**

Die Statuszeile MUSS per `textContent` (nicht via `innerHTML`) den aktuellen Zustand des
**aktiven Spielers** ansagen. `aria-live="polite"` sorgt für Screenreader-Ansage bei Änderung.

```ts
/** aria-live=polite Statuszeile: meldet aktuellen Auswahl-Zustand.
 *  @source INTERACTION_BRIEF_G2.md §ZUSTÄNDE — Leere Period / Leeres Roster / No-Match / Period-Change
 *  @source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.217 — aria-live="polite" */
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
  // 2. Bestimme aktiven Spieler (wer ist noch dran?)
  const active: 'P1' | 'P2' = !p1c ? 'P1' : 'P2';
  const period = selectFilterPeriod(state, active);
  const selectedId = active === 'P1' ? state.ui.selectedRosterP1 : state.ui.selectedRosterP2;
  // 3. Zustands-Ansage für aktiven Spieler
  if (period === null) {
    line.textContent = `${active === 'P1' ? 'Spieler 1' : 'Spieler 2'}: Bitte zuerst eine Periode wählen.`;
  } else if (selectRostersForPeriod(state, period).length === 0) {
    line.textContent = `${active === 'P1' ? 'Spieler 1' : 'Spieler 2'}: Kein Roster für Periode ${Math.abs(period)} BC gefunden.`;
  } else if (selectedId === null) {
    line.textContent = `${active === 'P1' ? 'Spieler 1' : 'Spieler 2'}: Bitte Roster aus der Periode wählen.`;
  } else {
    line.textContent = `${active === 'P1' ? 'Spieler 1' : 'Spieler 2'}: Roster gewählt — Bestätigen zum Fortfahren.`;
  }
  return line;
}
```

> **Änderungsumfang:** +25 Z (ersetzt 5 Z) = Netto +20 Z. Kompensation nötig (s.u.).

**2. `playerColumn()` — P2-Dropdown-Sequencing (modifiziere Z.144–170):**

P2-Period- und Roster-Dropdowns MÜSSEN disabled sein, solange P1 NICHT confirmed ist.
P1-Dropdowns werden disabled, sobald P1 confirmed ist (bestehendes Verhalten ✅).
P2-Dropdowns werden disabled, sobald P2 confirmed ist (bestehendes Verhalten ✅).

**Aktuell Z.154:**
```ts
col.appendChild(createPeriodDropdown(playerId, state)).disabled = confirmed;
```

**Nachher:**
```ts
// P2-Controls disabled bis P1 confirmed; P1-Controls disabled nach eigener Confirmation
const p2BlockedByP1 = playerId === 'P2' && !state.ui.confirmedP1;
col.appendChild(createPeriodDropdown(playerId, state)).disabled = confirmed || p2BlockedByP1;
```

**Aktuell Z.156 — `createRosterDropdown` hat bereits `select.disabled = confirmed;` (Z.59):**
Keine Quelltext-Änderung in `createRosterDropdown` selbst, sondern in `playerColumn` nach
dem `appendChild`:

**Nach Z.156 (nach `createRosterDropdown`-appendChild) einfügen:**
```ts
// P2-Roster-Dropdown disabled bis P1 confirmed
const rosterSelect = col.lastElementChild as HTMLSelectElement;
if (p2BlockedByP1) rosterSelect.disabled = true;
```

> **Änderungsumfang:** +4 Z (2 Z für Period + 2 Z für Roster). Netto +4 Z.

**3. Kompression — um ≤200 Z zu bleiben (+24 Z netto → ~223 Z → brauchen −23 Z):**

⚠️ **24-Zeilen-Überschuss → AUSLAGERN in `src/ui/army-detail-card.ts` nötig.**

Extrahiere folgende Funktionen aus `army-selection.ts` (~100 Z) in NEUE Datei:
- `commanderLine()` (Z.34–36, 3 Z)
- `createDetailCard()` (Z.63–78, 16 Z)
- `formatDateCondition()` (Z.80–84, 5 Z)
- `optionRow()` (Z.87–101, 15 Z)
- `unitTable()` (Z.103–121, 19 Z)
- Design-Token-Re-Export: `BUTTON_BG`, `BORDER_COLOR`, `TEXT_COLOR`, `MONO_FONT`, `GOLD_HIGHLIGHT` (5 Z)

**Neue Datei `src/ui/army-detail-card.ts` (~75 Z):**
Exportiert: `createDetailCard`, `optionRow` (für Tests). Importiert aus `../domain/types` und
Design-Tokens via Shared-Konstanten.

**In `army-selection.ts` verbleiben (~130 Z):**
- `el()`-Helper, `button()`-Helper
- `createPeriodDropdown()`, `createRosterDropdown()`
- `emptyStateReason()`, `createEmptyState()`
- `createStatusLine()` (NEU, rebuild)
- `playerColumn()` (AENDERN, P2-Sequencing)
- `renderOnePageLayout()`
- `renderArmySelection()` (Export)

> **NETTO:** `army-selection.ts` 199→~130 Z + `army-detail-card.ts` NEU ~75 Z.
> Beide ≤200 ✅. `army-selection.ts` massiv entlastet für künftige Changes.

---

### `src/ui/__tests__/army-selection.test.ts` (169→~180 Z)

**T10 ersetzen (Z.125–133) — neue Statuszeilen-Assertions:**

```ts
it('T10a: Statuszeile meldet "Bitte zuerst eine Periode wählen" bei leerer Period', () => {
  const c = render(uiState());
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Spieler 1: Bitte zuerst eine Periode wählen.');
});

it('T10b: Statuszeile meldet "Bitte Roster aus der Periode wählen" nach Period-Wahl ohne Roster', () => {
  const c = render(uiState({ filterPeriodP1: -745 }));
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Spieler 1: Bitte Roster aus der Periode wählen.');
});

it('T10c: Statuszeile meldet "Roster gewählt — Bestätigen zum Fortfahren" nach Roster-Wahl', () => {
  const c = render(uiState({ filterPeriodP1: -745, selectedRosterP1: ASSYRIAN, armyValidation: INVALID }));
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Spieler 1: Roster gewählt — Bestätigen zum Fortfahren.');
});

it('T10d: Statuszeile meldet "Beide Armeen bestätigt" nur bei confirmed+valid', () => {
  const c = render(uiState({ filterPeriodP1: -745, selectedRosterP1: ASSYRIAN, confirmedP1: true,
    filterPeriodP2: -999, selectedRosterP2: BEDOUIN, confirmedP2: true, armyValidation: VALID }));
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Beide Armeen bestätigt. Setup beginnt.');
});

it('T10e: Statuszeile zeigt "No-Match" bei Periode ohne Roster (defensiv)', () => {
  const c = render(uiState({ filterPeriodP1: -500 })); // Kein Roster bei -500
  const status = c.querySelector('[data-testid="army-selection-status"]');
  expect(status?.textContent).toBe('Spieler 1: Kein Roster für Periode 500 BC gefunden.');
});
```

**T6 erweitern (Z.92–99) — P2-Dropdowns disabled vor P1-Confirm prüfen:**

```ts
it('T6: P2-Dropdowns disabled bis P1 confirmed; nach P1-Confirm P2 enabled, P1 read-only', () => {
  // Vor P1-Confirm: P2-Dropdowns disabled
  const c1 = render(uiState({ filterPeriodP1: -745, selectedRosterP1: ASSYRIAN, confirmedP1: false,
    filterPeriodP2: -999, armyValidation: INVALID }));
  expect((c1.querySelector('[data-testid="period-select-p2"]') as HTMLSelectElement).disabled).toBe(true);
  expect((c1.querySelector('[data-testid="army-roster-select-p2"]') as HTMLSelectElement).disabled).toBe(true);
  // Nach P1-Confirm: P1-Dropdowns disabled, P2-Dropdowns enabled
  const c2 = render(uiState({ filterPeriodP1: -745, selectedRosterP1: ASSYRIAN, confirmedP1: true,
    filterPeriodP2: -999, selectedRosterP2: BEDOUIN, armyValidation: INVALID }));
  expect((c2.querySelector('[data-testid="period-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
  expect((c2.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement).disabled).toBe(true);
  expect((c2.querySelector('[data-testid="period-select-p2"]') as HTMLSelectElement).disabled).toBe(false);
  expect((c2.querySelector('[data-testid="army-roster-select-p2"]') as HTMLSelectElement).disabled).toBe(false);
});
```

**Neuer Test für T9 (Empty-State + Statuszeile parallel):**
```ts
it('T9b: Empty-State und Statuszeile zeigen konsistente Zustände', () => {
  const c = render(uiState({ filterPeriodP1: -745 })); // Period gewählt, kein Roster
  expect(c.querySelector('[data-testid="army-empty-state"]')?.textContent).toBe('Kein Roster gewählt. Bitte Roster aus der Periode wählen.');
  expect(c.querySelector('[data-testid="army-selection-status"]')?.textContent).toBe('Spieler 1: Bitte Roster aus der Periode wählen.');
});
```

## ERLAUBTE NEBENPRODUKTE

- `src/ui/army-detail-card.ts` (NEU — Extracted Detail-Card-Rendering-Funktionen; ≤75 Z ≤200 ✅)
- `src/ui/__tests__/army-detail-card.test.ts` (NEU — falls bestehende T11-Detail-Assertions ausgelagert werden müssen; optional)

## ERWARTETE AENDERUNGEN

1. **aria-live Status Messages**: `createStatusLine()` komplett rebuilt — ruft `selectFilterPeriod()`, `selectRostersForPeriod()` und `selectActivePlayer()` auf, um den aktuellen Zustand zu bestimmen. Fünf Zustände werden via `textContent` angesagt (± aria-live=polite für Screenreader): Empty period, No roster selected, No match, Roster selected (confirm pending), Both confirmed.

2. **P2-Dropdown-Sequencing**: P2-Period- und Roster-Dropdowns erhalten `disabled = true` solange `state.ui.confirmedP1 === false`. Nach P1-Confirm werden sie enabled. P1-Dropdowns werden nach eigener Confirmation disabled (bestehendes Verhalten unverändert).

3. **File-Split (Detail-Card)**: `commanderLine`, `createDetailCard`, `formatDateCondition`, `optionRow`, `unitTable` ausgelagert nach `src/ui/army-detail-card.ts`. `army-selection.ts` importiert `createDetailCard` und re-exportiert `optionRow` für Tests.

## ALLOWLIST

```
src/ui/army-selection.ts
src/ui/army-detail-card.ts
src/ui/__tests__/army-selection.test.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13 — unverändert + neue)

**Statuszeile (geändert):**
- `data-testid="army-selection-status"` — `aria-live="polite"` unverändert
- `textContent` jetzt mit Zustands-Ansage: `"Spieler 1: Bitte zuerst eine Periode wählen."` etc.

**P2-Dropdowns (neu: disabled bis P1-Confirm):**
- `period-select-p2` → `disabled` Attribut gesetzt wenn `!confirmedP1`
- `army-roster-select-p2` → `disabled` Attribut gesetzt wenn `!confirmedP1`
- Bestehende `data-testid`, `data-filter-period`, `data-roster-count` unverändert

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-B (vollständige One-Page-Spec, Statuszeile, Leere-Zustands-Tabelle)
- `INTERACTION_BRIEF_G2.md` §ZUSTÄNDE Z.225–235 — Vier Leere-Zustände + Regel "Statuszeile meldet den Zustand"
- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.216–217 — `army-selection-status` + `aria-live="polite"`
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW #1–#8 — P1/P2-Sequencing
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY Z.260 — "aria-live='polite'; Zustandswechsel werden angesagt."
- `specs/04-product/accessibility.md` §1.5 — aria-live-Regionen
- `specs/04-product/screen-flows.md` §1 — P1→P2 Flow

## TEST-SZENARIEN

- `npm run typecheck` clean (neuer Import `selectRostersForPeriod` in army-selection.ts)
- `npm test` 100% grün
- T1–T5, T7–T8, T11 unverändert grün
- T6: P2-Dropdowns disabled vor P1-Confirm; nach P1-Confirm enabled
- T9/T9b: Empty-State + Statuszeile konsistent
- T10a–T10e: Statuszeile meldet alle fünf Zustände
- Kein innerHTML, kein insertAdjacentHTML (Quellcode-Check unverändert)
- Kein dispatch(), kein addEventListener('keydown') im UI-Modul (unverändert)

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit (beide Dateien), I13 data-testid, kein innerHTML/insertAdjacentHTML, neue Import-Validierung (`selectRostersForPeriod`)
- **@game-designer**: JA — gegen INTERACTION_BRIEF_G2.md §ZUSTÄNDE + §DOM-ATTRIBUTE; Statuszeilen-Verhalten, aria-live-Ansagen, P1/P2-Sequencing (P2 disabled bis P1 confirmed)
- **@visual-artist**: NEIN — kein CSS-Change (nur textContent + disabled-Attribut)
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~10K Token (army-selection.ts + INTERACTION_BRIEF + SPEC_BRIEF lesen)
- Output: army-selection.ts ~130 Z + army-detail-card.ts ~75 Z + test ~180 Z = ~385 Z total
- Max pro Datei: 180 Z (test) ≤200 ✅
- Features: 2 (aria-live Status Messages, P2-Dropdown-Sequencing) ✅
- Kein weiteres Splitting nötig ✅
