# PLAYABILITY_REVIEW_G0 — FOUNDATION
@gate: G0
@version: 1
@generated: 2026-08-02
@profile: FOUNDATION
@scope: Root-App-Bootstrap, sichtbare Capability-Statusanzeige und Placeholder-States
@source-scope: `GOLDEN_ACTIONS_G0.md`, `SPEC_TRACE_G0.md`, `INTERACTION_BRIEF_G0.md`, `DATA_BRIEF_G0.md`, `FACT_AUDIT_G0.md`

## DATA-CHECK

| Anforderung | Quelle | Geeignet für G0 | Bewertung |
|---|---|:---:|---|
| Root-App und sichtbare Anwendung | `specs/03-game-flow/feature-gates.md §2`; `AGENTS.md §I1` | Ja als Bauziel | Vor Bootstrap noch fehlend; G0 erstellt sie. |
| Capability-Statusanzeige | `INTERACTION_BRIEF_G0.md §FOUNDATION-CAPABILITY-STATUS`; `architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §§14–24` | Ja | Flow, Intents und Attribute definiert. |
| Placeholder-Status | `specs/04-product/capability-states.md §§1–3` | Ja | `placeholder`, Coming Soon, keine Mutation/kein Bypass. |
| Konkrete Armeen/Gameplay-Daten | `DATA_BRIEF_G0.md §§3.1, 4`; `SPEC_TRACE_G0.md §§12–16` | Nicht erforderlich | Nicht aktiver FOUNDATION-Scope. |
| Foundation-Facts | `FACT_AUDIT_G0.md §§2.1–2.6` | Ja | Relevante Facts laut Audit vorhanden. |

## Geprüfte Spieler-Aktionen

| Aktion | Quelle | Ergebnis |
|---|---|:---:|
| Foundation-App öffnen | `specs/03-game-flow/feature-gates.md §2`; `AGENTS.md §I1` | ✅ |
| Capability-Status ansehen | `INTERACTION_BRIEF_G0.md §UI-FLOW #1–2`; `ADR-005 §§14–24` | ✅ |
| Placeholder inspizieren | `capability-states.md §§1–2`; `INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE` | ✅ |
| Placeholder aktivieren | `capability-states.md §3`; `ADR-005 §§20–24` | ✅ abgewehrt |
| Battle-Navigation anfordern | `INTERACTION_BRIEF_G0.md §HEADLESS-INTENTS #3`; `ADR-005 §§26–29` | ✅ blockiert |
| Placeholder automatisch darstellen | `capability-states.md §§1–2`; `INTERACTION_BRIEF_G0.md §DOM-ATTRIBUTE` | ✅ |
| Foundation-Status unverändert lassen | `capability-states.md §3`; `ADR-005 §§20–29` | ✅ |
| Spätere Capabilities anzeigen | `SPEC_TRACE_G0.md §§24–36`; `capability-states.md §1` | ✅ |

## Playability-Urteil

✅ APPROVED. Alle acht FOUNDATION-Aktionen sind innerhalb des G0-Scope regel- und produktkonform beschrieben. Die Ausführung setzt voraus, dass der Bootstrap die Root-App erstellt und `npm run dev` eine sichtbare Anwendung startet. Das ist ein G0-Bauziel, kein Daten-Gap. @source: `specs/03-game-flow/feature-gates.md §2`; `AGENTS.md §I1`; `DATA_BRIEF_G0.md §4`

Keine GAME_VISION-§2-Gameplay-Aktion wurde erfunden oder in G0 aufgenommen. @source: `SPEC_TRACE_G0.md §§12–16`; `AGENTS.md §SPEC_TRACE-Profilmatrix FOUNDATION`
