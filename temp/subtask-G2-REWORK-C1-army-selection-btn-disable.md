# G2-REWORK-C1: army-selection.ts — btn-start-setup always-disabled status anchor + unit test sync

@gate: G2
@subtask: G2-REWORK-C1
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@rework-cause: @game-designer-Blocker #1 — `btn-start-setup` darf Summary-Popup nicht umgehen; muss nach beiden valid/confirmed Auswahlen disabled bleiben. Focus-/selection marker darf nicht verloren gehen. Bestehende alte Tests synchronisieren.

> **@source:** GATE_PLAN_G2.md §G2-REWORK-C; INTERACTION_BRIEF_G2.md §POPUP-DOM-ATTRIBUTE Z.80 („darf die Summary NICHT umgehen"); INTERACTION_BRIEF_G2.md §P1-/P2-FLOW DOM-ATTRIBUTE („enabled nur bei valid; darf die Summary NICHT umgehen")

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (btn-start-setup immer disabled + bestehenden Unit-Test synchronisieren) | ≤2 | ✅ |
| `src/ui/army-selection.ts` IST | 198 Z | 200 | ✅ |
| `src/ui/army-selection.ts` SOLL | ~195 Z (−3 Z) | 200 | ✅ |
| `src/ui/__tests__/army-selection.test.ts` IST | 199 Z | 200 | ✅ |
| `src/ui/__tests__/army-selection.test.ts` SOLL | ~195 Z (−4 Z) | 200 | ✅ |
| Reviewer-Domänen | 3 (@code-reviewer, @game-designer, @visual-artist) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Source (army-selection.ts) + 1 Test | =1 | ✅ |

---

## ZIEL

1. **btn-start-setup wird IMMER disabled gerendert** — der Summary-Popup-Flow ist der EINZIGE Weg zu START_SETUP. Der Button bleibt als sichtbarer Statusanker erhalten (disabled, opacity 0.5, cursor not-allowed).
2. **Bestehende Unit-Tests synchronisieren** — `army-selection.test.ts` Test 8 erwartet derzeit enabled-Zustand nach beiden confirmed+valid; muss auf disabled umgestellt werden.
3. **Focus-/Selection-Marker UNVERÄNDERT** — `rosterCard()`, `playerIndicator()`, `roster-selection-marker`, `data-selection-state`, `data-selection-marker` bleiben angefasst. NUR `actionArea()` wird geändert.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/ui/army-selection.ts` | AENDERN | 198 → ~195 (−3 Z) |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN | 199 → ~195 (−4 Z) |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/army-selection.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `renderArmySelection(container, state)` | ✅ UNVERÄNDERT — Signatur unverändert |

**Interne Funktionen unverändert:** `rosterCard()`, `playerIndicator()`, `actionArea()`, `validationFeedback()`, `detailsPanel()`, `unitTable()`, `optionRow()`, `commanderLine()`

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Nur bestehende Dateien geändert.

### ERWARTETE AENDERUNGEN

#### 1. `src/ui/army-selection.ts` — `actionArea()` Z.161–164 ERSETZEN

**VORHER (Z.161–164):**
```ts
  const canStart = selectCanStartSetup(state);
  const start = button('btn-start-setup', 'Setup starten', canStart ? { border: `2px solid ${GOLD_HIGHLIGHT}` } : { opacity: '0.5', cursor: 'not-allowed' });
  start.setAttribute('data-validation-status', validation.status);
  if (!canStart) { start.setAttribute('disabled', ''); start.setAttribute('aria-disabled', 'true'); }
```

**NACHHER:**
```ts
  // REWORK-C1: btn-start-setup IMMER disabled — Summary-Popup ist primärer Weg zu START_SETUP.
  // Button bleibt als sichtbarer Statusanker (disabled, opacity 0.5, cursor not-allowed).
  // @source INTERACTION_BRIEF_G2.md §POPUP-DOM-ATTRIBUTE Z.80: „darf die Summary NICHT umgehen"
  const start = button('btn-start-setup', 'Setup starten', { opacity: '0.5', cursor: 'not-allowed' });
  start.setAttribute('data-validation-status', validation.status);
  start.setAttribute('disabled', '');
  start.setAttribute('aria-disabled', 'true');
```

**Hinweise:**
- `const canStart = selectCanStartSetup(state);` ENTFÄLLT (nicht mehr benötigt)
- `selectCanStartSetup`-Import in Z.4 kann erhalten bleiben (wird von `actionArea()` nicht mehr verwendet, aber Import-Bereinigung ist kein Ziel dieser Task Card; tsc prüft ungenutzte Imports nicht)
- KEIN Gold-Border mehr (immer disabled)
- `data-validation-status` bleibt erhalten (für Test-Kompatibilität)

#### 2. `src/ui/__tests__/army-selection.test.ts` — Test 8 Z.157–167 ERSETZEN

**VORHER (Z.157–167):**
```ts
  it('8: Start-Setup disabled+invalid ohne beide, enabled+valid mit beiden', () => {
    const start = render(uiState({ selectedRosterP1: ROSTER_1, armyValidation: INVALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start.hasAttribute('disabled')).toBe(true);
    expect(start.getAttribute('aria-disabled')).toBe('true');
    expect(start.getAttribute('data-validation-status')).toBe('invalid');

    const start2 = render(uiState({ selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true, armyValidation: VALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start2.hasAttribute('disabled')).toBe(false);
    expect(start2.getAttribute('data-validation-status')).toBe('valid');
    expect(start2.style.border).toContain('rgb(212, 160, 23)');
  });
```

**NACHHER:**
```ts
  it('8: btn-start-setup IMMER disabled — Summary-Popup ist primärer Weg zu START_SETUP (REWORK-C1)', () => {
    // invalid state → disabled
    const start = render(uiState({ selectedRosterP1: ROSTER_1, armyValidation: INVALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start.hasAttribute('disabled')).toBe(true);
    expect(start.getAttribute('aria-disabled')).toBe('true');
    expect(start.getAttribute('data-validation-status')).toBe('invalid');

    // valid state mit beiden confirmed → IMMER NOCH disabled (Popup übernimmt)
    // @source INTERACTION_BRIEF_G2.md §POPUP-DOM-ATTRIBUTE Z.80
    const start2 = render(uiState({ selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true, armyValidation: VALID })).querySelector('[data-testid="btn-start-setup"]') as HTMLButtonElement;
    expect(start2.hasAttribute('disabled')).toBe(true);
    expect(start2.getAttribute('aria-disabled')).toBe('true');
    expect(start2.getAttribute('data-validation-status')).toBe('valid');
    // KEIN Gold-Border (immer disabled)
    expect(start2.style.opacity).toBe('0.5');
  });
```

#### 3. `src/ui/__tests__/army-selection-rework.test.ts` — KEINE Änderung

Test Z.58–65 prüft bereits `start.hasAttribute('disabled') === true` (P1 confirmed + P2 selected aber nicht confirmed). Dieser Test bleibt korrekt — der Button ist weiterhin disabled. **KEINE Änderung nötig.**

---

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/ui/army-selection.ts` | AENDERN (NUR `actionArea()` Z.161–164) |
| `src/ui/__tests__/army-selection.test.ts` | AENDERN (NUR Test 8 Z.157–167) |

**NICHT ANFASSEN:**
- `src/main.ts` (341 Z, unverändert)
- `src/state/game-state.ts` (298 Z, unverändert — `selectCanStartSetup` bleibt bestehen für `START_SETUP`-Reducer)
- `src/ui/event-handlers.ts` (146 Z, unverändert — wird in G2-REWORK-C2 behandelt)
- `src/ui/popup-manager.ts` (193 Z, unverändert)
- `src/ui/__tests__/army-selection-rework.test.ts` — KEINE Änderung
- `src/ui/__tests__/popup-manager.test.ts` — KEINE Änderung
- ALLE `tests/visual/*.spec.ts`-Dateien — werden in G2-REWORK-C4 behandelt

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE Z.80: „Start-Bereich data-testid btn-start-setup; darf die Summary NICHT umgehen"
- `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW DOM-ATTRIBUTE: „Start data-testid btn-start-setup; enabled nur bei valid; darf die Summary NICHT umgehen"
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3: Summary-Popup `army-selection-summary` mit `btn-popup-change` + `btn-popup-confirm` — primärer Weg zu START_SETUP
- `GATE_PLAN_G2.md` §G2-REWORK-C: Setup-Handoff-Flow (Option B) via event-handler nach Summary-Confirm
- `specs/04-product/screen-flows.md` §1, §3: App-Flow ARMY-SELECTION → SETUP (nur über Popup-Flow)

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE bestehenden Tests: army-selection.test.ts, army-selection-rework.test.ts, popup-manager.test.ts, main.test.ts)
3. `src/ui/army-selection.ts` ≤200 Z (SOLL: ~195)
4. `src/ui/__tests__/army-selection.test.ts` ≤200 Z (SOLL: ~195)

### Verhaltens-Checks
- btn-start-setup IMMER `disabled` + `aria-disabled="true"` — unabhängig von `selectCanStartSetup`
- btn-start-setup hat `opacity: 0.5` + `cursor: not-allowed`
- `data-validation-status`-Attribut bleibt erhalten (valid/invalid je nach State)
- Kein Gold-Border mehr
- Roster-Cards, Player-Indicators, Selection-Marker UNVERÄNDERT (data-selection-state, data-selection-marker, data-player, data-active-player)
- `army-selection-rework.test.ts` Test Z.58–65 weiterhin grün (disabled-Prüfung unverändert)

### Entkopplungs-Check
- `selectCanStartSetup` wird aus `actionArea()` nicht mehr aufgerufen, aber Funktion + Import bleiben bestehen
- `renderArmySelection`-Signatur unverändert
- Keine neuen Imports in army-selection.ts

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests (100% grün), 200-Zeilen-Limit (army-selection.ts), Immutability, I13 (data-testid unverändert) |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE + §P1-/P2-FLOW DOM-ATTRIBUTE: btn-start-setup darf Summary NICHT umgehen; Focus-/Selection-Marker unverändert; Button bleibt als Statusanker sichtbar |
| @visual-artist | ✅ PFLICHT | DOM-Attribut-Änderung (disabled, opacity, cursor, kein Gold-Border mehr); visuelle Regression gegen `specs/04-product/visual-direction.md` §1 + `visual-semantics.md` §1 |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G2-REWORK-C (Popup-Integration fully wired — `triggerPopupIfNeeded`, `resolvePopupState`, `showPopup`/`closePopup` verfügbar)
- **Parallel:** G2-REWORK-C2 (event-handlers.ts remove dispatch) — unabhängig, beide können parallel laufen
- **Nachfolger:** G2-REWORK-C4 (Playwright Visual Test Sync) — benötigt diese Änderung

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-C1 | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/army-selection.ts` | 198 | ~195 (−3) | 200 | ✅ 97.5% |
| `src/ui/__tests__/army-selection.test.ts` | 199 | ~195 (−4) | 200 | ✅ 97.5% |

---

## DESIGN-NOTIZEN

- **Warum nicht entfernen?** Der Button bleibt als sichtbarer Statusanker — Spieler sehen dass es einen "Setup starten"-Pfad gibt, der aktuell über das Popup geführt wird. Entfernen würde die UI verwaist aussehen lassen.
- **Focus/Selection-Marker:** `rosterCard()` Z.50–84 + `playerIndicator()` Z.41–46 sind NICHT betroffen. Keine Regression.
- **selectCanStartSetup:** Bleibt im State-Layer bestehen — wird weiterhin vom `START_SETUP`-Reducer (game-state.ts Z.170–186) verwendet. Nur das UI verwendet es nicht mehr.
