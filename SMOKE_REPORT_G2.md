@gate: G2
@version: 1
@generated: 2026-08-03

# SMOKE_REPORT_G2 — PASS

## Sequenz
| Schritt | Action | Erwartung | Ergebnis |
|---:|---|---|:---:|
| 0 | `createInitialState()` | `currentScreen=start`, `phase=start`, definiert | ✅ |
| 1 | `LOAD_ROSTERS` | 6 gültige Roster, INVALID ausgeschlossen | ✅ |
| 2 | `NAVIGATE_TO army-selection` | Screen Army Selection, Auswahl reset, Validation invalid | ✅ |
| 3 | `SELECT_ARMY P1 / roster.09-assyrian-empire-sargonid.200` | P1 gesetzt, P2 fehlt, Validation invalid | ✅ |
| 4 | `CONFIRM_ARMY P1` | P1 bestätigt, aktiver Spieler P2, Validation invalid | ✅ |
| 5 | `SELECT_ARMY P2 / roster.17-ancient-bedouin.200` | P2 gesetzt, beide Roster strukturell gültig | ✅ |
| 6 | `CONFIRM_ARMY P2` | P2 bestätigt, `selectCanStartSetup=true` | ✅ |
| 7 | `START_SETUP` | `currentScreen=setup`, `lifecycle.phase=setup`, kein Phasen-Bypass | ✅ |

## Guards
- START_SETUP vor P2-Auswahl: Identity-State ✅
- START_SETUP vor Bestätigung beider Spieler: Identity-State ✅
- Ungültige Roster-ID: State unverändert ✅
- Spiegelmatch laut Reducer erlaubt ✅
- Kein `undefined`, kein Deadlock ✅

## Ergebnis
`POST-BUILD-SMOKE G2: PASS`
`State-Machine-Durchlauf: 8/8 Übergänge definiert`
