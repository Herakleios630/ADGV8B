# G2-REWORK-C3-FOCUS: popup-focus.ts — Bildschirm-agnostische Fokus-Rückkehr extrahieren

@gate: G2
@subtask: G2-REWORK-C3-FOCUS
@version: 1
@generated: 2026-08-04
@profile: UI_PRODUCT
@trace-scope: GAME_VISION.md §2 Schritt 1 „BEIDE Spieler wählen eine Armee"
@rework-cause: @game-designer-Blocker — `closePopup()` in popup-manager.ts verwendet hardcodierten `SCREEN_SELECTOR = '[data-screen="army-selection"]'` (Z.28). Nach setup-handoff-OK: `closePopup()` fokussiert army-selection-Screen → `dispatch START_SETUP` → `renderApp` ersetzt DOM → army-selection-Container weg → **Fokus verloren**. Summary/Invalid funktionieren nur zufällig (Screen noch da). popup-manager.ts bei 200 Z — kein Platz für robuste Lösung.

> **@source:** specs/04-product/accessibility.md §1.3 (Fokus-Management); INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE #1–#5 („Fokus auf P1-Auswahl"/„Fokus auf P2-Auswahl"/„Fokus im Dialog"); INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #2, #5, #13; @game-designer-Blocker (setup-handoff → Screen-Wechsel → Fokus-Verlust)

---

## 24GB-VRAM-CHECK

| Kriterium | Wert | Limit | OK? |
|-----------|------|:---:|:---:|
| Features | 1 (Fokus-Helper-Extraktion + Screen-agnostische Wiederherstellung) | ≤2 | ✅ |
| `src/ui/popup-manager.ts` IST | 200 Z | 200 | 🔴 **EXAKT am Limit — MUSS entlastet werden** |
| `src/ui/popup-manager.ts` SOLL | ~194 Z (-6 Z) | 200 | ✅ |
| `src/ui/popup-focus.ts` (NEU) SOLL | ~70 Z | 200 | ✅ |
| `src/ui/__tests__/popup-focus.test.ts` (NEU) SOLL | ~140 Z | 200 | ✅ |
| `src/ui/__tests__/popup-manager.test.ts` IST | 175 Z | 200 | ✅ (minimale Anpassungen) |
| `src/ui/event-handlers.ts` IST | 148 Z | 200 | ✅ |
| `src/ui/event-handlers.ts` SOLL | ~151 Z (+3 Z) | 200 | ✅ |
| Reviewer-Domänen | 2 (@code-reviewer, @game-designer) | ≤3 | ✅ |
| Engine/State/UI atomar | 1 UI-Source (popup-focus.ts) + 1 Test | =1 | ✅ |

---

## ZIEL

1. **Fokus-Logik aus `popup-manager.ts` extrahieren** → `src/ui/popup-focus.ts` (NEU, ~70 Z). popup-manager.ts sinkt von 200 auf ~194 Z.
2. **Bildschirm-agnostisch** — `[data-screen]` statt `[data-screen="army-selection"]`. Funktioniert für army-selection, setup, und alle zukünftigen Screens.
3. **Robuste setup-handoff-Transition** — Nach setup-handoff-OK + `dispatch START_SETUP` → `renderApp` ersetzt DOM → `event-handlers.ts` ruft `focusCurrentScreen()` auf (neuer `[data-screen="setup"]` ist bereits im DOM).
4. **Summary/Invalid-Fokus unverändert robust** — `restoreFocusAfterPopup()` findet den aktuellen `[data-screen]`, entfernt inert, fokussiert sichtbaren Select-Button oder Screen-Container.

---

## BASELINE

### ERWARTETE DATEIEN

| Datei | Aktion | Zeilen (IST → SOLL) |
|-------|--------|:---:|
| `src/ui/popup-focus.ts` | NEU | 0 → ~70 |
| `src/ui/__tests__/popup-focus.test.ts` | NEU | 0 → ~140 |
| `src/ui/popup-manager.ts` | AENDERN | 200 → ~194 (-6 Z) |
| `src/ui/event-handlers.ts` | AENDERN | 148 → ~151 (+3 Z) |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN | 175 → ~175 (±0 Z: nur Assert-Anpassung in Test 13) |

### ERWARTETE EXPORTE/SCHLUESSEL

**`src/ui/popup-focus.ts` (NEU — 3 Exporte):**

| Export | Signatur | Beschreibung |
|--------|----------|-------------|
| `resolveScreenFocusTarget` | `(screen: Element \| null) => HTMLElement \| null` | Findet besten Fokus-Zielknoten: sichtbarer `btn-select-roster-*` oder Screen-Container (mit `tabindex=-1`). Pure, testbar. |
| `restoreFocusAfterPopup` | `() => void` | Findet `[data-screen]` → entfernt `inert` → fokussiert via `resolveScreenFocusTarget`. Screen-agnostisch. |
| `focusCurrentScreen` | `() => void` | Fokussiert aktuellen `[data-screen]`-Container (setzt `tabindex=-1` falls nötig). Für Post-Transition-Fokus (setup-handoff → setup). |

**`src/ui/popup-manager.ts` (Exporte UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `showPopup(config)` | ✅ UNVERÄNDERT (nur inert-Selektor von `SCREEN_SELECTOR` → `'[data-screen]'`) |
| `closePopup()` | ✅ VEREINFACHT (delegiert an `restoreFocusAfterPopup()`) |
| `resolvePopupState(state)` | ✅ UNVERÄNDERT |
| `isPopupOpen()` | ✅ UNVERÄNDERT |
| `getCurrentPopupType()` | ✅ UNVERÄNDERT |
| `PopupType`, `PopupConfig` (Types) | ✅ UNVERÄNDERT |

**`src/ui/event-handlers.ts` (Export UNVERÄNDERT):**

| Export | Status |
|--------|--------|
| `attachAllEventHandlers` | ✅ UNVERÄNDERT (intern: setup-handoff-OK fokussiert nach dispatch) |

### ERLAUBTE NEBENPRODUKTE

- `src/ui/popup-focus.ts` (NEU — erlaubt)
- `src/ui/__tests__/popup-focus.test.ts` (NEU — erlaubt)
- Keine weiteren neuen Dateien.

### ERWARTETE AENDERUNGEN

#### 1. `src/ui/popup-focus.ts` — NEU (~70 Z): Bildschirm-agnostische Fokus-Helper

```ts
// === POPUP-FOCUS-HELPER (G2-REWORK-C3-FOCUS: Screen-agnostische Fokus-Rückkehr) ===
// Extraktion aus popup-manager.ts. Bildschirm-agnostisch via [data-screen].
// @source specs/04-product/accessibility.md §1.3 | INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE
// @game-designer-Blocker: setup-handoff → Screen-Wechsel → Fokus-Verlust

/**
 * Findet den besten Fokus-Zielknoten innerhalb eines [data-screen]-Containers.
 * Priorität: erster sichtbarer btn-select-roster-* > Container selbst (mit tabindex=-1).
 * Bildschirm-agnostisch — funktioniert für army-selection, setup, und zukünftige Screens.
 */
export function resolveScreenFocusTarget(screen: Element | null): HTMLElement | null {
  if (!(screen instanceof HTMLElement)) return null;
  // Fall 1: Sichtbare Roster-Auswahlbuttons (army-selection)
  const activeBtn = screen.querySelector(
    '[data-testid^="btn-select-roster-"]:not([style*="display: none"])'
  ) as HTMLElement | null;
  if (activeBtn) return activeBtn;
  // Fall 2: Screen-Container generisch fokussierbar machen
  if (!screen.hasAttribute('tabindex')) screen.setAttribute('tabindex', '-1');
  return screen;
}

/**
 * Stellt Fokus nach Popup-Schließung wieder her.
 * Sucht [data-screen]-Container (beliebiger Screen), entfernt inert,
 * fokussiert besten Zielknoten via resolveScreenFocusTarget.
 * Wird von popup-manager.closePopup() aufgerufen.
 */
export function restoreFocusAfterPopup(): void {
  const screen = document.querySelector('[data-screen]');
  screen?.removeAttribute('inert');
  const target = resolveScreenFocusTarget(screen);
  target?.focus();
}

/**
 * Fokussiert den aktuellen [data-screen]-Container (generischer Fallback).
 * Verwendung: NACH Screen-Transition (setup-handoff → setup), wenn der alte
 * Screen-Container bereits aus dem DOM entfernt wurde und closePopup() den
 * neuen Screen nicht kennen konnte.
 * @source INTERACTION_BRIEF_G2.md §POPUP-UI-FLOW #13 — Fokus nach Screen-Wechsel
 */
export function focusCurrentScreen(): void {
  const screen = document.querySelector('[data-screen]');
  if (screen instanceof HTMLElement) {
    if (!screen.hasAttribute('tabindex')) screen.setAttribute('tabindex', '-1');
    screen.focus();
  }
}
```

**Design-Entscheidungen:**
- `resolveScreenFocusTarget` ist pure (kein DOM-Query ausserhalb des übergebenen `screen`-Elements) → einfach testbar.
- `restoreFocusAfterPopup` ist die zentrale Funktion für `closePopup()`.
- `focusCurrentScreen` ist der Post-Transition-Fallback für `event-handlers.ts`.
- `tabindex=-1` wird NUR bei Bedarf gesetzt (macht div programmatisch fokussierbar, stört Tab-Reihenfolge nicht).
- Alle drei Funktionen sind screen-agnostisch — kein `[data-screen="army-selection"]`.

#### 2. `src/ui/popup-manager.ts` — AENDERN (200 → ~194 Z): Delegation + Entschlackung

**Z.28 — ENTFERNEN:**
```ts
const SCREEN_SELECTOR = '[data-screen="army-selection"]';
```
(Ersetzt durch direkten `'[data-screen]'`-Selektor an den Verwendungsstellen.)

**Z.5 — NEUER IMPORT (nach bestehenden imports):**
```ts
import { restoreFocusAfterPopup } from './popup-focus';
```

**Z.156 — AENDERN (in `showPopup()`):**
```ts
// VORHER:
  document.querySelector(SCREEN_SELECTOR)?.setAttribute('inert', '');
// NACHHER:
  document.querySelector('[data-screen]')?.setAttribute('inert', '');
```

**Z.174–185 — VEREINFACHEN (`closePopup()`):**
```ts
// VORHER (Z.173–185):
/** Entfernt Modal aus DOM, entfernt inert, stellt Fokus auf AKTIVEN Auswahlbutton zurueck (Fallback: Screen-Container). @source SPEC_BRIEF_G2.md §Fokus + Keyboard */
export function closePopup(): void {
  if (!currentPopup) return;
  currentPopup.element.remove();
  // REWORK-C3: Fokus-Rueckkehr auf AKTIVEN Auswahlbutton statt potenziell veraltetem triggerElement
  // (activeElement bei showPopup; kann durch Re-Render entfernt sein). @source specs/04-product/accessibility.md §1.3 | @game-designer-Blocker #2
  const screen = document.querySelector(SCREEN_SELECTOR);
  screen?.removeAttribute('inert');
  const activeBtn = screen?.querySelector('[data-testid^="btn-select-roster-"]:not([style*="display: none"])') as HTMLElement | null;
  if (activeBtn) activeBtn.focus();
  else if (screen instanceof HTMLElement) screen.focus(); // Kein sichtbarer Select-Button (z.B. Summary-Aendern) → Screen-Container
  currentPopup = null;
}

// NACHHER:
/** Entfernt Modal aus DOM, delegiert Fokus-Rueckkehr an popup-focus.ts (bildschirm-agnostisch). @source SPEC_BRIEF_G2.md §Fokus + Keyboard */
export function closePopup(): void {
  if (!currentPopup) return;
  currentPopup.element.remove();
  // REWORK-C3-FOCUS: Fokus-Rückkehr an popup-focus.ts delegiert.
  // Bildschirm-agnostisch ([data-screen] statt hardcodiertem army-selection).
  // @source specs/04-product/accessibility.md §1.3 | @game-designer-Blocker (setup-handoff)
  restoreFocusAfterPopup();
  currentPopup = null;
}
```

**Keine weiteren Änderungen an popup-manager.ts.** `showPopup`, `resolvePopupState`, `isPopupOpen`, `getCurrentPopupType` unverändert.

**Zeilen-Bilanz popup-manager.ts:**
| Aktion | Δ |
|--------|:--:|
| ENTFERNE `SCREEN_SELECTOR` (Z.28) | -1 |
| ENTFERNE Fokus-Logik in `closePopup` (Z.177–183) | -7 |
| NEU: Import `restoreFocusAfterPopup` (Z.5→nach bestehenden) | +1 |
| NEU: `restoreFocusAfterPopup()`-Aufruf in `closePopup` | +1 |
| **Netto** | **-6 → 194 Z** |

#### 3. `src/ui/event-handlers.ts` — AENDERN (148 → ~151 Z): Post-Transition-Fokus

**Z.8 — NEUER IMPORT (neben bestehendem popup-manager-Import):**
```ts
import { focusCurrentScreen } from './popup-focus';
```

**Z.47–52 — ERWEITERN (`btn-popup-ok`-Handler):**
```ts
// VORHER:
  if (testId === 'btn-popup-ok') {
    const t = getCurrentPopupType();
    closePopup();
    if (t === 'setup-handoff') dispatch({ type: 'START_SETUP' });
    return;
  }

// NACHHER:
  if (testId === 'btn-popup-ok') {
    const t = getCurrentPopupType();
    closePopup();
    if (t === 'setup-handoff') {
      dispatch({ type: 'START_SETUP' });
      // REWORK-C3-FOCUS: Nach Screen-Transition (setup-handoff → setup)
      // ist closePopup()s Fokus auf dem alten army-selection-Screen veraltet.
      // dispatch hat renderApp synchron ausgeführt → [data-screen="setup"] ist im DOM.
      // @source @game-designer-Blocker (setup-handoff-Fokus-Verlust)
      focusCurrentScreen();
    }
    return;
  }
```

**Warum kein `setTimeout` nötig:** `dispatch()` → `reduceAppState` → `renderApp` → `triggerPopupIfNeeded` läuft alles synchron. Nach `dispatch` ist das DOM bereits aktualisiert. `focusCurrentScreen()` findet sofort das neue `[data-screen="setup"]`.

**Zeilen-Bilanz event-handlers.ts:**
| Aktion | Δ |
|--------|:--:|
| NEU: Import `focusCurrentScreen` | +1 |
| `if (t === 'setup-handoff')` → Block mit `focusCurrentScreen()` | +2 |
| **Netto** | **+3 → ~151 Z** |

#### 4. `src/ui/__tests__/popup-focus.test.ts` — NEU (~140 Z)

```ts
// @vitest-environment jsdom
// Tests für popup-focus.ts (G2-REWORK-C3-FOCUS): Screen-agnostische Fokus-Helper.
// @source specs/04-product/accessibility.md §1.3 | INTERACTION_BRIEF_G2.md §POPUP-ZUSTÄNDE
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveScreenFocusTarget, restoreFocusAfterPopup, focusCurrentScreen } from '../popup-focus';

function mountScreen(dataScreen = 'army-selection'): HTMLElement {
  document.body.innerHTML = `<div id="app"><div data-screen="${dataScreen}"></div></div>`;
  return document.querySelector('[data-screen]') as HTMLElement;
}

function mountScreenWithButtons(): HTMLElement {
  document.body.innerHTML = `
    <div id="app">
      <div data-screen="army-selection">
        <button data-testid="btn-select-roster-roster.assyrian.200">Assyrian</button>
        <button data-testid="btn-select-roster-roster.bedouin.200" style="display: none">Bedouin</button>
        <button data-testid="btn-select-roster-roster.phoenician.200">Phoenician</button>
      </div>
    </div>`;
  return document.querySelector('[data-screen]') as HTMLElement;
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('G2-REWORK-C3-FOCUS: resolveScreenFocusTarget', () => {
  it('1: null → null', () => {
    expect(resolveScreenFocusTarget(null)).toBeNull();
  });

  it('2: Nicht-HTMLElement → null', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expect(resolveScreenFocusTarget(svg)).toBeNull();
  });

  it('3: Screen mit sichtbaren Select-Buttons → erster sichtbarer Button', () => {
    const screen = mountScreenWithButtons();
    const target = resolveScreenFocusTarget(screen);
    expect(target?.getAttribute('data-testid')).toBe('btn-select-roster-roster.assyrian.200');
  });

  it('4: Screen ohne Select-Buttons → Screen selbst (tabindex=-1 gesetzt)', () => {
    const screen = mountScreen('army-selection');
    expect(screen.hasAttribute('tabindex')).toBe(false);
    const target = resolveScreenFocusTarget(screen);
    expect(target).toBe(screen);
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });

  it('5: tabindex=-1 NICHT überschreiben wenn bereits gesetzt', () => {
    const screen = mountScreen('army-selection');
    screen.setAttribute('tabindex', '0');
    const target = resolveScreenFocusTarget(screen);
    expect(screen.getAttribute('tabindex')).toBe('0'); // unverändert
  });

  it('6: Setup-Screen (keine Select-Buttons) → Screen selbst', () => {
    const screen = mountScreen('setup');
    const target = resolveScreenFocusTarget(screen);
    expect(target).toBe(screen);
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });
});

describe('G2-REWORK-C3-FOCUS: restoreFocusAfterPopup', () => {
  it('7: Entfernt inert vom [data-screen]', () => {
    const screen = mountScreen('army-selection');
    screen.setAttribute('inert', '');
    restoreFocusAfterPopup();
    expect(screen.hasAttribute('inert')).toBe(false);
  });

  it('8: Fokussiert sichtbaren Select-Button wenn vorhanden', () => {
    const screen = mountScreenWithButtons();
    screen.setAttribute('inert', '');
    const btn = screen.querySelector('[data-testid="btn-select-roster-roster.assyrian.200"]') as HTMLElement;
    btn.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(btn.focus).toHaveBeenCalled();
    expect(screen.hasAttribute('inert')).toBe(false);
  });

  it('9: Fokussiert Screen wenn keine Select-Buttons', () => {
    const screen = mountScreen('army-selection');
    screen.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(screen.focus).toHaveBeenCalled();
  });

  it('10: Kein Fehler wenn kein [data-screen] im DOM', () => {
    expect(() => restoreFocusAfterPopup()).not.toThrow();
  });

  it('11: Funktioniert mit setup-Screen (bildschirm-agnostisch)', () => {
    const screen = mountScreen('setup');
    screen.setAttribute('inert', '');
    screen.focus = vi.fn();
    restoreFocusAfterPopup();
    expect(screen.hasAttribute('inert')).toBe(false);
    expect(screen.focus).toHaveBeenCalled();
  });
});

describe('G2-REWORK-C3-FOCUS: focusCurrentScreen', () => {
  it('12: Fokussiert [data-screen]-Element', () => {
    const screen = mountScreen('setup');
    screen.focus = vi.fn();
    focusCurrentScreen();
    expect(screen.focus).toHaveBeenCalled();
    expect(screen.getAttribute('tabindex')).toBe('-1');
  });

  it('13: tabindex=-1 NICHT überschreiben wenn bereits vorhanden', () => {
    const screen = mountScreen('setup');
    screen.setAttribute('tabindex', '0');
    focusCurrentScreen();
    expect(screen.getAttribute('tabindex')).toBe('0');
  });

  it('14: Kein Fehler wenn kein [data-screen] im DOM', () => {
    expect(() => focusCurrentScreen()).not.toThrow();
  });
});
```

**Test-Abdeckung (14 Tests):**
- `resolveScreenFocusTarget`: null, Nicht-HTMLElement, sichtbare Buttons, keine Buttons, tabindex-Erhalt, Setup-Screen (6 Tests)
- `restoreFocusAfterPopup`: inert-Entfernung, Button-Fokus, Screen-Fokus, kein Screen, Setup-Screen (5 Tests)
- `focusCurrentScreen`: Screen-Fokus, tabindex-Erhalt, kein Screen (3 Tests)

#### 5. `src/ui/__tests__/popup-manager.test.ts` — AENDERN (~175 Z, ±0 Z)

Test 13 (Z.153–162) prüft inert auf `[data-screen="army-selection"]`. Da `restoreFocusAfterPopup()` jetzt `[data-screen]` (bildschirm-agnostisch) verwendet, findet der Test weiterhin denselben Container — `document.querySelector('[data-screen]')` matched `[data-screen="army-selection"]`. **Keine Assert-Änderung nötig.**

Optional: Kommentar in Test 13 ergänzen dass der Test jetzt die screen-agnostische `restoreFocusAfterPopup` durchläuft.

**Alle anderen 13 Tests unverändert.** `resolvePopupState`, `showPopup`, Modal-Rendering, Z-Index sind von dieser Änderung nicht betroffen.

---

### ALLOWLIST

| Pfad | Aktion |
|------|--------|
| `src/ui/popup-focus.ts` | NEU |
| `src/ui/__tests__/popup-focus.test.ts` | NEU |
| `src/ui/popup-manager.ts` | AENDERN (NUR: Z.5 Import, Z.28 entfernen, Z.156 Selektor, Z.173–185 closePopup) |
| `src/ui/event-handlers.ts` | AENDERN (NUR: Z.8 Import, Z.47–52 btn-popup-ok) |
| `src/ui/__tests__/popup-manager.test.ts` | AENDERN (NUR: ggf. Kommentar in Test 13) |

**NICHT ANFASSEN:**
- `src/main.ts` (341 Z, unverändert — `dispatch` + `renderApp` sind bereits synchron, kein zusätzlicher Focus-Call nötig)
- `src/state/game-state.ts` (298 Z, unverändert)
- `src/ui/army-selection.ts` (198 Z, unverändert)
- `src/domain/types.ts` (246 Z, unverändert)
- ALLE `tests/visual/*.spec.ts`-Dateien
- ALLE `src/ui/__tests__/army-selection*.test.ts`-Dateien

---

## SPEC_BRIEF-REFERENZEN (liest @worker)

- `specs/04-product/accessibility.md` §1.3: „Fokus kehrt nach Schließen zum auslösenden Element zurück" → präzisiert: zum AKTIVEN Screen-Container (bildschirm-agnostisch)
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #1: „Fokus nach OK auf P1-Auswahl"
- `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #2: „Fokus nach OK auf P2"
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #2: „Fokus auf P1-Auswahl" nach P1-Guidance-OK
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #5: „Fokus auf P2-Auswahl" nach P2-Guidance-OK
- `INTERACTION_BRIEF_G2.md` §POPUP-UI-FLOW #13: „Zurück ohne Sackgasse" → Fokus muss nach Screen-Wechsel auf neuem Screen landen
- `GATE_PLAN_G2.md` §G2-REWORK-C: Setup-Handoff-Flow (Option B) — `closePopup()` → `dispatch START_SETUP` → neuer Screen. Fokus MUSS auf neuem Screen sein, nicht verloren.

---

## TEST-SZENARIEN (Verifikation)

### Mechanische Checks (PFLICHT vor "done")
1. `npm run typecheck` — 0 Fehler
2. `npm test` — 100% grün (ALLE bestehenden Tests + 14 neue popup-focus-Tests)
3. `src/ui/popup-manager.ts` ≤200 Z (SOLL: ~194)
4. `src/ui/popup-focus.ts` ≤200 Z (SOLL: ~70)
5. `src/ui/__tests__/popup-focus.test.ts` ≤200 Z (SOLL: ~140)
6. `src/ui/event-handlers.ts` ≤200 Z (SOLL: ~151)

### Verhaltens-Checks (Fokus-Rückkehr)

| Szenario | Erwartung |
|----------|-----------|
| **P1-Guidance OK** | `closePopup()` → `restoreFocusAfterPopup()` → `[data-screen="army-selection"]` gefunden → erster sichtbarer `btn-select-roster-*` fokussiert (P1's Buttons) |
| **P2-Guidance OK** | `closePopup()` → `restoreFocusAfterPopup()` → P1's Select-Buttons `display:none`, P2's sichtbar → erster P2-Button fokussiert |
| **Summary Ändern** | `closePopup()` → beide confirmed → keine sichtbaren Select-Buttons → Screen-Container (`data-screen="army-selection"`) mit `tabindex=-1` fokussiert |
| **Summary Bestätigen** | `btn-popup-confirm` → `closePopup()` (fokussiert army-selection) → `showPopup({type:'setup-handoff'})` (Fokus im Popup) → User klickt OK → **setup-handoff-Flow (nächster Punkt)** |
| **setup-handoff OK** | `closePopup()` (fokussiert army-selection) → `dispatch START_SETUP` (DOM ersetzt, army-selection weg) → `focusCurrentScreen()` → `[data-screen="setup"]` mit `tabindex=-1` fokussiert ✅ |
| **Invalid OK** | `closePopup()` → keine Select-Buttons → Screen-Container fokussiert |
| **Kein [data-screen] im DOM** | `restoreFocusAfterPopup()` / `focusCurrentScreen()` werfen keinen Fehler (defensiv) |

### Entkopplungs-Check
- `resolvePopupState` in popup-manager.ts unverändert (pure function)
- `showPopup`-Signatur unverändert
- `closePopup`-Signatur unverändert (intern delegiert)
- `resolveScreenFocusTarget` ist pure (testbar ohne DOM-Setup außer dem übergebenen Element)
- `restoreFocusAfterPopup` und `focusCurrentScreen` sind impure (document.querySelector) — getestet mit jsdom

---

## REVIEWER

| Reviewer | Benötigt? | Prüft |
|----------|:---:|-------|
| @code-reviewer | ✅ PFLICHT | tsc, tests (100% grün inkl. 14 neue), 200-Zeilen-Limit alle Dateien, Immutability, keine toten Code-Pfade, I13 (data-testid unverändert), I6 (keine toten Pfade) |
| @rules-reviewer | ❌ | Keine @rule factIds |
| @game-designer | ✅ PFLICHT | Gegen `INTERACTION_BRIEF_G2.md` §POPUP-ZUSTÄNDE #1–#5: Fokus-Rückkehr auf P1/P2-Auswahl nach Guidance-OK; Summary/Invalid-Fokus auf Screen; **setup-handoff-OK → Fokus auf neuem `[data-screen="setup"]`** (nicht verloren); `specs/04-product/accessibility.md` §1.3: Fokus-Management nach Popup-Schließung |
| @visual-artist | ❌ | Keine neuen DOM/CSS-Strukturen (nur Fokus-Logik, kein visuelles Styling) |

---

## ABHÄNGIGKEITEN

- **Vorgänger:** G2-REWORK-C3 (popup-manager.ts mit dynamischen Summary-Werten + Fokus-Fix) — dessen Änderungen sind bereits im Code
- **Parallel:** G2-REWORK-C4 (Playwright Visual Test Sync) — benötigt diese Änderung für korrekte Fokus-Assertions nach setup-handoff
- **Unabhängig von:** G2-REWORK-C1 (army-selection.ts), G2-REWORK-C2 (event-handlers.ts dispatch-Entfernung) — diese sind bereits abgeschlossen

---

## GRÖSSENWARNUNGEN

| Datei | IST | Nach C3-FOCUS | Limit | Status |
|-------|:---:|:---:|:---:|:---:|
| `src/ui/popup-manager.ts` | 200 🔴 | ~194 (-6) | 200 | ✅ 97% |
| `src/ui/popup-focus.ts` | — | ~70 | 200 | ✅ 35% |
| `src/ui/__tests__/popup-focus.test.ts` | — | ~140 | 200 | ✅ 70% |
| `src/ui/event-handlers.ts` | 148 | ~151 (+3) | 200 | ✅ 76% |
| `src/ui/__tests__/popup-manager.test.ts` | 175 | ~175 (±0) | 200 | ✅ 88% |

---

## DESIGN-NOTIZEN

### Warum Extraktion statt Inline-Fix?

- **popup-manager.ts bei 200 Z** — JEDE zusätzliche Zeile sprengt das Limit. Extraktion ist die EINZIGE Option.
- **Bildschirm-agnostisch** — `[data-screen]` statt `[data-screen="army-selection"]` macht den Code zukunftssicher für G3 (setup), G4 (battle), etc.
- **Testbarkeit** — `resolveScreenFocusTarget` ist pure und nimmt das Screen-Element als Parameter → einfache Unit-Tests ohne globales DOM.

### Warum `focusCurrentScreen()` in event-handlers.ts und nicht in main.ts?

- `dispatch START_SETUP` → `renderApp` → `triggerPopupIfNeeded` läuft synchron. `triggerPopupIfNeeded` müsste raten ob ein Screen-Wechsel stattfand.
- In `event-handlers` ist der Kontext KLAR: setup-handoff-OK = Screen-Wechsel zu setup = Fokus auf neuen Screen.
- Kein `setTimeout` nötig — `dispatch` ist vollständig synchron (reduceAppState + renderApp + triggerPopupIfNeeded).
- Alternative in `main.ts`'s `triggerPopupIfNeeded` würde ALLE Screen-Wechsel fokussieren (auch ungewollte) und müsste zwischen „Screen-Wechsel nach Popup" und „Screen-Wechsel aus anderem Grund" unterscheiden. Zu komplex für 24GB-VRAM.

### Warum kein `triggerElement` mehr?

Das in `showPopup()` Z.95 gespeicherte `triggerElement` (`document.activeElement` zum Zeitpunkt des Popup-Öffnens) kann zwischen Öffnen und Schließen stale werden (Re-Render entfernt Buttons). Der C3-Ansatz (live `querySelector`) ist korrekt und wird beibehalten — nur jetzt in `popup-focus.ts` statt inline.

### `tabindex=-1`-Strategie

Divs sind standardmäßig nicht fokussierbar. `tabindex=-1` macht sie programmatisch fokussierbar (via `.focus()`), fügt sie aber NICHT in die Tab-Reihenfolge ein. Wird nur bei Bedarf gesetzt (wenn nicht bereits ein `tabindex` existiert). Dies ist der empfohlene Ansatz für Fokus-Management in Modals/Dialogen (WCAG 2.1, Understanding SC 2.4.3).
