@gate: G2
@subtask: G2-V5-E3
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V5-B (UI-Layout + Fokus), G2-V5-C (Integration)
@reviewers: @code-reviewer

# Task Card: G2-V5-E3 — Unit Tests: Rework + Popup-Unchanged-Verify

> **Rework-Tests auf Dreistufen umstellen. Popup-Manager- und Popup-Fokus-Tests UNVERAENDERT bestätigt.**
> 100% grün. Popup-Manager (200 Z) und Popup-Fokus (174 Z) sind Verify-Only — KEINE Änderungen.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/__tests__/army-selection-rework.test.ts` | AENDERN | 62 | 200 | ~75 |
| `src/ui/__tests__/popup-manager.test.ts` | **UNVERÄNDERT** | 200 | 200 | 200 |
| `src/ui/__tests__/popup-focus.test.ts` | **UNVERÄNDERT** | 174 | 200 | 174 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/__tests__/army-selection-rework.test.ts` (AENDERN, 62→~75 Z)

**ENTFERNEN:** V3-Year-basierte Rework-Tests (Zweistufen-Auswahl ohne SubPeriod)

**NEU/ANGEPSST (Dreistufen):**
- **Spiegelmatch über Dreistufen:** P1 wählt `period-select-p1='Ancient Period'` → `subperiod-select-p1='Sumer & Babylon'` → `army-roster-select-p1=ASSYRIAN` → Confirm. P2 wählt dieselbe Dreistufen-Kombination → beide Detailkarten zeigen Assyrian → Summary → OK
- **Confirm-Pflicht mit SubPeriod-Step:** Nur P1 confirmed (Period→SubPeriod→Roster→Confirm) → Popup `army-selection-p2` (KEIN Summary); P2 muss ebenfalls Dreistufen-Auswahl durchlaufen und confirmen
- **Change nach Summary via Dreistufen:** Beide confirmed → Summary → `btn-popup-change` → P1 ändert über Dreistufen: neue Period/SubPeriod/Roster-Kombination wählen → erneut confirmen
- **P1 read-only nach Confirm:** P1's Dropdowns sind disabled nach Confirm; P2's Dropdowns aktiv

### `src/ui/__tests__/popup-manager.test.ts` — **KEINE Änderung** (200 Z)

**Verify-Only — alle 16 Tests müssen 100% grün bleiben:**
- `resolvePopupState` liest `selectedRosterP1/P2`, `confirmedP1/P2`, `currentScreen`, `armyValidation` — alle Felder im v5-State unverändert vorhanden
- Popup-Typen (`army-selection-p1`, `army-selection-p2`, `army-selection-summary`, `army-validation-error`, `setup-handoff`) unverändert
- `showPopup`, `closePopup`, Z-Index, inert, `getCurrentPopupType` — unverändert
- **Test 15 (Entkopplung):** Spy auf `resolvePopupState` — `renderArmySelection` ruft resolvePopupState NICHT auf
- **Test 16 (Entkopplung):** `expect(container.querySelector('[data-testid="modal-army-guidance"]')).toBeNull()`

### `src/ui/__tests__/popup-focus.test.ts` — **KEINE Änderung** (174 Z)

**Verify-Only — screen-agnostisch:**
- `resolveScreenFocusTarget`, `restoreFocusAfterPopup`, `focusCurrentScreen` sind screen-agnostisch
- Benötigen KEINE v5-Änderung
- Müssen weiterhin 100% grün sein
- **Hinweis:** Die v5-Prioritäts-Erweiterung (`subperiod-select` in Fokus-Liste) wurde in G2-V5-B (popup-focus.ts) implementiert. Diese Testdatei testet die screen-agnostischen Funktionen — keine neuen Tests nötig.

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **Rework-Tests Dreistufen + Popup-Unchanged-Verify**: Spiegelmatch, Confirm, Change via Dreistufen (Period→SubPeriod→Roster); popup-manager/popup-focus Tests UNVERAENDERT bestätigt grün (16 + screen-agnostisch)

## ALLOWLIST
```
src/ui/__tests__/army-selection-rework.test.ts
src/ui/__tests__/popup-manager.test.ts
src/ui/__tests__/popup-focus.test.ts
```
> `popup-manager.test.ts` und `popup-focus.test.ts` sind UNVERÄNDERT (0 Zeilen) — in Allowlist für den Fall dass ein Import-Pfad aktualisiert werden muss.

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V5-E3 (vollständige Spec + Test-Updates)
- `INTERACTION_BRIEF_G2.md` §THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (UI-FLOW, ZUSTÄNDE)
- `INTERACTION_BRIEF_G2.md` §POPUP-SPEZIFIKATION — resolvePopupState unverändert, Popup-Typen unverändert
- Bestehende Testdateien (IST-Code) als Referenz

## DESIGN-ENTSCHEIDUNGEN
- **Nur eine Datei aktiv ändern:** `army-selection-rework.test.ts` wird auf Dreistufen umgestellt (62→~75 Z, +13 Z). Die anderen beiden Dateien sind Verify-Only.
- **Popup-Manager unverändert:** `resolvePopupState` liest `selectedRosterP1/P2`, `confirmedP1/P2`, `currentScreen`, `armyValidation` — alle Felder im v5-State unverändert vorhanden. SELECT_ARMY setzt `selectedRoster` wie bisher (aus Roster-Dropdown statt Card-Klick).
- **Popup-Fokus screen-agnostisch:** `findFocusTarget`, `restoreFocusAfterPopup`, `focusCurrentScreen` testen keine konkreten data-testid-Werte — daher keine v5-Änderung nötig.

## TEST-SZENARIEN
```bash
npm run typecheck   # clean
npm test            # 100% grün — alle 3 Testdateien
```
- `army-selection-rework.test.ts`: ~3–4 Dreistufen-Tests (Spiegelmatch, Confirm-Pflicht, Change-E2E, P1-read-only)
- `popup-manager.test.ts`: 16 Tests UNVERÄNDERT, 100% grün
- `popup-focus.test.ts`: screen-agnostische Tests UNVERÄNDERT, 100% grün

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, vitest 100% grün, 200-Zeilen-Limit, keine zirkulären Imports
- **@rules-reviewer**: NEIN — keine @rule factIds
- **@game-designer**: NEIN — reine Test-Updates (kein neuer UI-Code)
- **@visual-artist**: NEIN — kein DOM/CSS-Change

## 24GB-VRAM-CHECK
- Kontext: ~4K Token (SPEC_BRIEF §E3 + INTERACTION_BRIEF §THREE-LEVEL ZUSTÄNDE + §POPUP + bestehende Testdateien lesen)
- Output: ~13 Zeilen (rework.test.ts +13 Z; popup-manager.test.ts 0 Z; popup-focus.test.ts 0 Z) ✅
- Features: 1 (Rework-Dreistufen + Popup-Verify) — Regression-Verify, Limit 2 ✅
- Kein Splitting nötig ✅
