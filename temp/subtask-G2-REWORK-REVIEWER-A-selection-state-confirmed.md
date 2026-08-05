@gate: G2
@subtask: G2-REWORK-REVIEWER-A
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee" — UI_PRODUCT, relevanter Scope aus GATE_PLAN_G2.md

# Rework A: selected-army-card data-selection-state → confirmed nach CONFIRM_ARMY

## Problem

`createDetailCard()` in `army-detail-card.ts:29` hardcodiert `data-selection-state: 'selected'`.
Die Karte zeigt NIE `data-selection-state="confirmed"`, auch nicht nach `CONFIRM_ARMY(P1/P2)`.
Das verletzt:

| Test | Erwartung | IST |
|------|-----------|-----|
| `T7 Z.108` | `selected-army-card-p1` → `data-selection-state="confirmed"` | Immer `"selected"` |
| `T16 Z.136` | Nach Change → `data-selection-state="selected"` | Immer `"selected"` |
| `T19 Z.80` | Nach P1-Confirm → `data-selection-state="confirmed"` | Immer `"selected"` |
| Same-Roster-Fall | P2 wählt denselben Roster → P1: confirmed, P2: selected/confirmed | Beide `"selected"` |

@source INTERACTION_BRIEF_G2.md §DOM-ATTRIBUTE Z.220: `Selected card | data-selection-state | selected` (vor Confirm) und §POPUP-ZUSTÄNDE #3/#2: confirmed nach CONFIRM.

## Loesung

`createDetailCard()` akzeptiert optionalen `selectionState`-Parameter (Default: `'selected'`).
`army-selection.ts:playerColumn()` berechnet den korrekten State aus `confirmedP1/P2` und übergibt ihn.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Operation | IST-Zeilen | Ziel-Zeilen | Limit |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-detail-card.ts` | AENDERN | 95 | ~100 | 200 |
| `src/ui/army-selection.ts` | AENDERN | 171 | ~176 | 200 |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | 177 | ~187 | 200 |

### ERWARTETE EXPORTE/SCHLUESSEL

- `createDetailCard(roster: PrebuiltRoster, selectionState?: 'selected' | 'confirmed'): HTMLElement` — Signatur erweitert, Parameter optional mit Default `'selected'`
- `renderArmySelection(container, state)` — unverändert (keine Signatur-Änderung)
- `optionRow(option: RosterOption): HTMLElement` — unverändert (Re-Export via army-selection.ts)

### ERLAUBTE NEBENPRODUKTE

- `src/ui/__tests__/army-selection-state.test.ts` (NEU, nur wenn `army-selection.test.ts` ≥200 Z nach Änderung)
- Keine weiteren Dateien.

### ERWARTETE AENDERUNGEN

1. **`army-detail-card.ts:28-29`** — `createDetailCard()` Signatur:
   ```ts
   export function createDetailCard(roster: PrebuiltRoster, selectionState: 'selected' | 'confirmed' = 'selected'): HTMLElement {
     const card = el('div', { data: { ..., 'data-selection-state': selectionState }, ... });
   ```
   NUR die eine Zeile `'data-selection-state': 'selected'` → `selectionState`.

2. **`army-selection.ts:130-133`** — `playerColumn()` Aufruf von `createDetailCard`:
   ```ts
   const selRoster = selectedId !== null ? state.availableRosters.find(r => r.rosterId === selectedId) ?? null : null;
   if (selRoster) {
     const selectionState: 'selected' | 'confirmed' = confirmed ? 'confirmed' : 'selected';
     const card = createDetailCard(selRoster, selectionState);
     card.setAttribute('data-testid', `selected-army-card-${playerId.toLowerCase()}`);
     col.appendChild(card);
   }
   ```
   `confirmed` ist bereits als lokale Variable in `playerColumn()` vorhanden (Z.113: `const confirmed = p1 ? state.ui.confirmedP1 : state.ui.confirmedP2;`).

3. **`army-selection.test.ts`** — NEUE/Verschärfte Test-Assertions (~10 Z zusätzlich):
   - Test nach SELECT_ARMY: `expect(card).toHaveAttribute('data-selection-state', 'selected')`
   - Test nach CONFIRM_ARMY: `expect(card).toHaveAttribute('data-selection-state', 'confirmed')`
   - Test nach EDIT_ARMY: `expect(card).toHaveAttribute('data-selection-state', 'selected')` (Neu-Auswahl)
   - Test nach P2-Confirm (Same-Roster): P1=confirmed, P2=confirmed
   - Test nach P2-Confirm (anderer Roster): P1=confirmed, P2=confirmed

### ALLOWLIST

```
src/ui/army-detail-card.ts
src/ui/army-selection.ts
src/ui/__tests__/army-selection.test.ts
src/ui/__tests__/army-selection-state.test.ts  (NUR wenn army-selection.test.ts ≥200 Z — sonst NICHT anlegen)
```

---

## VALIDIERUNG

- [x] ≤2 Features (1: `data-selection-state` dynamisch aus State ableiten)
- [x] ≤200 Zeilen Output (IST ~177+10=187, Ziel ~185)
- [x] ≤1 Reviewer-Domäne (@code-reviewer — TypeScript/DOM, kein @rule, kein UI-Design, kein CSS)
- [x] Engine/State/UI atomar: 1 Logik-Datei (`army-detail-card.ts`) + 1 UI-Render-Datei (`army-selection.ts`) — beide unter 200, beide UI-DOM (keine Engine/State-Logik), fachliche Kopplung unvermeidbar (Karte kann State nicht selbst lesen)
- [x] @profile: UI_PRODUCT (konsistent mit GATE_PLAN_G2.md)
- [x] Trace-Scope: UI_PRODUCT, nur GAME_VISION §2 Schritt 1 — konsistent mit Profilmatrix
- [x] Baseline komplett (DATEIEN, EXPORTE, NEBENPRODUKTE, AENDERUNGEN, ALLOWLIST)

---

## SPEC_BRIEF-Referenz

- `INTERACTION_BRIEF_G2.md` §DOM-ATTRIBUTE Z.220 — `data-selection-state`: `selected` vor Confirm, `confirmed` nach Confirm
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #1–#3 — State-Übergänge: selected → confirmed
- `INTERACTION_BRIEF_G2.md` §ONE-PAGE §DOM-ATTRIBUTE — `selected-army-card-p1/p2` muss korrekten State zeigen

---

## Test-Szenarien

1. `npm run typecheck` clean (Signatur-Änderung typisiert)
2. `npm test` — ALLE bestehenden Unit-Tests 100% grün (Vitest)
3. `army-selection.test.ts`: Card nach SELECT_ARMY → `data-selection-state="selected"`
4. `army-selection.test.ts`: Card nach CONFIRM_ARMY → `data-selection-state="confirmed"`
5. `army-selection.test.ts`: Change-E2E: EDIT_ARMY → Neu-Auswahl → `data-selection-state="selected"` → Confirm → `"confirmed"`
6. `army-selection.test.ts`: Same-Roster: P1 confirmed + P2 confirmed → beide Karten `data-selection-state="confirmed"`
7. Playwright (nach Server-Start): T7, T16, T19 assertions grün
