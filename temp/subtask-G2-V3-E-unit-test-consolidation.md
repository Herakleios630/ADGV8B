@gate: G2
@subtask: G2-V3-E
@profile: UI_PRODUCT
@version: 1
@generated: 2026-08-04
@dependencies: G2-V3-B (neues UI-Layout), G2-V3-C (Integration)
@reviewers: @code-reviewer

# Task Card: G2-V3-E — Unit-Test-Konsolidierung

> **Popup-Manager, DateCondition, Fokus-Tests auf v3-Kompatibilität prüfen.**
> Minimale Anpassungen. KEINE neuen Testdateien. 100% grün.

---

## ERWARTETE DATEIEN

| Datei | Aktion | IST-Zeilen | Limit | Ziel-Zeilen |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN | 198 | 200 | ~200 |
| `src/ui/__tests__/army-selection-datecondition.test.ts` | AENDERN | 71 | 200 | ~75 |
| `src/ui/__tests__/popup-focus.test.ts` | **UNVERÄNDERT** | 126 | 200 | 126 |
| `src/ui/__tests__/army-selection-rework.test.ts` | **BEREITS IN B** | ~70 | 200 | ~70 |

## ERWARTETE EXPORTE/SCHLUESSEL

### `src/ui/__tests__/popup-manager.test.ts` (~200 Z, +2 Z)
- **Test 15 (Entkopplung):** `renderArmySelection(container, state)` mit neuer One-Page-Implementierung aufrufen → spy auf resolvePopupState → `expect(spy).not.toHaveBeenCalled()`
  - **Achtung:** Der Spy muss auf das Modul `../popup-manager` gesetzt werden. `renderArmySelection` ist jetzt `renderOnePageLayout`-basiert und ruft resolvePopupState NICHT auf.
- **Test 16 (Entkopplung):** `expect(container.querySelector('[data-testid="modal-army-guidance"]')).toBeNull()`
- **Tests 1–14:** resolvePopupState, showPopup, closePopup, Z-Index, inert, getCurrentPopupType — alle unverändert und müssen 100% grün bleiben

### `src/ui/__tests__/army-selection-datecondition.test.ts` (~75 Z, +4 Z)
- **Roster-Auswahl über neue Selectoren:** Statt `btn-select-roster-{id}` → `period-select-p1` + `army-roster-select-p1` verwenden
- **dateCondition-Trace:** In Detailkarte `selected-army-card-p1` prüfen (statt altem `detailsPanel`-Container)
- **Assertions erhalten:** `data-option-date`, `data-option-mode`, `data-option-source-type`, `data-option-target-type`, `data-option-applied`, `data-option-max`, `data-option-delta`
- **Test-Struktur:**
  1. State mit geladenen Rostern erstellen
  2. renderArmySelection(container, state) aufrufen
  3. SELECT_PERIOD + SELECT_ARMY dispatch (oder direkt filterPeriodP1/selectedRosterP1 im State setzen)
  4. Detailkarte `selected-army-card-p1` abfragen
  5. dateCondition-Attribute prüfen

### `src/ui/__tests__/popup-focus.test.ts` — **UNVERÄNDERT** (126 Z)
- `resolveScreenFocusTarget`, `restoreFocusAfterPopup`, `focusCurrentScreen` sind screen-agnostisch
- Benötigen KEINE v3-Änderung
- Müssen weiterhin 100% grün sein

### `src/ui/__tests__/army-selection-rework.test.ts` — **BEREITS IN B UMGESCHRIEBEN**
- Wird in Subtask G2-V3-B auf ~70 Z umgeschrieben (T13–T15: Spiegelmatch, Confirm-Pflicht, Change-E2E)
- In Subtask E NUR prüfen: 100% grün (kein eigener Rewrite)

## ERLAUBTE NEBENPRODUKTE
- Keine

## ERWARTETE AENDERUNGEN
1. **Alle bestehenden Unit-Tests 100% grün**: Popup-Entkopplung bestätigt, DateCondition-Trace auf neuer Detailkarte, Fokus screen-agnostisch erhalten

## ALLOWLIST
```
src/ui/__tests__/popup-manager.test.ts
src/ui/__tests__/army-selection-datecondition.test.ts
src/ui/__tests__/popup-focus.test.ts
```
> `popup-focus.test.ts` ist UNVERÄNDERT (0 Zeilen) — in Allowlist für den Fall dass ein Import-Pfad aktualisiert werden muss.
> `army-selection-rework.test.ts` wurde bereits in B umgeschrieben — hier NUR `npm test`-Grünprüfung, kein eigener Rewrite.

## SPEC_BRIEF-Referenzen
- `SPEC_BRIEF_G2.md` §G2-V3-E (vollständige Spec)
- `INTERACTION_BRIEF_G2.md` §POPUP-SPEZIFIKATION — resolvePopupState unverändert, Popup-Typen unverändert
- `INTERACTION_BRIEF_G2.md` §DESIGN / ACCESSIBILITY — Fokus, aria-live, Keyboard
- Bestehende Testdateien (IST-Code) als Referenz

## TEST-SZENARIEN
```bash
npm run typecheck   # clean
npm test            # 100% grün — alle 6 UI-Testdateien
```
- popup-manager.test.ts: 16 Tests (1–14 unverändert + 15–16 Entkopplung mit v3-UI)
- army-selection-datecondition.test.ts: alle Assertions erhalten, Selectoren aktualisiert
- popup-focus.test.ts: unverändert, 100% grün
- army-selection-rework.test.ts: bereits in B umgeschrieben, 100% grün
- army-selection.test.ts: bereits in B umgeschrieben, 100% grün

## REVIEWER-BEGRUENDUNG
- **@code-reviewer**: tsc, vitest 100% grün, 200-Zeilen-Limit, keine zirkulären Imports
- **@game-designer**: NEIN — keine neuen UI-Elemente (nur Test-Updates)
- **@visual-artist**: NEIN — kein DOM/CSS-Change
- **@rules-reviewer**: NEIN — keine @rule factIds

## 24GB-VRAM-CHECK
- Kontext: ~3K Token (bestehende Testdateien + Specs lesen)
- Output: ~10 Zeilen Änderungen (popup-manager.test.ts +2, datecondition.test.ts +4) ✅
- Features: 1 (Unit-Tests 100% grün) ✅
- Kein Splitting nötig ✅
