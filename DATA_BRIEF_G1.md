# DATA_BRIEF_G1 — UI_PRODUCT: Start-Screen & Army-Selection

@gate: G1
@version: 3
@generated: 2026-08-02

> Pipeline-Schritt [0.5] – DATA DISCOVERY
> @worker-pro: Jede Behauptung mit @source. Existenz ≠ Eignung.

---

## 1. WAS G1 BRAUCHT (GAME_VISION.md)

### §4 — START-SCREEN & ARMY-SELECTION
@source: `GAME_VISION.md` §4

| Anforderung | Prioritaet |
|------------|:---:|
| START-SCREEN: Titel "ART DE LA GUERRE", Untertitel "ONLINE V2" | 🔴 |
| Buttons: "Neues Spiel" (aktiv), "Szenario laden" + "Optionen" (deaktiviert) | 🔴 |
| ARMY-SELECTION: Liste verfuegbarer Armeen aus `data/` mit Name, 200 Pkt, Einheiten-Uebersicht | 🔴 |
| P1 waehlt → P2 waehlt → "Start Setup" aktiv wenn BEIDE gewaehlt | 🔴 |
| Skalierung: 40+ Armeen (Cards/Dropdown/Suche/Filter) | 🟡 |

### §3 — Daten-Reife
@source: `GAME_VISION.md` §3

2 FERTIGE Armeen (200 Pkt, 3 Corps, konkrete Einheiten) mit Typ, Kategorie, Base-Groesse, Cohesion, Corps, Qualitaet.

---

## 2. DATEN-INVENTAR & EIGNUNG

### Army-List-Kataloge (4)
@source: `data/army-lists/*.json`

| # | Datei | Armee | Command | Troops |
|:--:|-------|-------|:---:|:---:|
| 1 | `09-assyrian-empire-sargonid.json` | Assyrian Empire (745–609 BC) | 6 | 13 |
| 2 | `17-ancient-bedouin.json` | Ancient Bedouin (3000–300 BC) | 2 | 8 |
| 3 | `32-phoenicians-of-cyprus.json` | Phoenicians of Cyprus (1000–330 BC) | 3 | 12 |
| 4 | `34-indus-valley.json` | Indus Valley (2700–1500 BC) | 3 | 6 |

**⚠️ KATALOGE, KEINE ROSTER.** Jeder `troops[]`-Eintrag hat `sharedPool: {min, max}` — Bandbreiten, keine feste Einheiten-Anzahl. `profiles[].type` sind freie Strings ("Heavy chariot impact", "Light camelry bow"), KEIN Category-Enum. `profiles[].quality` = `"elite"|"ordinary"|"mediocre"` — direkt nutzbar. ✅

### Regel-Tabellen
@source: `data/tables/`

| Tabelle | Inhalt | G1-Nutzen |
|---------|--------|:---:|
| `Table_Page_7.json` | Base Sizes (12 Kategorien) | 🟡 Preview |
| `Table_Page_81_Top.json` | Commander + Camp Kosten | 🟡 Budget |
| `Table_Page_81_Middle.json` | Foot Unit Kosten (14×3) | 🟡 Punkte |
| `Table_Page_81_Bottom.json` | Mounted Unit Kosten (9×2-3) | 🟡 Punkte |

### G0-Code-Basis (Post-Foundation)
@source: `src/domain/types.ts`, `src/state/game-state.ts`

`ScreenId` enthaelt `'start'` und `'army-selection'` ✅. `Action.NAVIGATE_TO` existiert ✅. `AppState.players` ist `readonly Player[]` (leer initial) ✅.
**ABER:** Reducer blockiert alle Navigation ausser `'foundation-capability-status'` (`game-state.ts:82`). ❌

### Relevante Specs (Top 4)
@source: `specs/`, `facts/`

| Spec/Fact-Domain | G1-Relevanz |
|------|:---:|
| `specs/04-product/screen-flows.md` §1-2 | 🔴 START-Screen Layout (6 Buttons statt GAME_VISION's 3 — screen-flows ist verbindlich) |
| `specs/04-product/visual-direction.md` §1, §7-8 | 🔴 Farbpalette (panels #1a1a2e, text #e0d5c0, grid #c4b599, parchment #d4c5a9), Font Georgia/serif |
| `specs/04-product/capability-states.md` §1-3 | 🔴 START + Army Builder als `placeholder` → G1 macht START `playable` |
| `facts/army-builder/` (20 facts) | 🔴 Datenmodell, Validierung, Screen-Flow |

---

## 3. GAPS (gegen GAME_VISION.md §3–4)

@source: `GAME_VISION.md` §3, §4; `data/army-lists/`; `src/state/game-state.ts`

| # | Gap | Schwere | Blockiert G1? |
|:--:|------|:-------:|:---:|
| 🔴1 | **Kein START-SCREEN.** G0 zeigt nur `foundation-capability-status`. Kein DOM-Code fuer Titel, Buttons. | HOCH | ✅ |
| 🔴2 | **Kein ARMY-SELECTION-Screen.** Kein DOM-Code fuer Armee-Liste, P1/P2-Auswahl, "Start Setup". | HOCH | ✅ |
| 🔴3 | **Kataloge ≠ Roster.** GAME_VISION verlangt "Einheiten-Uebersicht", aber JSONs haben nur Bandbreiten. Fuer G1-Minimum: Zeige Name/Region/Command/Troop-Count. | HOCH | 🟡 (Minimum ok) |
| 🔴4 | **Kein Type-String→Category-Mapping.** "Heavy swordsmen"→HI, "Light camelry bow"→LH? "Light chariot bow"→HCh? 30+ freie Strings, kein deterministisches Mapping zu 13 TroopCategory-Werten. | HOCH | ✅ (benoetigt fuer Kategorie-Anzeige) |
| 🟡5 | **Keine Corps-Struktur in Katalogen.** Army-List-JSONs haben keine Corps (=Roster-Konzept). | MITTEL | ❌ G2 |
| 🟡6 | **State-Navigation blockiert.** Reducer laesst nur `foundation-capability-status` zu. Neue Actions (SELECT_ARMY) und erweiterte NAVIGATE_TO noetig. | MITTEL | ✅ |
| 🟡7 | **I5 Canvas-Aenderung in DOM-Gate.** UI_PRODUCT-Profil verlangt Canvas-Aenderung, aber START+ARMY-SELECTION sind DOM-basiert. Loesung: statisches Parchment-Canvas als Hintergrund. | MITTEL | 🟡 |

---

## 4. IMPLIKATIONEN FUER G1-SUBTASKS

@source: Gaps #1–#7; AGENTS.md I12, I13

1. START-SCREEN bauen (DOM: Titel, Buttons, data-testid) — `src/ui/start-screen.ts` (NEU)
2. ARMY-SELECTION bauen (DOM: Armee-Liste, P1/P2-Auswahl, data-testid) — `src/ui/army-selection.ts` (NEU)
3. Reducer oeffnen: NAVIGATE_TO fuer `'start'`, `'army-selection'`; neue Action SELECT_ARMY — `src/state/game-state.ts` (AENDERN)
4. Type→Category-Mapping als separates Konstanten-Modul — `src/constants/type-to-category.ts` (NEU)
5. Army-List-Daten laden und an UI uebergeben (Engine→UI-Verdrahtung, I12)
6. Minimales Canvas-Element (Parchment-Hintergrund) fuer I5
7. Capability-Manifest aktualisieren: `'start': 'playable'`

---

## 5. FALLSTRICKE

@source: `data/army-lists/`; `specs/04-product/`; AGENTS.md Profil-Matrix

1. **Kataloge ≠ Roster:** Kein Code darf Army-List-Eintraege als konkrete Einheiten behandeln. Fuer G1 reicht Metadaten-Anzeige (Name, Region, Command, Anzahl Eintraege).
2. **Type-Mapping nicht trivial:** "Light chariot bow" (HCh? LH?), "Medium camelry" (Cv? Ct?), "Bowmen" ohne Praefix (LMI?). Mapping muss designed werden, nicht ad-hoc — 30+ Strings auf 13 Kategorien.
3. **State-Breaking-Change:** G0 geht von `currentScreen === 'foundation-capability-status'` aus. G1 bricht diese Annahme. G0-Tests (`game-state.test.ts`, `main.test.ts`) muessen mit aktualisiert werden.
4. **I5 Canvas-Pflicht:** UI_PRODUCT verlangt Canvas-Aenderung. START+ARMY-SELECTION sind reines DOM. Parchment-Hintergrund-Canvas ist die minimale Loesung.
5. **Army-Builder-Facts ignorieren:** `facts/army-builder/` definiert komplexe Builder-Logik (Commander-Choices, Camp, Validierung). G1 braucht NUR Army-IDENTIFIKATION, nicht den Builder. Builder = eigener Screen ausserhalb New-Game-Flow.
6. **Screen-Flows vs GAME_VISION:** Screen-Flows zeigt 6 Buttons (New Game, Army Builder, Load, Replay, AI Match, Options), GAME_VISION nur 3. Screen-Flows ist verbindlich.
7. **Skalierbarkeit:** 4 Army-Lists jetzt, aber GAME_VISION verlangt 40+. UI-Struktur muss Cards/Dropdown vorsehen, keine fixe 4-Element-Liste.

---

## 6. QUELLEN

@source: `data/`, `specs/`, `facts/`, `src/`

| Kategorie | Anzahl | Wichtigste G1-relevant |
|-----------|:-----:|------|
| Army-List-Kataloge | 4 | Alle 4 relevant |
| Regel-Tabellen | 17 | Pages 7, 81 (Top/Middle/Bottom) |
| Facts (56 Domaenen) | 1.200+ | army-builder (20), army-composition (8), troop-types (26), units-and-bases (13), standard-200 (19), feature-gates (13) |
| Specs (01-regelwerk) | 45 | army-builder, army-composition, troop-types |
| Specs (04-product) | 16 | screen-flows, visual-direction, capability-states |
| Specs (05-lessons) | 12 | state-architecture, ui-performance, dependency-management |
| G0-Code | 10 Dateien | types.ts, game-state.ts, main.ts |
