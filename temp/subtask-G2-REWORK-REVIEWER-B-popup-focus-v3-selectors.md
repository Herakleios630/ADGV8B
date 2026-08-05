@gate: G2
@subtask: G2-REWORK-REVIEWER-B
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework B: Popup-Fokus auf v3-Dropdowns (period-select-p1/p2) nach Guidance OK

## Problem

`resolveScreenFocusTarget()` in `popup-focus.ts:15` sucht NUR nach v2-Selektoren:
```ts
'[data-testid^="btn-select-roster-"]:not([style*="display: none"])'
```
Diese Buttons existieren im v3-One-Page-Layout NICHT mehr (ersetzt durch `<select>`-Dropdowns).
Nach P1-Guidance-OK (`btn-popup-ok`) wird daher KEIN Element fokussiert, und der
Playwright-Test `REWORK-T18 Z.66` schlägt fehl:
```ts
await expect(page.locator('[data-testid="period-select-p1"]')).toBeFocused();
```

INTERACTION_BRIEF v3 §POPUP-UI-FLOW #2: „Fokus auf P1-Auswahl (`period-select-p1`)"
INTERACTION_BRIEF v3 §POPUP-UI-FLOW #6: „Fokus auf P2-Auswahl" (analog)

Die Unit-Tests in `popup-focus.test.ts` verwenden ebenfalls v2-`btn-select-roster-*`-Fixtures
und müssen auf v3 umgestellt werden.

## Loesung

`resolveScreenFocusTarget()` sucht nach v3-Selektoren in Prioritäts-Reihenfolge:
1. `period-select-p1` (sichtbar, nicht disabled) — Hauptfall nach P1-Guidance-OK
2. `period-select-p2` (sichtbar, nicht disabled) — Hauptfall nach P2-Guidance-OK
3. `army-roster-select-p1/p2` (sichtbar, nicht disabled) — Fallback nach Period-Auswahl
4. Screen-Container (tabindex=-1) — generischer Fallback

Die Funktion bleibt screen-agnostisch (kein State-Import, kein Player-Check).
Prüfung auf `:not([disabled])` + `:not([style*="display: none"])` via querySelector.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/popup-focus.ts` | AENDERN | 49 | ~57 | 200 |
| `src/ui/__tests__/popup-focus.test.ts` | AENDERN | 126 | ~137 | 200 |

### ERWARTETE EXPORTE/SCHLUESSEL

- `resolveScreenFocusTarget(screen: Element | null): HTMLElement | null` — Logik erweitert, Signatur unverändert
- `restoreFocusAfterPopup(): void` — unverändert (ruft `resolveScreenFocusTarget` auf)
- `focusCurrentScreen(): void` — unverändert

### ERLAUBTE NEBENPRODUKTE

- Keine. Zwei Dateien reichen.

### ERWARTETE AENDERUNGEN

1. **`popup-focus.ts:11-21` — `resolveScreenFocusTarget()` Logik:**
   ```ts
   export function resolveScreenFocusTarget(screen: Element | null): HTMLElement | null {
     if (!(screen instanceof HTMLElement)) return null;
     // Fall 1: v3 Period-Dropdowns (P1 zuerst, dann P2) — nach Guidance-Popup-OK
     const periodSelect = screen.querySelector(
       '[data-testid="period-select-p1"]:not([disabled]):not([style*="display: none"]), ' +
       '[data-testid="period-select-p2"]:not([disabled]):not([style*="display: none"])'
     ) as HTMLElement | null;
     if (periodSelect) return periodSelect;
     // Fall 2: v3 Roster-Dropdowns — nach Period-Auswahl, vor Confirm
     const rosterSelect = screen.querySelector(
       '[data-testid="army-roster-select-p1"]:not([disabled]):not([style*="display: none"]), ' +
       '[data-testid="army-roster-select-p2"]:not([disabled]):not([style*="display: none"])'
     ) as HTMLElement | null;
     if (rosterSelect) return rosterSelect;
     // Fall 3: v2 Legacy-Buttons (Abwärtskompatibilität — setup-Screen, andere Screens)
     const activeBtn = screen.querySelector(
       '[data-testid^="btn-select-roster-"]:not([style*="display: none"])'
     ) as HTMLElement | null;
     if (activeBtn) return activeBtn;
     // Fall 4: Screen-Container generisch fokussierbar machen
     if (!screen.hasAttribute('tabindex')) screen.setAttribute('tabindex', '-1');
     return screen;
   }
   ```
   Wichtig: `querySelector` mit Komma-separierten Selektoren wählt das ERSTE passende Element
   im DOM (Dokument-Reihenfolge). P1-Spalte kommt vor P2-Spalte → P1-`period-select` wird
   zuerst gefunden (korrekt nach P1-Guidance-OK).

2. **`popup-focus.test.ts` — Fixtures + Tests auf v3 umstellen (~137 Z):**
   - `mountScreenWithButtons()` umbenennen oder neue `mountScreenWithDropdowns()`-Fixture:
     ```ts
     function mountScreenWithDropdowns(): HTMLElement {
       document.body.innerHTML = `
         <div id="app">
           <div data-screen="army-selection">
             <select data-testid="period-select-p1"><option>Periode wählen...</option></select>
             <select data-testid="army-roster-select-p1"><option>Roster wählen...</option></select>
             <select data-testid="period-select-p2" disabled><option>Periode wählen...</option></select>
             <select data-testid="army-roster-select-p2" disabled><option>Roster wählen...</option></select>
           </div>
         </div>`;
       return document.querySelector('[data-screen]') as HTMLElement;
     }
     ```
   - Test 3 (alt): „Screen mit sichtbaren Select-Buttons → erster sichtbarer Button" → **NEU**: „Screen mit v3-Dropdowns → period-select-p1 (nicht disabled)"
   - Test 6 (alt): „Setup-Screen (keine Select-Buttons) → Screen selbst" → bleibt, aber zusätzlich: „army-selection-Screen ohne Dropdowns → Screen selbst" (da v2-Buttons-Fallback greift oder generischer Fallback)
   - Test 8 (alt): Fokussiert sichtbaren Select-Button → **NEU**: Fokussiert `period-select-p1` wenn vorhanden
   - Test 9 (alt): Fokussiert Screen wenn keine Select-Buttons → bleibt
   - NEU: Test: `period-select-p1` disabled → `period-select-p2` enabled (P2 ist dran) → fokussiert `period-select-p2`
   - NEU: Test: Beide Period-Selects disabled, Roster-Select enabled → fokussiert `army-roster-select-p1`
   - Alle 14 Tests grün (mit v3-Fixures)

### ALLOWLIST

```
src/ui/popup-focus.ts
src/ui/__tests__/popup-focus.test.ts
```

---

## VALIDIERUNG

- [x] ≤2 Features (1: v3-Dropdown-Fokus-Priorität in `resolveScreenFocusTarget`)
- [x] ≤200 Zeilen Output (IST 49+126=175, Ziel ~57+137=194)
- [x] ≤1 Reviewer-Domäne (@code-reviewer — TypeScript/DOM, kein @rule, kein UI-Design-Check, kein CSS)
- [x] Atomar: 1 Source-Datei (`popup-focus.ts`) + 1 Test-Datei — harte Grenze eingehalten
- [x] @profile: UI_PRODUCT (konsistent mit GATE_PLAN_G2.md)
- [x] Trace-Scope: UI_PRODUCT — konsistent mit Profilmatrix
- [x] Baseline komplett (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #2 — „Fokus auf P1-Auswahl (`period-select-p1`)"
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #6 — „Fokus auf P2-Auswahl"
- `INTERACTION_BRIEF_G2.md` §KEYBOARD Z.258 — „Fokus-Reihenfolge je Spalte: Period-Dropdown → Roster-Dropdown → Detailkarte → Confirm/Change"
- `specs/04-product/accessibility.md` §1.3 — Fokus-Management nach Popup-Schließung
- `INTERACTION_BRIEF_G2.md` §POPUP-GRUNDATTRIBUTE — `btn-popup-ok` schließt Popup, Fokus kehrt zum auslösenden Element zurück

---

## Test-Szenarien

1. `npm run typecheck` clean
2. `npm test` — ALLE 14 bestehenden + neuen popup-focus-Tests 100% grün (Vitest)
3. `resolveScreenFocusTarget` mit `period-select-p1` (nicht disabled) → gibt `period-select-p1` zurück
4. `resolveScreenFocusTarget` mit `period-select-p1` disabled + `period-select-p2` enabled → gibt `period-select-p2` zurück
5. `resolveScreenFocusTarget` ohne Dropdowns → Screen selbst (tabindex=-1)
6. `restoreFocusAfterPopup` entfernt inert + fokussiert `period-select-p1` wenn vorhanden
7. Playwright (nach Server-Start): REWORK-T18 Z.66 — `period-select-p1` fokussiert nach P1-Guidance-OK
