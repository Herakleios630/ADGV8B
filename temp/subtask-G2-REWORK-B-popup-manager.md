# G2-REWORK-B: Popup-DOM-Manager (Modal-System + Pure-Resolver)

@gate: G2
@subtask: G2-REWORK-B
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-04
@rework-cause: Kein Popup-/Modal-System vorhanden. INTERACTION_BRIEF_G2.md v2 definiert 5 Popup-Zustände mit spezifischen DOM-Attributen (data-popup-type, role=dialog, aria-modal). Benötigt: DOM-basiertes Modal-System + Pure-Function-Resolver `resolvePopupState`. Transienter UI-State (KEIN Canonical State, KEIN G3-State).

> **@source:** GATE_PLAN_G2.md §G2-REWORK-B; SPEC_BRIEF_G2.md §G2-REWORK-B; INTERACTION_BRIEF_G2.md §POPUP-SPEZIFIKATION (gesamte Sektion)

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 2 (Modal-Rendering + Focus-Trapping/Keyboard) | ≤2 | ✅ |
| `src/ui/popup-manager.ts` | ~195 Z (NEU) | 200 | ✅ |
| `src/ui/__tests__/popup-manager.test.ts` | ~90 Z (NEU) | 200 | ✅ |
| Reviewer-Domänen | 3 (@code-reviewer, @game-designer, @visual-artist) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Datei (popup-manager.ts) | =1 | ✅ |

---

## ZIEL

1. **Popup-DOM-Manager:** `showPopup(config)` rendert blockierendes Modal ins DOM (z-index: 100). `closePopup()` entfernt es. Screen-Container wird via `inert`-Attribut deaktiviert.
2. **Pure-Resolver:** `resolvePopupState(state: AppState): PopupConfig | null` leitet Popup-Typ + Inhalt aus existierendem Canonical State ab. **Gibt NIE `setup-handoff` zurück** (setup-handoff = transient, nur via event-handler nach Summary-Confirm).
3. **Focus-Trapping + Keyboard:** Escape=OK, Tab zirkuliert, Enter/Space=aktiver Button, Fokus-Rückkehr nach close. `aria-modal`, `aria-labelledby`, `aria-describedby`.
4. **Test-Export:** `window.__popupManager__ = { showPopup }` für Playwright-Tests (G2-REWORK-D).

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen |
|-------|--------|:---:|
| `src/ui/popup-manager.ts` | NEU | ~195 |
| `src/ui/__tests__/popup-manager.test.ts` | NEU | ~90 |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/popup-manager.ts` — Exportierte API:**

| Export | Signatur | Beschreibung |
|--------|----------|-------------|
| `PopupType` | `'army-selection-p1' \| 'army-selection-p2' \| 'army-selection-summary' \| 'army-validation-error' \| 'setup-handoff'` | Union-Type der 5 Popup-Zustände |
| `PopupConfig` | `{ type: PopupType; title: string; message: string; buttons: ('ok' \| 'change' \| 'confirm')[]; summaryP1?: string; summaryP2?: string; diagnostics?: readonly string[]; }` | Konfigurations-Interface für showPopup |
| `showPopup(config)` | `(config: PopupConfig) => void` | Erstellt/zeigt Modal-DOM, setzt `inert` auf Screen-Container |
| `closePopup()` | `() => void` | Entfernt Modal aus DOM, entfernt `inert`, stellt Fokus wieder her |
| `isPopupOpen()` | `() => boolean` | Prüft ob aktuell ein Popup offen ist |
| `getCurrentPopupType()` | `() => PopupType \| null` | Aktueller Popup-Typ (für Dedup in G2-REWORK-C) |
| `resolvePopupState(state)` | `(state: AppState) => PopupConfig \| null` | **Pure function.** State → PopupConfig. Gibt NIE `setup-handoff` zurück. |

### ERLAUBTE NEBENPRODUKTE

- `src/ui/__tests__/popup-manager.test.ts` (Unit-Test, ≤200 Z)

### ERWARTETE AENDERUNGEN

#### 1. `src/ui/popup-manager.ts` (NEU, ~195 Z)

**Modul-State (transient, NICHT Canonical):**
```ts
let currentPopup: { config: PopupConfig; element: HTMLElement; triggerElement: Element | null } | null = null;
```

**`resolvePopupState(state)` — PURE FUNCTION (verbindliche Logic aus SPEC_BRIEF_G2.md Z.88–127):**

Zustandslogik (REIHENFOLGE beachten):
1. `currentScreen !== 'army-selection'` → `null`
2. `!p1Selected && !confirmedP1` → `{ type: 'army-selection-p1', title: 'Armee-Auswahl', message: 'Spieler 1, bitte Armee wählen.', buttons: ['ok'] }`
3. `confirmedP1 && !confirmedP2 && !p2Selected` → `{ type: 'army-selection-p2', title: 'Armee-Auswahl', message: 'Spieler 2, bitte Armee wählen.', buttons: ['ok'] }`
4. `confirmedP1 && confirmedP2 && armyValidation.status === 'valid'` → `{ type: 'army-selection-summary', title: 'Armee-Zusammenfassung', message: '', buttons: ['change', 'confirm'], summaryP1: '${p1Name} — 200 Punkte, 3 Corps', summaryP2: '${p2Name} — 200 Punkte, 3 Corps' }`
5. `confirmedP1 && confirmedP2 && armyValidation.status !== 'valid'` → `{ type: 'army-validation-error', title: 'Ungültige Armee-Auswahl', message: diagnostics.join('; ') \|\| 'Unbekannter Validierungsfehler.', buttons: ['ok'], diagnostics: armyValidation.diagnostics }`
6. Sonst → `null` (Übergangszustände)

**`setup-handoff` wird NIE von `resolvePopupState` zurückgegeben.** (Option B: transient via event-handler nach Summary-Confirm.)

**`showPopup(config)` — DOM-Rendering (~60 Z):**

- Modal-Container als letztes Kind von `document.body` (oder `#app`) mit `z-index: 100`
- Alle Elemente in `[data-screen="army-selection"]` erhalten `setAttribute('inert', '')`
- `document.activeElement` VOR showPopup merken (für Fokus-Rückkehr)
- **Overlay:** `position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 99`
- **Dialog-Panel:** zentriert (Flexbox), `max-width: 520px`, `background: #1a1a2e`, `border: 1px solid #c4b599`, `border-radius: 6px`, `padding: 24px`, `color: #e0d5c0`, `font-family: Georgia, "Times New Roman", serif`

**DOM-Vertrag (INTERACTION_BRIEF_G2.md §POPUP-GRUNDATTRIBUTE — verbindlich):**

| Element | Attribut | Wert |
|---------|----------|------|
| Modal-Wrapper | `data-testid` | `modal-army-guidance` |
| Modal-Wrapper | `role` | `dialog` |
| Modal-Wrapper | `aria-modal` | `true` |
| Modal-Wrapper | `data-popup-type` | Einer der 5 Popup-Typen |
| Modal-Wrapper | `aria-labelledby` | Verweist auf `popup-title-{uniqueId}` |
| Modal-Wrapper | `aria-describedby` | Verweist auf `popup-message-{uniqueId}` |
| `<h2>` | `id` | `popup-title-{uniqueId}` (enthält `config.title`) |
| `<p>` | `id` | `popup-message-{uniqueId}` (enthält `config.message`) |
| OK-Button | `data-testid` | `btn-popup-ok` |
| Ändern-Button | `data-testid` | `btn-popup-change` |
| Bestätigen-Button | `data-testid` | `btn-popup-confirm` |
| Summary-P1 | `data-testid` | `army-summary-p1` |
| Summary-P2 | `data-testid` | `army-summary-p2` |

- **Buttons** werden gemäß `config.buttons`-Array gerendert (in Reihenfolge: ok, change, confirm — nur die im Array genannten).
- **Summary-Modus:** `config.summaryP1`/`summaryP2` ersetzen `config.message`. ZWEI `<div>` mit `data-testid="army-summary-p1"` / `army-summary-p2` enthalten den jeweiligen Text (echte Roster-Namen, 200 Punkte, 3 Corps).

**Button-Styling:**
- Button-BG: `#2a2a4e`, Text: `#e0d5c0`, Border: `1px solid #c4b599`
- `min-width: 120px`, `padding: 8px 20px`, `border-radius: 4px`
- Hover: nicht erforderlich (Minimum-First)
- `btn-popup-confirm`: `background: #2a4a2e` (grünliche Bestätigung — visuelle Unterscheidung)
- `btn-popup-change`: `background: #4a4a2e` (gelbliche Änderung)

**`closePopup()` — Cleanup (~15 Z):**
- Modal-Element aus DOM entfernen
- `inert`-Attribut von `[data-screen="army-selection"]` entfernen (`removeAttribute('inert')`)
- Fokus auf `currentPopup.triggerElement` zurücksetzen (gemerktes `document.activeElement`)
- `currentPopup = null`

**Focus-Trapping (~20 Z):**
- `showPopup()`: Fokus auf ersten Button im Dialog (OK oder ersten verfügbaren)
- Tabbing: `Tab` auf letztem Button → zurück zum ersten; `Shift+Tab` invers
- `keydown`-Listener auf Dialog-Container für Focus-Trapping + Escape

**Keyboard-Handler (~15 Z):**
- `Escape` → `closePopup()` (entspricht OK)
- `Enter`/`Space` auf fokussiertem Button → löst `click()` aus (via bestehender event-handlers.ts Delegation)

**`window.__popupManager__` (für Playwright-Tests in G2-REWORK-D):**
```ts
if (typeof window !== 'undefined') {
  (window as any).__popupManager__ = { showPopup };
}
```

#### 2. `src/ui/__tests__/popup-manager.test.ts` (NEU, ~90 Z, ≤200 Z)

**Test-Setup:**
- jsdom mit `document.body` und `[data-screen="army-selection"]` Element
- Mock `AppState` für `resolvePopupState`-Tests
- `beforeEach`: DOM bereinigen, `closePopup()` aufrufen

**13 Testfälle (verbindlich):**

1. `showPopup` erzeugt Modal mit `data-testid="modal-army-guidance"`, `role="dialog"`, `aria-modal="true"`
2. Modal hat `data-popup-type` korrekt gesetzt (z.B. `army-selection-p1`)
3. `popup-title`-Element mit korrektem Text (z.B. "Armee-Auswahl"), `popup-message` mit korrektem Text
4. `closePopup()` entfernt Modal aus DOM; `isPopupOpen() === false`
5. `isPopupOpen()` = true nach `showPopup`, false nach `closePopup`
6. `resolvePopupState()` mit currentScreen='army-selection', kein P1 → `type: 'army-selection-p1'`
7. `resolvePopupState()` mit P1 confirmed, P2 nicht → `type: 'army-selection-p2'`
8. `resolvePopupState()` mit beiden confirmed, valid → `type: 'army-selection-summary'`, `summaryP1`/`summaryP2` nicht leer
9. `resolvePopupState()` mit beiden confirmed, invalid → `type: 'army-validation-error'`, `diagnostics` nicht leer
10. `resolvePopupState()` mit currentScreen='start' → `null`
11. Summary-Popup rendert `[data-testid="army-summary-p1"]` und `[data-testid="army-summary-p2"]` mit korrektem Text
12. `getCurrentPopupType()` korrekt nach show/close
13. `inert`-Attribut auf Screen-Container nach `showPopup` gesetzt, nach `closePopup` entfernt

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/ui/popup-manager.ts` | NEU |
| `src/ui/__tests__/popup-manager.test.ts` | NEU |

**NICHT ANFASSEN:**
- `src/main.ts`
- `src/state/game-state.ts`
- `src/ui/army-selection.ts`
- `src/ui/event-handlers.ts`
- ALLE bestehenden Test-Dateien
- ALLE Spec-Artefakte

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-GRUNDATTRIBUTE (DOM-Vertrag: data-testid, role, aria-modal, data-popup-type, Buttons)
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE (Zustandstabelle #1–#5: 5 Popup-Typen mit Titel, Message, Buttons)
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE (alle data-popup-type, aria-modal, data-testid)
- `INTERACTION_BRIEF_G2.md` §POPUP-TRANSIENT-EVENTS (BLOCKEND vs HINWEIS)
- `specs/02-architektur/ui-layout.md` §Dialogs/Modals: "DOM — Formulare, Tabellen"
- `specs/04-product/visual-direction.md` §1: Dark panels #1a1a2e, Text #e0d5c0, Parchment #d4c5a9, Border #c4b599
- `specs/04-product/visual-semantics.md` §1: Token — selection=gold, illegal=red, inactive=gray
- `specs/04-product/accessibility.md` §1.1–§1.6: WCAG AA, Keyboard-Parität, Fokus-Management

---

## TEST-SZENARIEN (Verifikation)

### Unit-Tests (`popup-manager.test.ts`)
- Alle 13 Testfälle (siehe oben) müssen 100% grün sein (`npm test`)
- `npm run typecheck` clean

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (alle bestehenden + neue popup-manager Tests)
3. Dateigrößen ≤ Limits (popup-manager.ts ≤200 Z, popup-manager.test.ts ≤200 Z)

### Entkopplungs-Check
- `popup-manager.ts` importiert NICHTS aus `army-selection.ts`
- `resolvePopupState` ruft NICHT `renderArmySelection` auf
- Keine zirkulären Imports

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests, 200-Zeilen-Limit, Immutability, data-testid-Attribute (I13), keine toten Code-Pfade |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-SPEZIFIKATION + `specs/02-architektur/ui-layout.md` §Dialogs/Modals: DOM-Struktur, Popup-Zustände, Button-Logik, Transient-Events |
| @visual-artist | ✅ PFLICHT | DOM/CSS: Parchment-Modal-Styling (Farben #1a1a2e, #e0d5c0, #c4b599), Overlay rgba(0,0,0,0.6), zentrierter Dialog, Fokus-Indikator |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G2-REWORK-A (event-handlers.ts importiert `showPopup`/`closePopup`/`getCurrentPopupType` aus DIESER Datei — Forward-Import löst sich nach Erstellung dieser Datei)
- **Nachfolger:** G2-REWORK-C (Popup-Integration in main.ts importiert `showPopup`, `closePopup`, `resolvePopupState`, `getCurrentPopupType`, `isPopupOpen` aus dieser Datei)

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-B | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/popup-manager.ts` | — | ~195 | 200 | ✅ 97.5% — knapp unter Limit |
| `src/ui/__tests__/popup-manager.test.ts` | — | ~90 | 200 | ✅ 45% |
