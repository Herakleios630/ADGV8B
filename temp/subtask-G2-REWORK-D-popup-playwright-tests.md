# G2-REWORK-D: Popup-Playwright-Tests + UI-Test-Updates

@gate: G2
@subtask: G2-REWORK-D
@version: 2
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@senior-validated: 2026-08-04
@rework-cause: Popup-E2E-Tests für vollständigen Popup-Flow (I10: click+expect, I11: 100% grün, I13: data-testid). Bestehende `army-selection.spec.ts` (bereits popup-aware, 175 Z) auf Popup-Konsistenz prüfen. `army-selection-rework.spec.ts` (T13–T16, 108 Z, stammt aus direktem-Start-Flow) MUSS gegen INTERACTION_BRIEF_G2 v2 Popup-Flow synchronisiert werden: P1/P2-Guidance per OK, Spiegelmatch, P2-Confirm-Pflicht, Summary→popup-confirm→setup-handoff→popup-ok→setup, Change-Flow mit Popups. `popup-manager.test.ts` um Entkopplungs-Tests erweitern. Invalid-Popup via `page.evaluate` über dokumentierte `__popupManager__` API testen.

> **@source:** GATE_PLAN_G2.md §G2-REWORK-D; SPEC_BRIEF_G2.md §G2-REWORK-D; INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW, §POPUP-DOM-ATTRIBUTE, §POPUP-TRANSIENT-EVENTS, §POPUP-ZUSTÄNDE, §P1-/P2-FLOW

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Popup-Playwright-Tests + Test-Updates) | ≤2 | ✅ |
| `tests/visual/army-selection-popup.spec.ts` | ~130 Z (NEU) | 200 | ✅ |
| `tests/visual/army-selection.spec.ts` | 175 Z (IST, bereits popup-aware) — nur Konsistenz-Prüfung + ggf. minimale Korrekturen | 200 | ✅ |
| `tests/visual/army-selection-rework.spec.ts` | 108 → ~140 Z (+32 Z, T13–T16 Popup-Sync) | 200 | ✅ |
| `src/ui/__tests__/popup-manager.test.ts` | ~90 → ~110 (+20 Z, aus B) | 200 | ✅ |
| Reviewer-Domänen | 1 (@code-reviewer) | ≤1 | ✅ |
| Engine/State/UI atomar | Keine Engine/State/UI-Logik — reine Testdateien | — | ✅ |

---

## ZIEL

1. **Neue Popup-Playwright-Tests:** 10 Interaktionstests (REWORK-T17 bis T26) in `tests/visual/army-selection-popup.spec.ts` (~130 Z). Jeder Test: click + expect (I10), data-testid (I13).
2. **`army-selection.spec.ts` Popup-Konsistenz:** Datei ist bereits popup-aware (175 Z). Alle 12 Tests (T1–T12) gegen INTERACTION_BRIEF_G2 v2 auf Korrektheit prüfen. Ggf. minimale Korrekturen (z.B. `data-popup-type`-Assertions, Toast-Unterdrückung während Popup). KEINE strukturellen Änderungen.
3. **`army-selection-rework.spec.ts` Popup-Synchronisation (T13–T16, PFLICHT):** Stammt aus direktem-Start-Flow — MUSS gegen Popup-Flow synchronisiert werden. P1/P2 müssen Popup-Guidance per OK dismissen; Spiegelmatch braucht Popup-Flow; P2-Confirm-Pflicht prüft Summary-Popup/Nicht-Erscheinen; Change-Flow über Summary-Popup "Aendern".
4. **Entkopplungs-Tests:** `popup-manager.test.ts` (+20 Z): `resolvePopupState` wird NICHT von `renderArmySelection` aufgerufen; `renderArmySelection`-Output enthält KEIN `data-testid="modal-army-guidance"`.
5. **Invalid-Popup via `page.evaluate`:** `window.__popupManager__.showPopup({...})` — testet Popup-Manager unabhängig vom Canonical State.

**Gesamt-Tests nach REWORK-D:** 12 (T1–T12) + 4 (T13–T16) + 10 (T17–T26) = **26 Playwright-Tests**, alle 100% grün.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `tests/visual/army-selection-popup.spec.ts` | NEU | ~130 |
| `tests/visual/army-selection.spec.ts` | PRÜFEN + ggf. MINIMALE Korrektur | 175 → ~178 |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN (T13–T16 Popup-Sync) | 108 → ~140 |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN (aus G2-REWORK-B) | ~90 → ~110 |

### ERWARTETE EXPORTE/SCHLÜSSEL

Keine Source-Exports — reine Test-Dateien.

### ERLAUBTE NEBENPRODUKTE

- `src/ui/__tests__/army-selection-popup.test.ts` (NEU, ~40 Z) — NUR falls `popup-manager.test.ts` nach Erweiterung >200 Z (Split für Entkopplungs-Tests).

### ERWARTETE AENDERUNGEN

---

#### 1. `tests/visual/army-selection-popup.spec.ts` (NEU, ~130 Z, ≤200 Z)

**Test-Setup (Helper):**
```ts
const ASSYRIAN = 'roster.09-assyrian-empire-sargonid.200';
const BEDOUIN = 'roster.17-ancient-bedouin.200';

async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-screen="army-selection"]')).toBeVisible();
}
```

**10 Testfälle (verbindlich — I10: click+expect, I11: 100% grün, I13: data-testid):**

**REWORK-T17: Army-Selection öffnet mit blockierendem Popup `army-selection-p1`**
- `openArmySelection(page)`
- Popup `[data-testid="modal-army-guidance"]` sichtbar, `data-popup-type="army-selection-p1"`, `role="dialog"`, `aria-modal="true"`
- `popup-title`: "Armee-Auswahl", `popup-message`: "Spieler 1, bitte Armee wählen."
- Screen-Container `[data-testid="screen-army-selection"]` hat `inert=""`-Attribut
- Nur `btn-popup-ok` sichtbar, KEIN `btn-popup-change`, KEIN `btn-popup-confirm`

**REWORK-T18: btn-popup-ok schließt Popup; Fokus auf P1-Auswahl; `inert` entfernt**
- `openArmySelection` → `[data-testid="btn-popup-ok"]` klicken
- Popup nicht mehr im DOM (`toHaveCount(0)`)
- `inert` vom Screen-Container entfernt
- P1-Auswahl-Buttons (`[data-testid^="btn-select-roster-"]`) sichtbar

**REWORK-T19: Nach P1-Confirm → Popup `army-selection-p2`; P1 read-only**
- `openArmySelection` → Popup-OK → P1-Roster select → `btn-confirm-p1`
- Popup `data-popup-type="army-selection-p2"`, Message "Spieler 2, bitte Armee wählen."
- P1-Card `data-selection-state="confirmed"` (read-only)

**REWORK-T20: P2-Guidance-OK → P2-Auswahl freigegeben**
- Flow: P1 confirmed → Popup-P2 → OK klicken
- Popup geschlossen, `[data-testid="player-indicator-p2"]` mit `data-active-player="true"`

**REWORK-T21: Beide confirmed + valid → Summary-Popup mit echten Roster-Namen, 200 Pkt, 3 Corps**
- P1: Assyrian confirm → P2: Bedouin confirm
- Popup `data-popup-type="army-selection-summary"`
- `[data-testid="army-summary-p1"]` enthält "Assyrian Empire", "200 Punkte", "3 Corps"
- `[data-testid="army-summary-p2"]` enthält "Ancient Bedouin", "200 Punkte", "3 Corps"
- `btn-popup-change` + `btn-popup-confirm` sichtbar

**REWORK-T22: Summary "Aendern" → Popup schließt; Edit freigegeben**
- Beide confirmed → Summary offen → `btn-popup-change` klicken
- Popup geschlossen, `[data-testid="btn-change-p1"]` + `[data-testid="btn-change-p2"]` sichtbar

**REWORK-T23: Summary "Bestaetigen" → setup-handoff (transient) → OK → START_SETUP → Screen wechselt zu setup (Option B)**
- Beide confirmed → Summary offen → `btn-popup-confirm` klicken
- Summary GESCHLOSSEN, DIREKT setup-handoff Popup: `data-popup-type="setup-handoff"`
- `popup-title`: "Setup", `popup-message`: "Armeen bestätigt. Setup beginnt."
- Nur `btn-popup-ok` sichtbar
- `btn-popup-ok` klicken → `[data-screen="setup"]` sichtbar, Popup geschlossen
- **Kritisches Assert:** setup-handoff wurde NICHT von `resolvePopupState` returned (Option B via event-handler). Test prüft Übergang: Summary → Confirm-Klick → setup-handoff direkt — KEINE resolvePopupState-Beteiligung.

**REWORK-T24: Invalid-Popup via `page.evaluate`-API (testet Popup-Manager unabhängig vom State)**
- `openArmySelection` → Popup-OK (P1-Guidance schließen) → Popup geschlossen
- `page.evaluate` ruft `window.__popupManager__.showPopup({...})` mit `army-validation-error` Config und zwei Diagnosen:
  ```ts
  await page.evaluate(() => {
    const { showPopup } = (window as any).__popupManager__;
    showPopup({
      type: 'army-validation-error',
      title: 'Ungültige Armee-Auswahl',
      message: 'P1-Armee hat nicht 200 Punkte; P2 hat keine gültige Armee gewählt',
      buttons: ['ok'],
      diagnostics: ['P1-Armee hat nicht 200 Punkte', 'P2 hat keine gültige Armee gewählt'],
    });
  });
  ```
- Popup `data-popup-type="army-validation-error"` sichtbar
- `popup-title`: "Ungültige Armee-Auswahl"
- `popup-message` enthält BEIDE Diagnosen als Text
- Nur `btn-popup-ok`, KEIN `btn-popup-change`, KEIN `btn-popup-confirm`
- `btn-popup-ok` klicken → Popup geschlossen
- KEIN Screen-Wechsel (kein START_SETUP): `[data-screen="army-selection"]` weiterhin sichtbar

**REWORK-T25: Keyboard — Escape schließt Popup**
- `openArmySelection` → Popup sichtbar → `page.keyboard.press('Escape')`
- Popup geschlossen (nicht mehr im DOM)

**REWORK-T26: Zurück während Popup offen → Popup geschlossen; START-Screen**
- `openArmySelection` → Popup offen → `[data-testid="btn-back-army-selection"]` klicken
- `[data-testid="start-screen"]` mit `data-screen="start"` sichtbar
- Popup nicht mehr im DOM

---

#### 2. `tests/visual/army-selection.spec.ts` (PRÜFEN + ggf. MINIMALE Korrektur, 175 Z)

Die Datei ist **bereits popup-aware** (175 Z, Stand 2026-08-04). Der `openArmySelection`-Helper dismissed das P1-Guidance-Popup; T6 prüft und dismissed das P2-Popup; T9/T10 verwenden den Popup-Flow. **Keine strukturellen Änderungen.**

**Konsistenz-Prüfung (gegen INTERACTION_BRIEF_G2 v2):**
- [ ] T1: `data-popup-type="army-selection-p1"` Assertion vorhanden? ✅ (Z.35)
- [ ] T5: Popup geschlossen nach Helper? ✅ (Z.75)
- [ ] T6: P2-Popup `data-popup-type="army-selection-p2"` geprüft + dismissed? ✅ (Z.89–91)
- [ ] T9: `btn-start-setup` disabled, Summary-Popup erscheint? ✅ (Z.116–130)
- [ ] T10: Summary→Confirm→setup-handoff→OK→setup? ✅ (Z.132–153)
- [ ] T2–T4, T7–T8, T11–T12: Keine Popup-Änderungen nötig (Flow nach Popup-Dismiss)

**Minimale Korrekturen (nur falls nötig):**
- Falls `toHaveCount(0)` auf Toast während Popup fehlt: ergänzen
- Falls `data-popup-type`-Assertion an einer Stelle fehlt: ergänzen
- **Maximal +3 Z** (175→~178)

---

#### 3. `tests/visual/army-selection-rework.spec.ts` (AENDERN, T13–T16 Popup-Sync, 108→~140 Z)

⚠️ **Diese Datei stammt aus dem direkten-Start-Flow und ist NICHT popup-aware.** Der Helper `openArmySelection` muss P1-Guidance dismissen; T13–T16 müssen gegen INTERACTION_BRIEF_G2 v2 Popup-Flow synchronisiert werden.

**Helper ersetzen (Z.13–17):**
```ts
/** Flow: App laden + Army-Selection öffnen + P1-Guidance-Popup dismissen.
 *  REWORK-D: Popup army-selection-p1 erscheint automatisch via triggerPopupIfNeeded.
 *  @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #1–#2 */
async function openArmySelection(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('[data-testid="btn-new-game"]');
  await expect(page.locator('[data-testid="screen-army-selection"]')).toBeVisible();
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toBeVisible();
  await page.click('[data-testid="btn-popup-ok"]');
  await expect(page.locator('[data-testid="modal-army-guidance"]')).toHaveCount(0);
}
```

**T13 (Spiegelmatch + Popup-Flow):**
- `openArmySelection` (dismissed P1-Guidance)
- P1: Assyrian wählen + bestätigen → Toast "Spieler 1 hat Assyrian Empire and Sargonid gewählt"
- **Popup `army-selection-p2` erscheint → `btn-popup-ok` klicken** ← REWORK
- P2: DENSELBEN Roster wählen (Assyrian, Spiegelmatch) → Select-Button sichtbar
- P2 bestätigen (`btn-confirm-p2`)
- **Summary-Popup `army-selection-summary` erscheint mit beiden Namen** ← REWORK (statt `btn-start-setup` enabled)
- `data-testid="army-summary-p1"` enthält "Assyrian Empire" (Spiegelmatch: beide derselbe Name)
- `data-testid="army-summary-p2"` enthält "Assyrian Empire"
- **Summary Confirm → setup-handoff → OK → `[data-screen="setup"]` sichtbar** ← REWORK (statt `btn-start-setup` enabled)

**T14 (P2-Confirm-Pflicht — Summary erscheint NICHT ohne Confirm):**
- `openArmySelection` → P1: select Assyrian + confirm
- **Popup `army-selection-p2` erscheint → `btn-popup-ok` klicken** ← REWORK
- P2: select Bedouin (NICHT confirm)
- **Summary-Popup darf NICHT erscheinen** (`toHaveCount(0)`) ← REWORK (statt `btn-start-setup` disabled)
- P2-confirm-Button sichtbar (P2 kann noch confirmen)
- Toast "Beide Armeen bestätigt" darf NICHT erscheinen
- (Hinweis: `btn-start-setup` ist im Popup-Flow IMMER disabled — das ist bereits korrekt, aber nicht der primäre Testfokus)

**T15 (P2-Confirm-Pflicht — Summary erscheint NACH Confirm):**
- `openArmySelection` → P1: select Assyrian + confirm
- **Popup `army-selection-p2` erscheint → `btn-popup-ok` klicken** ← REWORK
- P2: select Bedouin → `btn-confirm-p2`
- **Summary-Popup `army-selection-summary` erscheint** ← REWORK (statt `btn-start-setup` enabled)
- `data-popup-type="army-selection-summary"`, `data-testid="army-summary-p1"`/`army-summary-p2` sichtbar
- Toast "Spieler 2 hat Ancient Bedouin gewählt"

**T16 (Change-E2E mit Popup-Flow):**
- `openArmySelection` → P1: select Assyrian + confirm
- **Popup P2 erscheint → `btn-popup-ok` klicken** ← REWORK
- P2: select Bedouin + confirm → **Summary-Popup erscheint**
- **Summary "Aendern" (`btn-popup-change`) klicken → Popup schließt** ← REWORK (statt direkt `btn-change-p1`)
- `btn-change-p1` sichtbar → klicken → Toast "Spieler 1 ändert seine Auswahl"
- P1 wählt Bedouin (ANDEREN Roster) → `data-selection-state="selected"` auf Bedouin-Card
- P1 bestätigt → `data-selection-state="confirmed"` auf Bedouin-Card
- **P2-Popup erscheint (erneut) → `btn-popup-ok` klicken** ← REWORK
- P2 wählt Assyrian + bestätigt
- **Summary-Popup erscheint → Confirm → setup-handoff → OK → `[data-screen="setup"]`** ← REWORK

**Zeilen-Impact:** ~8 Z für Helper-Update + ~24 Z für T13–T16 Popup-Erweiterungen = ~32 Z. 108→~140 Z, ≤200 ✅.

---

#### 4. `src/ui/__tests__/popup-manager.test.ts` (AENDERN, +20 Z)

**Bestehende Tests (aus G2-REWORK-B):** Alle 13 Testfälle bleiben unverändert.

**NEUE Entkopplungs-Tests (2 Tests, ~20 Z):**

1. **`resolvePopupState` ist pure function — wird NICHT von `renderArmySelection` aufgerufen:**
   - Importiere `renderArmySelection` aus `army-selection`
   - Mock-Container + Mock-State
   - Rufe `renderArmySelection(container, mockState)` auf
   - Prüfe: KEIN Popup-Element im DOM erzeugt (kein `data-testid="modal-army-guidance"`)
   - Prüfe: `resolvePopupState` wurde NICHT aufgerufen (via Spy/Mock auf `popup-manager` Modul)

2. **`renderArmySelection`-Output enthält KEIN `data-testid="modal-army-guidance"`:**
   - `renderArmySelection` aufrufen
   - `container.querySelector('[data-testid="modal-army-guidance"]')` → `null`

**Falls popup-manager.test.ts nach Erweiterung >200 Z:**
→ Entkopplungs-Tests in neue Datei `src/ui/__tests__/army-selection-popup.test.ts` (~40 Z, ≤200 Z) auslagern.
In diesem Fall: `popup-manager.test.ts` bleibt bei ~90 Z, neue Datei `army-selection-popup.test.ts` ~40 Z.

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `tests/visual/army-selection-popup.spec.ts` | NEU |
| `tests/visual/army-selection.spec.ts` | PRÜFEN + ggf. MINIMALE Korrektur |
| `tests/visual/army-selection-rework.spec.ts` | AENDERN (T13–T16 Popup-Sync) |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN (aus G2-REWORK-B) |
| `src/ui/__tests__/army-selection-popup.test.ts` | NEU (NUR bei Split >200 Z) |

**NICHT ANFASSEN:**
- `src/main.ts`
- `src/ui/popup-manager.ts`
- `src/ui/event-handlers.ts`
- `src/ui/army-selection.ts`
- `src/state/game-state.ts`
- `src/domain/types.ts`
- `src/ui/__tests__/army-selection.test.ts` (199 Z, unverändert)
- ALLE Spec-Artefakte (`*_G2.md`)

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW (Zeilen #1–#13 — alle 13 Playwright-Aktionen)
- `INTERACTION_BRIEF_G2.md` §POPUP-DOM-ATTRIBUTE (data-popup-type, aria-modal, data-testid, popup-title, popup-message)
- `INTERACTION_BRIEF_G2.md` §POPUP-TRANSIENT-EVENTS (Popups BLOCKEND vs Toasts HINWEIS)
- `INTERACTION_BRIEF_G2.md` §POPUP-GRUNDATTRIBUTE (Modal-Attribute-Tabelle)
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE (Zustandstabelle #1–#5 für korrekte Erwartungswerte)
- `INTERACTION_BRIEF_G2.md` §P1-/P2-FLOW (UI-FLOW #1–#9, HEADLESS-INTENTS, DOM-ATTRIBUTE — für T13–T16 Sync)

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE Unit-Tests: popup-manager.test.ts, army-selection.test.ts, army-selection-rework.test.ts, main.test.ts, ggf. army-selection-popup.test.ts)
3. `npx playwright test` — 100% grün (ALLE 26 Playwright-Tests)

### Playwright-Test-Checks
- ALLE 10 Popup-Tests (REWORK-T17–T26) grün
- ALLE 12 bestehenden Tests (T1–T12 in `army-selection.spec.ts`) grün
- ALLE 4 synchronisierten Tests (T13–T16 in `army-selection-rework.spec.ts`) grün
- Kein Test flaky (Popup-Timing: `waitForSelector`/`toBeVisible` mit ausreichend Timeout)
- Gesamt: 12 + 4 + 10 = **26 Playwright-Tests, 100% grün**

### Spezifische Popup-Flow-Assertions (T13–T16)
- **T13 Spiegelmatch:** P1+P2 gleicher Roster → beide Namen in Summary → Confirm → setup-handoff → OK → setup ✅
- **T14 P2-Confirm-Pflicht:** Summary erscheint NICHT wenn P2 nur selected (nicht confirmed) ✅
- **T15 P2-Confirm:** Summary erscheint NACH P2-Confirm mit beiden Namen ✅
- **T16 Change-E2E:** Summary "Aendern" → Popup schließt → Change-P1 → Neu-P1-Confirm → P2-Popup-OK → Neu-P2-Confirm → Summary → Confirm → setup-handoff → OK → setup ✅
- **Kein** Test verwendet `btn-start-setup` als primären Start-Weg (Popup-Flow ist primär)

### Popup-API-Test (REWORK-T24)
- `window.__popupManager__` existiert und `showPopup` ist aufrufbar
- `page.evaluate` mit vollem PopupConfig-Objekt funktioniert
- Invalid-Popup schließt korrekt OHNE Screen-Wechsel (kein START_SETUP)

### Entkopplungs-Test
- `resolvePopupState` ist reine Funktion, keine Seiteneffekte auf `renderArmySelection`
- `army-selection.ts` hat KEINE Popup-Trigger (Popup ausschließlich in main.ts)
- `army-selection-rework.spec.ts` T13–T16 interagieren mit Popups via `btn-popup-ok`/`btn-popup-change`/`btn-popup-confirm` — NIE via direkten State-Zugriff

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, Playwright-Tests 100% grün (I11), data-testid auf allen Popup-Elementen (I13), 200-Zeilen-Limit auf allen Dateien, click+expect pro Test (I10) |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ❌ | Nur Tests — kein UI-Code |
| @visual-artist | ❌ | Nur Tests — kein DOM/CSS |

---

## ABHÄNGIGKEITEN

- **Vorgänger:**
  - G2-REWORK-C (Popup-Integration fully wired — triggerPopupIfNeeded, resolvePopupState, showPopup/closePopup, event-handler-Sequenz, Toast z-index)
  - G2-REWORK-B (popup-manager.ts mit `window.__popupManager__` Export für T24)
  - G2-REWORK-A (event-handlers.ts mit Popup-Button-Sequenz)
- **Nachfolger:** Keine — letzter Rework-Subtask. Nach D: VISUAL-CHECK [3.5] → POST-BUILD SMOKE [3.6] → USER-GATE [4].

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach REWORK-D | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `tests/visual/army-selection-popup.spec.ts` | — | ~130 | 200 | ✅ 65% |
| `tests/visual/army-selection.spec.ts` | 175 | ~178 | 200 | ✅ 89% |
| `tests/visual/army-selection-rework.spec.ts` | 108 | ~140 | 200 | ✅ 70% |
| `src/ui/__tests__/popup-manager.test.ts` | ~90 | ~110 | 200 | ✅ 55% |
| `src/ui/__tests__/army-selection-popup.test.ts` | — | ~40 (NUR bei Split) | 200 | ✅ 20% |

**Alle visual spec files ≤200 Z** ✅. Keine Überschreitung.

---

## POPUP-MANAGER-API-DOKUMENTATION (für T24 `page.evaluate`)

Die `window.__popupManager__` API wird von popup-manager.ts (G2-REWORK-B) bereitgestellt:

```ts
// Exportiert auf window.__popupManager__ (nur im Browser/dev):
window.__popupManager__ = {
  showPopup: (config: {
    type: 'army-validation-error',
    title: string,
    message: string,
    buttons: ('ok' | 'change' | 'confirm')[],
    diagnostics?: readonly string[],
  }) => void
};
```

**Verwendung in T24:**
```ts
await page.evaluate(() => {
  const { showPopup } = (window as any).__popupManager__;
  showPopup({ type: 'army-validation-error', title: '...', message: '...', buttons: ['ok'], diagnostics: [...] });
});
```

Die `showPopup`-Funktion rendert das Modal mit allen erforderlichen data-testid-Attributen (`modal-army-guidance`, `btn-popup-ok`, `popup-title`, `popup-message`, `data-popup-type`).
