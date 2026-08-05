# G2-REWORK-C2: event-handlers.ts — Remove btn-start-setup START_SETUP dispatch

@gate: G2
@subtask: G2-REWORK-C2
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@rework-cause: @game-designer-Blocker #3 — `btn-start-setup` darf nicht direkt `START_SETUP` ausführen; Popup Confirm bleibt primärer Weg. Defense-in-Depth: auch wenn Button disabled ist (G2-REWORK-C1), darf der Event-Handler keinen Dispatch-Pfad für diesen Button enthalten.

> **@source:** INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #3–#5 (Summary→setup-handoff→START_SETUP via Popup-Flow); GATE_PLAN_G2.md §G2-REWORK-C (Setup-Handoff-Flow Option B)

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Entfernen des btn-start-setup Dispatch-Case in activateButton) | ≤2 | ✅ |
| `src/ui/event-handlers.ts` IST | 146 Z | 200 | ✅ |
| `src/ui/event-handlers.ts` SOLL | ~145 Z (−1 Z) | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Source (event-handlers.ts) | =1 | ✅ |

---

## ZIEL

1. **`btn-start-setup`-Dispatch-Case ENTFERNEN** — `activateButton()` Z.35 dispatcht derzeit `START_SETUP` wenn TestId `btn-start-setup` ist. Dieser Pfad wird entfernt.
2. **Popup Confirm bleibt primärer Weg** — `START_SETUP` wird ausschliesslich über `btn-popup-ok` im `setup-handoff`-Popup dispatched (Z.45–49). KEIN alternativer Dispatch-Pfad.
3. **Defense-in-Depth** — G2-REWORK-C1 macht btn-start-setup disabled (Browser blockiert Click/Keyboard auf disabled Buttons), aber der Dispatch-Case wird zusätzlich entfernt. Falls der Button jemals wieder enabled würde, würde er NICHT START_SETUP triggern, sondern in den Catch-all `ACTIVATE_CAPABILITY`-Fall fallen (harmloser "Coming Soon"-Toast).

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/ui/event-handlers.ts` | AENDERN | 146 → ~145 (−1 Z) |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/event-handlers.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `attachAllEventHandlers(dispatch, getAppState, selectActivePlayer)` | ✅ UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine. Nur bestehende Datei geändert. Keine neuen Test-Dateien nötig (kein Unit-Test testet diesen Dispatch-Pfad direkt; Playwright-Tests werden in G2-REWORK-C4 behandelt).

### ERWARTETE AENDERUNGEN

#### 1. `src/ui/event-handlers.ts` — Z.35 ENTFERNEN

**VORHER (Z.35 im Kontext Z.33–36):**
```ts
  if (testId === 'btn-confirm-p1') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' }); return; }
  if (testId === 'btn-confirm-p2') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P2' }); return; }
  if (testId === 'btn-start-setup') { dispatch({ type: 'START_SETUP' }); return; }
  // G2-E-REWORK-D: Change → EDIT_ARMY (Reducer setzt confirmedX=false, selectedRosterX=null,
```

**NACHHER:**
```ts
  if (testId === 'btn-confirm-p1') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P1' }); return; }
  if (testId === 'btn-confirm-p2') { dispatch({ type: 'CONFIRM_ARMY', playerId: 'P2' }); return; }
  // G2-REWORK-C2: btn-start-setup-Dispatch ENTFERNT — Summary-Popup ist primärer Weg zu START_SETUP.
  // btn-start-setup ist disabled (G2-REWORK-C1); Defense-in-Depth: kein Dispatch-Pfad.
  // @source INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #3–#5
  // G2-E-REWORK-D: Change → EDIT_ARMY (Reducer setzt confirmedX=false, selectedRosterX=null,
```

**Hinweise:**
- Der entfernte Dispatch-Case wird durch einen Kommentar ersetzt (Dokumentation der Entscheidung)
- Die nachfolgenden Zeilen (btn-change-p1, btn-change-p2, btn-back, popup-buttons) sind NICHT betroffen
- Der Popup-OK-Flow (Z.45–49): `btn-popup-ok` → `getCurrentPopupType() === 'setup-handoff'` → `dispatch START_SETUP` — bleibt UNVERÄNDERT

---

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/ui/event-handlers.ts` | AENDERN (NUR Z.35 entfernen + Kommentar) |

**NICHT ANFASSEN:**
- `src/main.ts` (341 Z, unverändert)
- `src/ui/army-selection.ts` (198 Z, unverändert — wird in G2-REWORK-C1 behandelt)
- `src/ui/popup-manager.ts` (193 Z, unverändert)
- `src/state/game-state.ts` (298 Z, unverändert)
- ALLE Test-Dateien — keine Änderung nötig (kein Unit-Test dispatched über diesen Pfad; Playwright-Tests in G2-REWORK-C4)

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `GATE_PLAN_G2.md` §G2-REWORK-C: Setup-Handoff-Flow (Option B): Summary→Confirm→setup-handoff→OK→START_SETUP. btn-start-setup ist NICHT Teil dieses Flows.
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3–#5: Summary→Confirm→setup-handoff→OK. Kein direkter btn-start-setup-Weg.
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #10–#12: Summary bestätigen → START_SETUP. Kein alternativer Pfad.

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE bestehenden Tests unverändert: kein Unit-Test dispatched über btn-start-setup)
3. `src/ui/event-handlers.ts` ≤200 Z (SOLL: ~145)

### Verhaltens-Checks
- Click auf `btn-start-setup` (falls je enabled) dispatched NICHT `START_SETUP`, sondern fällt in Catch-all `ACTIVATE_CAPABILITY` (harmlos)
- `btn-popup-ok` bei `setup-handoff` dispatched weiterhin START_SETUP (Z.45–49 UNVERÄNDERT)
- Alle anderen Button-Dispatches (btn-confirm-p1, btn-confirm-p2, btn-change-p1/p2, btn-popup-ok, btn-popup-change, btn-popup-confirm, btn-new-game, btn-select-roster-*, btn-back-army-selection) UNVERÄNDERT

### Entkopplungs-Check
- `activateButton`-Signatur unverändert
- `attachAllEventHandlers`-Signatur unverändert
- Keine neuen Imports

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests (100% grün), 200-Zeilen-Limit, keine toten Code-Pfade, Keine zirkulären Imports |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ❌ | Keine UI-Änderung (nur Entfernen eines Dispatch-Pfads; Flow-Änderung wird in C1+C4 geprüft) |
| @visual-artist | ❌ | Keine DOM/CSS-Änderung |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G2-REWORK-A (event-handlers.ts wurde extrahiert); G2-REWORK-B (popup-manager.ts verfügbar für `showPopup`/`closePopup`/`getCurrentPopupType` Import in Z.8)
- **Parallel:** G2-REWORK-C1 (army-selection.ts btn-disable) — unabhängig, beide können parallel laufen
- **Nachfolger:** G2-REWORK-C4 (Playwright Visual Test Sync) — benötigt diese Änderung

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-C2 | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/event-handlers.ts` | 146 | ~145 (−1) | 200 | ✅ 72.5% |

---

## DESIGN-NOTIZEN

- **Warum Defense-in-Depth?** Browser blockieren Klicks auf `disabled`-Buttons, aber `dispatch` könnte auch programmatisch aufgerufen werden. Die Entfernung stellt sicher, dass `btn-start-setup` NIE `START_SETUP` auslösen kann — unabhängig vom disabled-Status des DOM-Elements.
- **Catch-all-Fall:** Falls btn-start-setup jemals ohne disabled gerendert wird, fällt der Klick in `dispatch({ type: 'ACTIVATE_CAPABILITY', capability: 'btn-start-setup' })` → Toast "Coming Soon". Kein State-Wechsel. Sicherer Failover.
- **Popup-Flow unverändert:** `btn-popup-ok` + `setup-handoff` → `START_SETUP` (Z.45–49) bleibt der EINZIGE Dispatch-Pfad für START_SETUP aus dem UI.
