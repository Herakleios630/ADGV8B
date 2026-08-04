# G2-REWORK-C3: popup-manager.ts — Dynamic summary (real points/corps) + focus return to active button

@gate: G2
@subtask: G2-REWORK-C3
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@rework-cause: @game-designer-Blocker #2 — Summary message/summaryP1/P2 müssen Punkte und Corps dynamisch aus echten ausgewählten Roster lesen (nicht hartcodierte 200/3); P1/P2 OK muss Fokus nachvollziehbar auf aktiven Auswahlbutton zurückführen, nicht auf veraltetes entferntes Element. `setup-handoff`/Summary-Flow unverändert.

> **@source:** INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #3 („Echte P1/P2-Roster-Namen, 200 Punkte, 3 Corps" — Werte aus Roster-Daten); INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #2 + #5 („Fokus auf P1-Auswahl" / „Fokus auf P2-Auswahl"); specs/04-product/accessibility.md §1.3 (Fokus-Management)

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (dynamische Summary-Werte + Fokus-Rückkehr-Fix) | ≤2 | ✅ |
| `src/ui/popup-manager.ts` IST | 193 Z | 200 | ✅ |
| `src/ui/popup-manager.ts` SOLL | ~198 Z (+5 Z) | 200 | ✅ |
| `src/ui/__tests__/popup-manager.test.ts` IST | 173 Z | 200 | ✅ |
| `src/ui/__tests__/popup-manager.test.ts` SOLL | ~178 Z (+5 Z) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Source (popup-manager.ts) + 1 Test | =1 | ✅ |

---

## ZIEL

1. **Dynamische Summary-Werte** — `resolvePopupState()` liest `roster.points` und `roster.corps.length` aus den echten Roster-Daten statt hardcodiert "200 Punkte, 3 Corps" zu schreiben.
2. **Fokus-Rückkehr auf aktiven Auswahlbutton** — `closePopup()` fokussiert nach dem Schliessen auf den ersten sichtbaren `btn-select-roster-*`-Button (oder Screen-Container als Fallback), NICHT auf das potenziell veraltete `triggerElement` (das zum Zeitpunkt des Popup-Öffnens aktiv war und inzwischen entfernt sein könnte).
3. **`setup-handoff`/Summary-Flow UNVERÄNDERT** — Keine Änderung am Flow: Summary→Confirm→setup-handoff→OK→START_SETUP.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/ui/popup-manager.ts` | AENDERN | 193 → ~198 (+5 Z) |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN | 173 → ~178 (+5 Z) |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/popup-manager.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `showPopup(config)` | ✅ ERWEITERT (focus return geändert in closePopup) |
| `closePopup()` | ✅ ERWEITERT (Fokus-Logik ersetzt) |
| `resolvePopupState(state)` | ✅ ERWEITERT (dynamische Werte) |
| `isPopupOpen()` | ✅ UNVERÄNDERT |
| `getCurrentPopupType()` | ✅ UNVERÄNDERT |
| `PopupType`, `PopupConfig` (Types) | ✅ UNVERÄNDERT |

### ERLAUBTE NEBENPRODUKTE

Keine neuen Dateien. Nur bestehende Dateien geändert.

### ERWARTETE AENDERUNGEN

#### 1. `src/ui/popup-manager.ts` — `resolvePopupState()` Z.68–78: Dynamische Punkte/Corps

**VORHER (Z.67–78):**
```ts
    if (armyValidation.status === 'valid') {
      const p1Name = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP1)?.armyName ?? '?';
      const p2Name = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP2)?.armyName ?? '?';
      return {
        type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
        message: `${p1Name} — 200 Punkte, 3 Corps | ${p2Name} — 200 Punkte, 3 Corps`,
        buttons: ['change', 'confirm'],
        summaryP1: `${p1Name} — 200 Punkte, 3 Corps`,
        summaryP2: `${p2Name} — 200 Punkte, 3 Corps`,
      };
    }
```

**NACHHER:**
```ts
    if (armyValidation.status === 'valid') {
      const p1Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP1);
      const p2Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP2);
      const p1Name = p1Roster?.armyName ?? '?';
      const p2Name = p2Roster?.armyName ?? '?';
      // REWORK-C3: Punkte und Corps DYNAMISCH aus echten Roster-Daten lesen (nicht hartcodiert 200/3).
      // @source INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #3 | @game-designer-Blocker #2
      const p1Pts = p1Roster?.points ?? 0;
      const p2Pts = p2Roster?.points ?? 0;
      const p1Corps = p1Roster?.corps.length ?? 0;
      const p2Corps = p2Roster?.corps.length ?? 0;
      const p1Summary = `${p1Name} — ${p1Pts} Punkte, ${p1Corps} Corps`;
      const p2Summary = `${p2Name} — ${p2Pts} Punkte, ${p2Corps} Corps`;
      return {
        type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
        message: `${p1Summary} | ${p2Summary}`,
        buttons: ['change', 'confirm'],
        summaryP1: p1Summary,
        summaryP2: p2Summary,
      };
    }
```

#### 2. `src/ui/popup-manager.ts` — `closePopup()` Z.172–178: Fokus-Rückkehr auf aktiven Button

**VORHER (Z.172–178):**
```ts
export function closePopup(): void {
  if (!currentPopup) return;
  currentPopup.element.remove();
  document.querySelector(SCREEN_SELECTOR)?.removeAttribute('inert');
  if (currentPopup.triggerElement instanceof HTMLElement) currentPopup.triggerElement.focus();
  currentPopup = null;
}
```

**NACHHER:**
```ts
export function closePopup(): void {
  if (!currentPopup) return;
  currentPopup.element.remove();
  // REWORK-C3: Fokus-Rückkehr auf AKTIVEN Auswahlbutton statt potenziell veraltetem triggerElement.
  // triggerElement (document.activeElement zum Zeitpunkt des showPopup-Aufrufs) kann
  // inzwischen entfernt sein (z.B. btn-confirm-p1 nach P1-Confirm → Re-Render).
  // Stattdessen: ersten sichtbaren btn-select-roster-* fokussieren, oder Screen-Container.
  // @source specs/04-product/accessibility.md §1.3 | @game-designer-Blocker #2
  const screen = document.querySelector(SCREEN_SELECTOR);
  if (screen) {
    screen.removeAttribute('inert');
    const activeBtn = screen.querySelector('[data-testid^="btn-select-roster-"]:not([style*="display: none"])') as HTMLElement | null;
    if (activeBtn) activeBtn.focus();
    else screen.focus();
  } else {
    // Fallback: inert auf beliebigem Screen entfernen (robust bei Screen-Wechsel)
    document.querySelector(SCREEN_SELECTOR)?.removeAttribute('inert');
  }
  currentPopup = null;
}
```

**Hinweise zum Fokus-Fix:**
- `SCREEN_SELECTOR = '[data-screen="army-selection"]'` (Z.28) — der Fix sucht zuerst diesen Container
- `[data-testid^="btn-select-roster-"]:not([style*="display: none"])` — findet den ersten sichtbaren Roster-Auswahlbutton
  - Nach P1-Confirm: P1's Select-Buttons sind `display:none`, P2's sind sichtbar → Fokus auf P2-Auswahl ✅
  - Nach P2-Guidance-OK: P2's Select-Buttons sind sichtbar → Fokus auf P2-Auswahl ✅
  - Nach Summary-Change: beide confirmed, Select-Buttons sind `display:none` → fokussiert Screen-Container
- `setup-handoff`-OK: `closePopup()` wird gefolgt von `dispatch START_SETUP` → Screen wechselt zu `setup` → Screen-Container existiert nicht mehr → `else`-Zweig (safe)
- `currentPopup.triggerElement` wird weiterhin in `showPopup()` Z.93 gespeichert (für Abwärtskompatibilität), aber nicht mehr in `closePopup()` verwendet

#### 3. `src/ui/__tests__/popup-manager.test.ts` — Test 8 Z.96–108: Erwartungswerte aktualisieren

Die Mock-Roster-Funktion `roster()` (Z.13–20) hat `corps: []` (leeres Array) und `points: 200`. Nach der dynamischen Änderung erwartet der Test `0 Corps` statt `3 Corps`.

**VORHER (Z.96–108):**
```ts
  it('8: resolvePopupState — beide confirmed + valid → summary mit echten Namen', () => {
    const config = resolvePopupState(stateWith({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true,
      armyValidation: { status: 'valid', diagnostics: [] },
    }));
    expect(config?.type).toBe('army-selection-summary');
    expect(config?.message).not.toBe('');
    expect(config?.message).toContain('Assyrian Army — 200 Punkte, 3 Corps');
    expect(config?.message).toContain('Bedouin Army — 200 Punkte, 3 Corps');
    expect(config?.message).toContain(' | ');
    expect(config?.summaryP1).toBe('Assyrian Army — 200 Punkte, 3 Corps');
    expect(config?.summaryP2).toBe('Bedouin Army — 200 Punkte, 3 Corps');
  });
```

**NACHHER:**
```ts
  it('8: resolvePopupState — beide confirmed + valid → summary mit dynamischen Punkten/Corps (REWORK-C3)', () => {
    const config = resolvePopupState(stateWith({
      selectedRosterP1: ROSTER_1, selectedRosterP2: ROSTER_2, confirmedP1: true, confirmedP2: true,
      armyValidation: { status: 'valid', diagnostics: [] },
    }));
    expect(config?.type).toBe('army-selection-summary');
    // REWORK-C3: Punkte und Corps aus echten Roster-Daten (mock: points=200, corps=[])
    expect(config?.message).not.toBe('');
    expect(config?.message).toContain('Assyrian Army — 200 Punkte, 0 Corps');
    expect(config?.message).toContain('Bedouin Army — 200 Punkte, 0 Corps');
    expect(config?.message).toContain(' | ');
    expect(config?.summaryP1).toBe('Assyrian Army — 200 Punkte, 0 Corps');
    expect(config?.summaryP2).toBe('Bedouin Army — 200 Punkte, 0 Corps');
  });
```

#### 4. `src/ui/__tests__/popup-manager.test.ts` — Test 11 Z.125–140: Erwartungswerte aktualisieren

**VORHER (Z.125–140):**
```ts
  it('11: Summary-Popup rendert army-summary-p1/p2 + nicht-leere popup-message (A11y)', () => {
    mountScreen();
    showPopup({
      type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
      message: 'Assyrian Army — 200 Punkte, 3 Corps | Bedouin Army — 200 Punkte, 3 Corps',
      buttons: ['change', 'confirm'],
      summaryP1: 'Assyrian Army — 200 Punkte, 3 Corps', summaryP2: 'Bedouin Army — 200 Punkte, 3 Corps',
    });
    expect(document.querySelector('[data-testid="army-summary-p1"]')?.textContent).toBe('Assyrian Army — 200 Punkte, 3 Corps');
    expect(document.querySelector('[data-testid="army-summary-p2"]')?.textContent).toBe('Bedouin Army — 200 Punkte, 3 Corps');
    const msg = document.querySelector('[id^="popup-message-"]')?.textContent ?? '';
    expect(msg).toContain('Assyrian Army');
    expect(msg).toContain('Bedouin Army');
    expect(msg).toContain('200 Punkte, 3 Corps');
  });
```

**NACHHER:**
```ts
  it('11: Summary-Popup rendert army-summary-p1/p2 + nicht-leere popup-message (A11y, REWORK-C3)', () => {
    mountScreen();
    // REWORK-C3: Dynamische Werte aus echten Roster-Daten. Mock-Parameter für diesen Test
    // sind explizit gesetzt (nicht aus resolvePopupState), daher Werte hier unverändert test-bar.
    showPopup({
      type: 'army-selection-summary', title: 'Armee-Zusammenfassung',
      message: 'Assyrian Army — 200 Punkte, 0 Corps | Bedouin Army — 200 Punkte, 0 Corps',
      buttons: ['change', 'confirm'],
      summaryP1: 'Assyrian Army — 200 Punkte, 0 Corps', summaryP2: 'Bedouin Army — 200 Punkte, 0 Corps',
    });
    expect(document.querySelector('[data-testid="army-summary-p1"]')?.textContent).toBe('Assyrian Army — 200 Punkte, 0 Corps');
    expect(document.querySelector('[data-testid="army-summary-p2"]')?.textContent).toBe('Bedouin Army — 200 Punkte, 0 Corps');
    const msg = document.querySelector('[id^="popup-message-"]')?.textContent ?? '';
    expect(msg).toContain('Assyrian Army');
    expect(msg).toContain('Bedouin Army');
    expect(msg).toContain('200 Punkte');
    expect(msg).toContain('0 Corps');
  });
```

**Hinweis zu Test 11:** Dieser Test ruft `showPopup()` DIREKT mit expliziten Parametern auf (nicht via `resolvePopupState`). Die Parameter werden aktualisiert um konsistent mit dem neuen dynamischen Format zu sein (0 Corps aus Mock-Roster). Der Test prüft weiterhin dass summaryP1/summaryP2 korrekt gerendert werden.

---

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/ui/popup-manager.ts` | AENDERN (NUR `resolvePopupState` Z.68–78 + `closePopup` Z.172–178) |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN (NUR Test 8 Z.96–108 + Test 11 Z.125–140) |

**NICHT ANFASSEN:**
- `src/main.ts` (341 Z, unverändert)
- `src/ui/army-selection.ts` (198 Z, unverändert)
- `src/ui/event-handlers.ts` (146 Z, unverändert)
- `src/state/game-state.ts` (298 Z, unverändert)
- ALLE `tests/visual/*.spec.ts`-Dateien — werden in G2-REWORK-C4 behandelt

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3: „Echte P1/P2-Roster-Namen, 200 Punkte, 3 Corps" — dynamisch aus `roster.points` / `roster.corps.length`
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #2: „Fokus auf P1-Auswahl" nach P1-Guidance-OK
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #5: „Fokus auf P2-Auswahl" nach P2-Guidance-OK
- `specs/04-product/accessibility.md` §1.3: „Fokus kehrt nach Schließen zum auslösenden Element zurück" — präzisiert: zum AKTIVEN Auswahlbutton, nicht zum veralteten Trigger
- `GATE_PLAN_G2.md` §G2-REWORK-C: Setup-Handoff-Flow (Option B) UNVERÄNDERT

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE bestehenden Tests: popup-manager.test.ts, army-selection.test.ts, army-selection-rework.test.ts)
3. `src/ui/popup-manager.ts` ≤200 Z (SOLL: ~198)
4. `src/ui/__tests__/popup-manager.test.ts` ≤200 Z (SOLL: ~178)

### Verhaltens-Checks
- **Dynamische Summary:** `resolvePopupState` mit Roster (points=200, corps.length=3) → summaryP1 = "Assyrian Army — 200 Punkte, 3 Corps"
- **Dynamische Summary:** `resolvePopupState` mit Roster (points=150, corps.length=2) → summaryP1 = "Army X — 150 Punkte, 2 Corps"
- **Fokus nach P1-Guidance-OK:** `closePopup()` nach `army-selection-p1` → Fokus auf ersten sichtbaren `btn-select-roster-*` (P1's Auswahlbuttons)
- **Fokus nach P2-Guidance-OK:** `closePopup()` nach `army-selection-p2` → Fokus auf ersten sichtbaren `btn-select-roster-*` (P2's Auswahlbuttons, P1's sind hidden)
- **Fokus nach Summary-Change:** `closePopup()` nach `army-selection-summary` (via btn-popup-change) → beide confirmed → keine sichtbaren Select-Buttons → Fokus auf Screen-Container
- **Fokus nach setup-handoff:** `closePopup()` gefolgt von `dispatch START_SETUP` → Screen wechselt → `else`-Zweig (robust)
- **13 bestehende Unit-Tests** im popup-manager.test.ts weiterhin grün (mit aktualisierten Erwartungswerten)

### Entkopplungs-Check
- `resolvePopupState` bleibt pure function
- `closePopup`-Signatur unverändert
- `showPopup`-Signatur unverändert (speichert weiterhin triggerElement für Abwärtskompatibilität)
- Keine neuen Imports

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests (100% grün), 200-Zeilen-Limit, Immutability, keine toten Code-Pfade, I13 (data-testid unverändert) |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #3: dynamische Punkte/Corps in Summary; Fokus-Rückkehr auf AKTIVEN Button (nicht veraltetes Element); `setup-handoff`/Summary-Flow unverändert |
| @visual-artist | ❌ | Keine neuen DOM/CSS-Strukturen (nur Werte in bestehenden Elementen + Fokus-Logik) |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G2-REWORK-B (popup-manager.ts erstellt); G2-REWORK-C (Popup-Integration wired)
- **Parallel:** G2-REWORK-C1 (army-selection.ts), G2-REWORK-C2 (event-handlers.ts) — unabhängig, alle drei können parallel laufen
- **Nachfolger:** G2-REWORK-C4 (Playwright Visual Test Sync) — benötigt diese Änderung

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-C3 | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/popup-manager.ts` | 193 | ~198 (+5) | 200 | ✅ 99% — KRITISCH knapp |
| `src/ui/__tests__/popup-manager.test.ts` | 173 | ~178 (+5) | 200 | ✅ 89% |

---

## DESIGN-NOTIZEN

- **Dynamische Werte:** `roster.points` und `roster.corps.length` sind Teil des `PrebuiltRoster`-Contracts (domain/types.ts). Alle 6 Prebuilt-Roster haben `points: 200` und `corps.length: 3` — aber die UI soll trotzdem die echten Werte anzeigen, für den Fall dass zukünftige Roster abweichen.
- **Fokus-Fix ohne `triggerElement`:** Das gespeicherte `triggerElement` (Z.93: `document.activeElement`) kann zwischen Popup-Öffnen und -Schliessen stale werden (Re-Render entfernt Buttons). Der neue Ansatz sucht LIVE den ersten sichtbaren Auswahlbutton.
- **`setup-handoff`-Flow UNVERÄNDERT:** Der Fokus-Fix betrifft nur `closePopup()`. `showPopup()` und der event-handler-gesteuerte setup-handoff-Flow (G2-REWORK-C Option B) bleiben unverändert.
- **A11y:** Der Screen-Container-Fallback stellt sicher, dass nach Popup-Schliessen IMMER ein fokussierbares Element existiert (kein Fokus-Verlust).
