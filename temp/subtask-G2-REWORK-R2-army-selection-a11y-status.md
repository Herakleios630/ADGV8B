@gate: G2
@subtask: G2-REWORK-R2
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: Keine (unabhängig von R1 — beide ändern army-selection.ts, aber in disjunkten Bereichen; bei Konflikt: R2 nach R1 ausführen)
@reviewers: @code-reviewer, @game-designer, @visual-artist

# Task Card: G2-REWORK-R2 — Dropdown A11y + Detailkarte Overflow + Status-Fix (army-selection.ts Kompakt-Rebuild)

> **Blocker #1 + Blocker #3-TeilA:**
> - Native `value`-Attribute (bereits per setAttribute gesetzt → verifizieren, NICHT kaputtmachen)
> - `label[for]` ↔ `select[id]` Verknüpfung für Period-/Roster-Dropdowns
> - `aria-label` auf Dropdowns
> - Detailkarte: `max-height` + `overflow-y: auto` → Inhalte/Confirm nie abgeschnitten
> - Confirm/Change dauerhaft sichtbar unterhalb der Karte
> - Page selbst `overflow: hidden` (bereits implementiert → NICHT ändern)
> - Status-Fix: erste Periodenwahl NICHT als "Zurückgesetzt" labeln (Statuszeile bereinigt)
> - **KEINE production state/main changes.** Reine UI-DOM-/CSS-Änderungen.

> ⚠️ `army-selection.ts` ist bei **200/200 Zeilen**. Der Rebuild MUSS bei ≤200 Z bleiben.
> Code durch Kommentar-Kompression + Style-Inline-Kürzung entlasten.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | AENDERN (Kompakt-Rebuild) | 200 | 200 | **≤200** |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN (T10-Assertion anpassen) | 168 | 200 | **~166** |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/army-selection.ts` (Kompakt-Rebuild, 200→≤200 Z)

**1. `el()`-Helper — KEINE Änderung.** `data`-Parameter setzt native Attribute via `setAttribute(k, v)`.
   `el('option', { data: { value: String(-745) } })` → `option.setAttribute('value', '-745')` ✅.

**2. `createPeriodDropdown()` — `id` + `aria-label` hinzufügen:**

```ts
function createPeriodDropdown(playerId: 'P1' | 'P2', state: AppState): HTMLSelectElement {
  const pLower = playerId.toLowerCase();
  const period = selectFilterPeriod(state, playerId);
  const select = el('select', {
    testid: `period-select-${pLower}`,
    data: { 'data-filter-period': period !== null ? String(period) : '', 'id': `period-select-${pLower}`, 'aria-label': `Periode ${playerId}` },
    style: { /* unverändert */ }
  });
  // ... Optionen unverändert
}
```

**3. `createRosterDropdown()` — `id` + `aria-label` hinzufügen:**

```ts
function createRosterDropdown(playerId: 'P1' | 'P2', filteredRosters, state): HTMLSelectElement {
  const pLower = playerId.toLowerCase();
  const select = el('select', {
    testid: `army-roster-select-${pLower}`,
    data: { 'data-roster-count': String(filteredRosters.length), 'id': `army-roster-select-${pLower}`, 'aria-label': `Roster ${playerId}` },
    style: { /* unverändert */ }
  });
  // ...
}
```

**4. `playerColumn()` — Labels mit `for`-Attribut verknüpfen:**

Anstatt:
```ts
col.appendChild(el('label', { text: 'Periode:', style: { ... } }));
```
Schreiben:
```ts
col.appendChild(el('label', { text: 'Periode:', data: { 'for': `period-select-${playerId.toLowerCase()}` }, style: { ... } }));
col.appendChild(el('label', { text: 'Roster:', data: { 'for': `army-roster-select-${playerId.toLowerCase()}` }, style: { ... } }));
```

**5. `createDetailCard()` — `max-height` + `overflow-y: auto` auf der Detailkarte:**

Der `el()`-Aufruf für die Card (ca. Z.63) bekommt zusätzliche Style-Eigenschaften:
```ts
const card = el('div', {
  data: { 'data-roster-id': roster.rosterId, /* ... unverändert ... */ },
  style: { background: BUTTON_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: '4px', padding: '12px',
    maxHeight: '300px', overflowY: 'auto' }  // ← NEU: Kollabiert nicht, scrollt intern
});
```

> `maxHeight: '300px'` hält die Karte kompakt. Confirm/Change liegen IMMER unterhalb der Karte
> (in `playerColumn()` nach der Card, Z.164-169) → dauerhaft sichtbar. ✅

**6. `createStatusLine()` — Status-Fix (Blocker #3 Teil A):**

**ENTFERNEN: Reset-Detection-Logik** (Z.137-139). Die Statuszeile soll nur "Beide Armeen bestätigt"
melden, nicht die erste Periodenwahl als "Zurückgesetzt" labeln.

Vorher:
```ts
function createStatusLine(state: AppState): HTMLElement {
  const line = el('div', { testid: 'army-selection-status', data: { 'aria-live': 'polite' }, style: { ... } });
  const p1Reset = selectFilterPeriod(state, 'P1') !== null && state.ui.selectedRosterP1 === null;
  const p2Reset = selectFilterPeriod(state, 'P2') !== null && state.ui.selectedRosterP2 === null;
  const reset = p1Reset ? 'Spieler 1: Auswahl zurückgesetzt — Periode geändert.' : p2Reset ? 'Spieler 2: Auswahl zurückgesetzt — Periode geändert.' : '';
  line.textContent = selectCanStartSetup(state) ? 'Beide Armeen bestätigt. Setup beginnt.' : reset;
  return line;
}
```

Nachher (~5 Zeilen kürzer):
```ts
function createStatusLine(state: AppState): HTMLElement {
  const line = el('div', { testid: 'army-selection-status', data: { 'aria-live': 'polite' }, style: { color: BORDER_COLOR, fontSize: '0.9rem', marginTop: '12px', minHeight: '1.3em' } });
  line.textContent = selectCanStartSetup(state) ? 'Beide Armeen bestätigt. Setup beginnt.' : '';
  return line;
}
```

> Die Empty-State-Texte im `army-empty-state`-Element (je Spalte) handhaben die Leer-/Reset-Zustände
> bereits korrekt. Die Statuszeile dupliziert dies nicht mehr. Erste Periodenwahl zeigt KEIN "Reset" mehr.

**7. Page `overflow: hidden` — bereits korrekt (Z.176):**

```ts
style: { ..., maxHeight: 'calc(100vh - 80px)', overflow: 'hidden', ... }
```
→ NICHT ändern. ✅

**8. Code-Kompression (um ≤200 Z zu bleiben):**

| Bereich | Einsparung |
|---------|:---:|
| `commanderLine()` Doc-Kommentar (Z.33) kürzen | −1 Z |
| `createDetailCard()` Doc-Kommentar (Z.61) kürzen | −1 Z |
| `optionRow()` Doc-Kommentar (Z.84) kürzen | −1 Z |
| `playerColumn()` Doc-Kommentar (Z.144) kürzen | −1 Z |
| Style-Objekte inline kompakter schreiben (z.B. `padding:'12px'` → keine Leerzeichen) | −1 Z |
| **Summe:** | **−5 Z** |

> Mit +4 Z für neue Attribute (id, aria-label, overflow) und −4..−5 Z Kompression
> bleibt die Datei bei ≤200 Zeilen.

### `src/ui/__tests__/army-selection.test.ts` (168→~166 Z)

**T10-Assertion anpassen** (Z.125-132): Die Statuszeile zeigt KEIN "Auswahl zurückgesetzt" mehr.
```ts
it('T10: Period-Change → Roster-Dropdown resettet; Statuszeile NICHT "zurückgesetzt"', () => {
  const c = render(uiState({ filterPeriodP1: -600, selectedRosterP1: null, confirmedP1: false, armyValidation: INVALID }));
  const rosterSelect = c.querySelector('[data-testid="army-roster-select-p1"]') as HTMLSelectElement;
  expect(rosterSelect.value).toBe('');
  expect(rosterSelect.getAttribute('data-roster-count')).toBe('1');
  // Statuszeile ist LEER (kein "zurückgesetzt") — Empty-State übernimmt die Anzeige
  expect(c.querySelector('[data-testid="army-selection-status"]')?.textContent).toBe('');
  expect(c.querySelector('[data-testid="selected-army-card-p1"]')).toBeNull();
});
```

## ERLAUBTE NEBENPRODUKTE

- Keine

## ERWARTETE AENDERUNGEN

1. **Dropdown A11y**: `label[for]` ↔ `select[id]` Verknüpfung; `aria-label` auf beiden Dropdowns;
   native `value`-Attribute verifiziert (bereits korrekt via `setAttribute`).
2. **Detailkarte Overflow + Status-Fix**: `max-height: 300px; overflow-y: auto` auf Karte;
   Confirm/Change dauerhaft sichtbar unterhalb; Statuszeile labelt Erst-Periodenwahl NICHT als Reset.

## ALLOWLIST

```
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
```

## VERBINDLICHE DOM-ATTRIBUTE (I13 — unverändert + neue A11y)

**Period-Dropdown (neu: id, aria-label):**
- `data-testid="period-select-p1"` / `"period-select-p2"`
- `id="period-select-p1"` / `"period-select-p2"` ← NEU
- `aria-label="Periode P1"` / `"Periode P2"` ← NEU
- `data-filter-period` = exakter Year-Wert

**Roster-Dropdown (neu: id, aria-label):**
- `data-testid="army-roster-select-p1"` / `"army-roster-select-p2"`
- `id="army-roster-select-p1"` / `"army-roster-select-p2"` ← NEU
- `aria-label="Roster P1"` / `"Roster P2"` ← NEU
- `data-roster-count` = Anzahl

**Labels (neu: for):**
- `label[for="period-select-p1"]` / `label[for="period-select-p2"]` ← NEU
- `label[for="army-roster-select-p1"]` / `label[for="army-roster-select-p2"]` ← NEU

**Detailkarte (neu: overflow):**
- `style="max-height: 300px; overflow-y: auto"` ← NEU
- Alle bestehenden I13-Attribute unverändert

**Status (geändert):**
- `data-testid="army-selection-status"` — Inhalt: NUR "Beide Armeen bestätigt. Setup beginnt." oder leer

## SPEC_BRIEF-Referenzen

- `SPEC_BRIEF_G2.md` §G2-V3-B (vollständige One-Page-Spec)
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE PERIOD/ROSTER SELECTION §UI-FLOW + §DOM-ATTRIBUTE + §ZUSTÄNDE
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY (WCAG AA, Keyboard-Parität)
- `specs/04-product/accessibility.md` §1.1–§1.6 (label-for, aria-label, kein Information-Only-Color)
- `specs/02-architektur/ui-layout.md` §Army-Selection (One-Page ohne Page-Scroll ab 1024px)

## TEST-SZENARIEN

- `npm run typecheck` clean
- `npm test` 100% grün
- T1–T9, T11 unverändert grün
- T10: Statuszeile ist leer (nicht "zurückgesetzt")
- Kein innerHTML, kein insertAdjacentHTML (Quellcode-Check unverändert)
- Kein dispatch(), kein addEventListener('keydown') im UI-Modul (unverändert)
- Dropdowns haben id-Attribute + aria-label
- Labels haben for-Attribute, die auf die ids zeigen
- Detailkarte hat max-height + overflow-y: auto (visuell prüfbar via getAttribute('style'))

## REVIEWER-BEGRUENDUNG

- **@code-reviewer**: tsc, tests, 200-Zeilen-Limit, I13 data-testid, kein innerHTML/insertAdjacentHTML
- **@game-designer**: JA — gegen INTERACTION_BRIEF_G2.md §ONE-PAGE + ui-layout.md §Army-Selection; DOM-Struktur (label-for, id, aria-label) und Statuszeilen-Verhalten prüfen
- **@visual-artist**: JA — DOM/CSS-Änderungen (max-height, overflow-y: auto auf Karte, aria-label, label-for); Dark-Theme-Tokens unverändert
- **@rules-reviewer**: NEIN — keine neuen @rule factIds

## 24GB-VRAM-CHECK

- Kontext: ~8K Token (army-selection.ts + INTERACTION_BRIEF + Specs lesen)
- Output: army-selection.ts ~198 Z (Netto-Kompression: −2 Z) + test ~166 Z = ~364 Z total ✅
- Features: 2 (Dropdown A11y + Status-Fix/Overflow) ✅
- Kein Splitting nötig ✅
