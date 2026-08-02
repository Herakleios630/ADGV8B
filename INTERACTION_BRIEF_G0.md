# INTERACTION_BRIEF — G0: FOUNDATION
@gate: G0
@version: 1
@generated: 2026-08-02
@ist-sync: 2026-08-02 — Synchronisiert gegen finalen IST-Code: `src/main.ts`, `src/state/game-state.ts`, `tests/visual/capability-status.spec.ts`, `specs/04-product/visual-direction.md §1/§8`

> Scope: Ausschließlich read-only Foundation-Capability-Anzeige; keine Gameplay-Screens und keine GAME_VISION-§2-Schritte. @source: AGENTS.md SPEC_TRACE-Profilmatrix FOUNDATION; @source: FACT_AUDIT_G0.md §1; @source: DATA_BRIEF_G0.md §3.2

## FOUNDATION-CAPABILITY-STATUS

### UI-FLOW
| # | Aktion | Selector | Erwartung |
|---|--------|----------|-----------|
| 1 | Foundation-App automatisch öffnen | `[data-testid="foundation-capability-status"]` | Nach dem App-Start ohne Spieleraktion sichtbar; Read-only-Statusansicht; keine Gameplay-Aktion. @source: specs/03-game-flow/feature-gates.md §2; AGENTS.md §I1; specs/04-product/capability-states.md §§2–3; architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§14–24 |
| 2 | Capability-Eintrag inspizieren | `[data-testid="capability-row"]` | Status `placeholder`; Label „Coming Soon"; Canonical State unverändert. @source: specs/04-product/capability-states.md §§19–20, 36–50 |
| 3 | Nicht verfügbare Capability auswählen | `[data-capability-state="placeholder"]` | Keine Navigation und kein Phasen-Bypass. @source: architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§20–24 |
| 4 | Capability per Klick aktivieren (interaktiv) | `[data-testid="capability-row"]` | Klick → Toast `[data-testid="transient-message"]` mit „Coming Soon"; State UNVERÄNDERT (Identity). @source: src/main.ts §attachClickHandler; specs/04-product/capability-states.md §§38–43 |
| 5 | Capability per Tastatur aktivieren (Keyboard-Parität) | `[data-testid="capability-row"]` (fokussiert, Enter/Space) | Enter oder Space auf fokussierter Row → Toast „Coming Soon"; State UNVERÄNDERT. @source: src/main.ts §attachKeyHandler |
| 6 | Gesperrte Battle-Navigation anfordern | `[data-testid="capability-row"]` / dispatch | Toast „Capability noch nicht verfügbar"; keine Navigation. @source: src/main.ts §handleTransient; architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§26–29 |
| 7 | Toast schließen | `[data-testid="transient-message"]` | `DISMISS_TRANSIENT` entfernt aktiven Toast sofort (ohne setTimeout). @source: src/main.ts §handleTransient |

> G0-A01 ist AUTO: Es gibt keinen Klick, keinen zusätzlichen Dispatch und keinen zusätzlichen transienten Hinweis. Die erfolgreiche automatische Öffnung wird durch die Sichtbarkeit von `[data-testid="foundation-capability-status"]` sowie den bestehenden DOM-Werten in `§DOM-ATTRIBUTE` verifiziert. @source: GOLDEN_ACTIONS_G0.md §G0-A01; AGENTS.md §I1

> **Keyboard-Parität (IST):** Jede Capability-Row ist fokussierbar (`role="button"`, `tabindex="0"`) und reagiert auf Enter/Space identisch zum Klick (`ACTIVATE_CAPABILITY`-Dispatch). `aria-disabled="true"` bleibt SEMANTISCH und blockiert weder Klick noch Enter/Space (Task-Card G0-E Z.151; verifiziert in `src/__tests__/main.test.ts` §Keyboard-Parität). @source: src/main.ts §attachKeyHandler, §renderApp

### HEADLESS-INTENTS
| # | Intent | Erwarteter State |
|---|--------|-----------------|
| 1 | `dispatch({ type: "VIEW_CAPABILITY_STATUS" })` | Read-only-Ansicht; neue State-Referenz; `currentScreen = "foundation-capability-status"`, `readOnly = true`. @source: src/state/game-state.ts §VIEW_CAPABILITY_STATUS |
| 2 | `dispatch({ type: "ACTIVATE_CAPABILITY", capability: "battle.corps-activation" })` | `placeholder` wird abgewiesen; Identity (gleiche Referenz); keine Phasenänderung. @source: specs/04-product/capability-states.md §3; src/state/game-state.ts §ACTIVATE_CAPABILITY |
| 3 | `dispatch({ type: "NAVIGATE_TO", screen: "battle" })` | Nicht verfügbare Capability gibt keinen Übergang frei (Identity). @source: architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§26–29; src/state/game-state.ts §NAVIGATE_TO |
| 4 | `dispatch({ type: "DISMISS_TRANSIENT" })` | `ui.transientMessage = null`; aktiver Toast wird aus dem DOM entfernt. @source: src/state/game-state.ts §DISMISS_TRANSIENT; src/main.ts §handleTransient |

### DOM-ATTRIBUTE
| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---------|----------|:------------:|-----------------|
| `[data-screen]` | `data-screen` | 1 | `foundation-capability-status`. @source: specs/04-product/capability-states.md §§12–15 |
| `[data-testid="foundation-capability-status"]` | `data-read-only` | 1–4 | `true`. @source: architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§20–24; src/main.ts §renderApp |
| `[data-testid="foundation-capability-status"]` | `data-screen` | 1 | `foundation-capability-status`. @source: src/main.ts §renderApp |
| `[data-testid="capability-row"]` | `data-capability-state` | 1,2 | `placeholder`. @source: specs/04-product/capability-states.md §§19–20, 36–43 |
| `[data-testid="capability-row"]` | `data-capability-id` | 1–5 | Capability-ID aus Manifest (z.B. `battle.corps-activation`). @source: src/main.ts §renderApp |
| `[data-testid="capability-row"]` | `aria-disabled` | 2,3 | `true`. @source: specs/04-product/capability-states.md §§40–43 |
| `[data-testid="capability-row"]` | `role` | 1–5 | `button`. @source: src/main.ts §renderApp (Keyboard-Parität) |
| `[data-testid="capability-row"]` | `tabindex` | 1–5 | `0`. @source: src/main.ts §renderApp (Keyboard-Parität) |
| `[data-testid="transient-message"]` | `class` | 4,5 | `toast-hint`. @source: src/main.ts §showToast |
| `<td>` (2. Zelle) | textContent | 2 | `Coming Soon` (bei `placeholder`). @source: specs/04-product/capability-states.md §2; src/main.ts §PLACEHOLDER_LABEL |

### TRANSIENT-EVENTS
| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|----------|----------|--------|:-------------:|
| Capability nicht verfügbar | Aktivierungsversuch bei `placeholder` (Klick ODER Enter/Space) | Toast „Coming Soon"; 3s auto-dismiss; Canonical State unverändert. @source: specs/04-product/capability-states.md §§38–43; src/main.ts §showToast | HINWEIS |
| Phasenwechsel blockiert | Navigation ohne verfügbare Capability | Toast „Capability noch nicht verfügbar"; kein Bypass. @source: architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§21–29; src/main.ts §TOAST_NAVIGATION_BLOCKED_MESSAGE | HINWEIS |
| Toast-Dismiss | `DISMISS_TRANSIENT` | Aktiver Toast wird sofort entfernt (ohne Timeout). @source: src/main.ts §handleTransient | HINWEIS |

> **Toast-Verhalten (IST):** `TOAST_AUTO_DISMISS_MS = 3000`; Concurrency — alter Toast wird vor neuem entfernt (`removeActiveToast`); Toast ist rein DOM-basiert, kein Canonical State. @source: src/main.ts §TOAST_AUTO_DISMISS_MS, §showToast

### DESIGN-TOKENS (Foundation-Ansicht — IST-Sync)
Implementiert in `src/main.ts §injectFoundationStyles`; Quellen: `specs/04-product/visual-direction.md §1` (Panels/Grid/Parchment), `§8` (Font-Fallback).

| Token | Wert | Verwendung | @source |
|-------|------|-----------|---------|
| Panel-Hintergrund | `#1a1a2e` (dark) | Container, Toast | visual-direction.md §1 (Panels) |
| Text (light parchment) | `#e0d5c0` | Container-Text, h1 | visual-direction.md §1 (Panels) |
| Border/Grid | `#c4b599` | Container-Border, Tabellen-Zellen, deaktivierte Rows | visual-direction.md §1 (Grid) |
| Parchment (Board) | `#d4c5a9` | Referenz (Board-Hintergrund, nicht in Foundation-Ansicht genutzt) | visual-direction.md §1 (Board background) |
| Font | `Georgia, "Times New Roman", serif` | Container-Font (Fallback serif) | visual-direction.md §8 (Fallback) |
| Fokus-Indikator | `outline: 2px solid #e0d5c0` | `:focus-visible` auf Capability-Row (Keyboard-Parität) | src/main.ts §injectFoundationStyles |
| Toast-Position | `position: fixed; bottom: 24px; left: 50%` | Toast unten zentriert | src/main.ts §injectFoundationStyles |

> Hinweis: Die Foundation-Ansicht nutzt NUR Panel/Text/Grid/Font-Tokens (Domäne `visual-direction.md §1`/`§8`). Board-/Unit-/Terrain-Tokens (§2–§7, §11) sind für spätere Gates (G2+) reserviert und in G0 NICHT aktiv.
