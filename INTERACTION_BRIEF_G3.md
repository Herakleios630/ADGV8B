# INTERACTION_BRIEF — G3: SETUP (Initiative → Dismounting → Battle Start)

@gate: G3
@version: 1
@generated: 2026-08-05
@profile: STATE_MACHINE
@scope: EINZIGER Screen des Gates = SETUP. Setup-State-Machine in Schritten: Initiative → Rollenwahl → Region → Terrain-Auswahl/-Platzierung/-Anpassung → Camps → Battle Plans (PRIVAT) → Privacy → Ambush-Marker (PRIVAT, inkl. Corps-Auswahl je Marker) → Deployment → Dismounting → Setup-Abschluss. KEINE neuen Screens ausserhalb SETUP; Battle-HUD/Victory-Screen sind G4+.
@source: GAME_VISION.md §4 SETUP (Schritte 5–20) + §2 Schritte 2–10; specs/02-architektur/ui-layout.md §Left Panel („Setup: Terrain-Platzierung, Deployment-Schritte") + §Programm-Flow (Setup-Phase); specs/01-regelwerk/phase-setup.md §setup-sequence, §initiative-actions, §terrain, §camps-fortifications, §battle-plans, §ambush-markers, §deployment-actions, §dismounting, §end-condition, §privacy-screens, §dismounting-ui; specs/01-regelwerk/terrain-and-setup.md §initiative, §terrain-selection, §terrain-adjustment, §camps-fortifications, §battle-plan, §ambushes, §deployment, §dismounting; specs/01-regelwerk/hidden-info.md §setup-state-visibility, §visibility-modes; specs/04-product/board-interaction.md; AGENTS.md I10/I12/I13
> [0.86]-SYNC: User-PASS-Entscheidungen (1)–(10) vom 2026-08-05 verbindlich synchronisiert — gemeinsame Dice-Engine, River/Road/Village/Coastal Zone = PASS_2, Ambush-Inhalt = PASS_2, Marker→Corps-Auswahl Pass 1, Flank-March exklusiv, Deployment-UX (Corps-Popup/Preview/Drag-and-Drop/Snapping/Sicherheits-Popup), Terrain-Mengen-Tabelle + freie Platzierung. Details siehe GOLDEN_ACTIONS_G3.md §[0.86]-SYNC.

---

## SETUP-SCREEN — GRUNDATTRIBUTE

| Element | Attribut | Erwartung |
|---|---|---|
| Screen | `data-testid` | `screen-setup` |
| Screen | `data-screen` | `setup` |
| Phasen-Anzeige | `data-testid` | `setup-phase-indicator` |
| Phasen-Anzeige | `data-setup-phase` | `initiative` \| `region` \| `terrain` \| `camps` \| `battle-plans` \| `ambush` \| `deployment` \| `dismounting` \| `complete` |
| Spielfeld-Canvas | `data-testid` | `battlefield-canvas` |
| Canvas-Entities | `data-unit`, `data-x-ud`, `data-y-ud` | Pro deployter Einheit (I13); Werte = UnitInstance-Pose |
| Canvas-Entities | `data-terrain-key`, `data-camp-owner` | Pro Terrain-/Camp-Stück |
| Aktiver Spieler | `data-player` | `P1` oder `P2` |
| Zustands-Status | `data-setup-status` | `in-progress` \| `phase-complete` \| `complete` |
| Feedback | `data-testid` | `setup-status` (`aria-live="polite"`) |

---

## §INITIATIVE — Würfeln + Rollenwahl

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Initiative-Wert berechnen | `[data-testid="btn-calculate-initiative"]` | Initiative-Werte P1+P2 angezeigt (aus Commander-Values + Scouting); `btn-roll-initiative` enabled |
| 2 | Initiative würfeln (expliziter Würfel-Akt) | `[data-testid="btn-roll-initiative"]` | Würfelergebnisse über gemeinsame Dice-Engine (dice-engine, seeded RNG); Differenz (max +4), Gewinner in `initiative-result` angezeigt; 3D-Würfel = PASS_2 (G3-P2-07) — Anzeige als Werte |
| 3 | Rolle wählen (Gewinner) | `[data-testid="btn-choose-attacker"]` / `[data-testid="btn-choose-defender"]` | `data-selected-role` gesetzt; NUR Gewinner aktiv; Region-Phase wird aktiv |
| 4 | Zurück / neu würfeln (vor Rollenwahl) | `[data-testid="btn-roll-initiative"]` | Re-Roll bis Rollenwahl bestätigt (kein Rollback nach CHOOSE_ROLE) |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `CALCULATE_INITIATIVE` | `game.setup.initiative.calculated = true`; Werte = `floor(Summe CV/2) + Strategist + Scouting` je Spieler |
| 2 | `ROLL_INITIATIVE` (dice-engine) | `initiative.winner` gesetzt; Differenz max +4 auf Würfelergebnis addiert |
| 3 | `CHOOSE_ROLE` (role: attacker\|defender) | `game.setup.roles` gesetzt; nur Gewinner; Folge-Phase `region` |
| 4 | `SELECT_REGION` | `game.setup.region` gesetzt; Terrain-Phase aktiv |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="initiative-result-p1"]` | `data-initiative-value` | 1–2 | Zahlenwert P1 |
| `[data-testid="initiative-result-p2"]` | `data-initiative-value` | 1–2 | Zahlenwert P2 |
| `[data-testid="initiative-winner"]` | `data-initiative-winner` | 2 | `P1` oder `P2` |
| Rollen-Buttons | `data-selected-role` | 3 | `attacker` oder `defender` |
| Rollen-Buttons | `data-role-locked` | 3 | `true` (nach Bestätigung) |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Initiative-Ergebnis | Nach `ROLL_INITIATIVE` (dice-engine) | P1-Wert, P2-Wert, Differenz, Gewinner | BLOCKEND |
| Rollenwahl | Nach `CHOOSE_ROLE` | Attacker/Defender + wer ist dran | BLOCKEND |

---

## §REGION — Region wählen (Attacker)

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Region wählen | `[data-testid="region-select"]` | MVP: genau eine legale Region (Plain-Default via `army-list-region-mapping.json`); `btn-confirm-region` enabled |
| 2 | Region bestätigen | `[data-testid="btn-confirm-region"]` | `data-selected-region` gesetzt; Terrain-Phase aktiv |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `SELECT_REGION` (regionKey: `plain`) | `game.setup.region = "plain"`; Compulsory Terrain (`field`) aus `terrain-region-model.json` |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="region-select"]` | `data-region-options` | 1 | Anzahl legaler Regionen der Armee-Liste (MVP: 1) |
| `[data-testid="region-select"]` | `data-selected-region` | 2 | `plain` |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Region gewählt | `SELECT_REGION` | Region + Compulsory Terrain | HINWEIS |

---

## §TERRAIN — Auswahl, Platzierung, Anpassung

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Optionale Terrain-Stücke über Mengen-Tabelle wählen (2–4) | `[data-testid="terrain-qty-inc-{terrainKey}"]` / `[data-testid="terrain-qty-dec-{terrainKey}"]` | Mengen-Tabelle mit +/-; Quota gem. Region-Verfügbarkeit (max 2 identisch, min 2 auf Feld); River/Coastal/Village/Road in G3 NICHT wählbar (PASS_2 G3-P2-06 — Typen im Datenmodell = vorbereitet); Compulsory (Defender) automatisch; Auswahlreihenfolge frei |
| 2 | Terrain-Selektion bestätigen | `[data-testid="btn-confirm-terrain-selection"]` | Platzierungs-Reihenfolge aktiv (regelgebunden: Compulsory → abwechselnd, Defender beginnt; River/Village/Road-Reihenfolge = PASS_2) |
| 3 | Platzierungswurf auslösen (expliziter Würfel-Akt) | `[data-testid="btn-roll-placement"]` | Würfel-Ergebnis über gemeinsame Dice-Engine (dice-engine) angezeigt; danach freie legale Platzierung ohne Raster (User-Designentscheidung [0.86](10); Restriktionen F58/F68/F69 bleiben autoritativ) |
| 4 | Terrain platzieren | Canvas-Klick/Drag auf `battlefield-canvas` | Stück frei innerhalb legaler Grenzen platziert (keine Überlappung, Edge-Abstände, Balance-Regel, Size-Bounds); initiale Rotation frei innerhalb erlaubter Bedingungen |
| 5 | Terrain anpassen (optional) | `[data-testid="btn-adjust-terrain"]` + `[data-testid="btn-roll-adjustment"]` (1D6, dice-engine) | Adjustment-Tabelle (F71): 1–2 bleibt, 3–4 4 UD, 5 6 UD/rotieren, 6 6 UD/rotieren+entfernen; Attacker zuerst, dann Defender; Adjustment-Rotation regelgebunden |
| 6 | Terrain-Phase abschließen | `[data-testid="btn-confirm-terrain-phase"]` | Camps-Phase aktiv |

> PASS_2-Hinweis: River/Coastal 4+-Wurf, Village-Defender 4+-Wurf und „Road zuletzt" (inkl. Sektor-Würfe, Brücke/Furt) sind NICHT Teil der G3-Platzierung — siehe GOLDEN_ACTIONS_G3.md G3-P2-06.

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `SELECT_COMPULSORY_TERRAIN` | Compulsory (Region→`regions[].compulsoryTerrain`) im `terrainPieces[]` |
| 2 | `SELECT_OPTIONAL_TERRAIN` (2–4, Mengen-Delta) | Auswahl validiert gegen `availability`-Matrix (Quota, max 2 identisch, min 2 auf Feld); PASS_2-Typen (River/Road/Village/Coastal) nicht wählbar |
| 3 | `ROLL_TERRAIN_PLACEMENT` (dice-engine) → `PLACE_TERRAIN` | Würfel-Ergebnis gespeichert; Stück legal platziert (keine Überlappung, Balance-Regel, Size-Bounds); freie Position ohne Raster-Zwang |
| 4 | `ADJUST_TERRAIN` / `REMOVE_TERRAIN` | Adjustment-Attempts aus Anzahl gewählter Stücke (2→2, 3→1, 4→0; Compulsory zählt nicht); Rotation nur regelgebunden (F71) |
| 5 | `PLACE_CAMP` (siehe §CAMPS) | Camp-Position in Deployment-Zone gesetzt |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="terrain-selection-list"]` | `data-selected-count` | 1–2 | Anzahl gewählter Stücke (2–4) |
| `[data-testid="terrain-qty-{terrainKey}"]` | `data-qty` | 1 | gewählte Menge je Typ |
| `[data-testid="btn-roll-placement"]` | `data-dice-result` | 3 | Würfel-Ergebnis (dice-engine) |
| Canvas-Stück | `data-terrain-key` | 4 | `field` \| `hill` \| `wood` \| … (aus `terrain-region-model.json`; PASS_2-Typen nicht platzierbar) |
| Canvas-Stück | `data-x-ud`, `data-y-ud` | 4 | Position des Stücks (frei, ohne Raster) |
| Canvas-Stück | `data-rotation` | 4–5 | initiale Rotation frei; nach Adjustment regelgebunden |
| Phasen-Anzeige | `data-placement-order` | 2–5 | `compulsory` → `alternating` (River/Village/Road-Schritte = PASS_2) |
| Phasen-Anzeige | `data-adjustment-attempts` | 5 | 0–2 (verbleibende Versuche) |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Platzierungswurf | `btn-roll-placement` (dice-engine) | Würfel-Ergebnis; danach freie legale Platzierung | HINWEIS |
| Balance-Regel | `PLACE_TERRAIN` | Stück wird in ärmerer Hälfte platziert | HINWEIS |
| Adjustment-Ergebnis | `ADJUST_TERRAIN` | Verschieben/Rotieren/Entfernen (Rotation regelgebunden) | HINWEIS |

---

## §CAMPS — Camp platzieren

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Camp platzieren (Defender zuerst) | Canvas-Klick auf `battlefield-canvas` + `[data-testid="btn-place-camp"]` | Camp in eigener Deployment-Zone; an Edge oder neben River/Coastal; Fortified überall in Zone; nicht auf Road; Open Terrain + 1 UD Passage |
| 2 | Camp bestätigen | `[data-testid="btn-confirm-camp"]` | Nächster Spieler platziert; nach beiden → Battle-Plans-Phase |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `PLACE_CAMP` (Defender) | `game.setup.camps[defender]` gesetzt |
| 2 | `PLACE_CAMP` (Attacker) | `game.setup.camps[attacker]` gesetzt; beide Pflicht-Camps vorhanden (F19) |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| Canvas-Camp | `data-camp-owner` | 1–2 | `P1` / `P2` |
| Canvas-Camp | `data-camp-type` | 1–2 | `standard` \| `fortified` \| `sacred` (aus Roster) |
| Canvas-Camp | `data-x-ud`, `data-y-ud` | 1–2 | Camp-Position |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Camp platziert | `PLACE_CAMP` | Wer, Typ, Position | HINWEIS |

---

## §BATTLE-PLANS (PRIVAT) — relative Corps-Positionen + Flank March + Ambush-Plan

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Battle-Plan öffnen (Spieler X) | Privacy-Screen → `[data-testid="btn-privacy-ready"]` | NUR eigener Battle-Plan sichtbar; Gegner-Daten unterdrückt |
| 2 | Corps-Feld zuordnen (EXKLUSIV) | `[data-testid="battle-plan-{corpsId}"]` → Optionen | `left` \| `center` \| `right` \| `flank-march`; **exklusiv (User-Entscheidung [0.86](5)):** Flank-March-Corps verschwindet aus links/zentrum/rechts und wird NUR unter flank-march geführt; min 1 Corps auf dem Feld (nicht alle Flank March) |
| 3 | Flank-March-Edge wählen | `[data-testid="flank-march-edge-select"]` | `left` oder `right`; 1 Flank March max |
| 4 | Ambush-Plan (Marker→Corps) festlegen | `[data-testid="battle-plan-ambush-corps-{corpsId}"]` | JE Marker eigene Corps-Auswahl; mehrere Marker dürfen dasselbe Corps; Flank-March-Corps NIE Ambush-Truppen; vollständiges Nicht-Flank-Corps darf vollständig Ambush sein (F125). Unit-Inhalt (Units→Marker) = PASS_2 (G3-P2-05) |
| 5 | Battle-Plan bestätigen | `[data-testid="btn-confirm-battle-plan"]` | PRIVAT gespeichert; Privacy-Screen für Gegner-Handoff |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `DECLARE_BATTLE_PLAN` (corpsId → Feld) | `game.setup.battlePlans[player]` gesetzt (PRIVAT, canonical); Feld-Zuordnung exklusiv (left/center/right XOR flank-march) |
| 2 | `DECLARE_FLANK_MARCH` (corpsId, edge) | Flank-March-Deklaration + Entry-Edge (PRIVAT); max 1; Corps aus left/center/right entfernt |
| 3 | `DECLARE_AMBUSH_PLAN` (markerId → corpsId) | Marker→Corps-Zuordnung (PRIVAT); Flank-March-Corps ausgeschlossen (F139); F125 erlaubt ganzes Corps in Ambush |
| 4 | `CONFIRM_BATTLE_PLAN` | Nächster Spieler (Privacy-Screen); danach Ambush-Phase |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="battle-plan-{corpsId}"]` | `data-battle-plan-field` | 1–2 | `left` \| `center` \| `right` \| `flank-march` |
| `[data-testid="battle-plan-{corpsId}"]` | `data-flank-exclusive` | 2 | `true` bei flank-march (nicht in left/center/right gelistet) |
| `[data-testid="flank-march-edge-select"]` | `data-flank-edge` | 3 | `left` oder `right` |
| `[data-testid="battle-plan-ambush-corps-{corpsId}"]` | `data-ambush-plan-corps` | 4 | Marker-IDs, denen dieses Corps zugeordnet ist |
| Privacy-Overlay | `data-private-step` | 1 | `battle-plans` |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Privacy-Screen | Vor/nach jeder privaten Aktion | „Spieler X aktiv — Gegner bitte wegblicken" | BLOCKEND |
| Battle-Plan bestätigt | `CONFIRM_BATTLE_PLAN` | Spieler-Wechsel | HINWEIS |

---

## §PRIVACY — Hotseat-Handoff / Player-View

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Privacy-Overlay erscheint | `[data-testid="privacy-overlay"]` | Vollbild-Overlay mit aktivem Spieler; keine Spiel-Infos sichtbar (Hotseat-Handoff-Suppression). **Vollständige Privacy-Overlay-Funktion = PASS_2 (G3-P2-02, User-Entscheidung [0.86](6)) — MVP: Hotseat-Manual-Handoff + playerView-Suppression** |
| 2 | Handoff bestätigen | `[data-testid="btn-privacy-ready"]` | Overlay schließt; UI zeigt NUR `playerView(aktiverSpieler)` |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | Hotseat-Handoff | `playerView(currentPlayerId)` liefert NUR eigene private Daten; canonical hält alles (F55, F148, F154) |
| 2 | Validierung | Validatoren arbeiten auf canonicalData, NICHT auf playerView (F155) |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="privacy-overlay"]` | `data-player-active` | 1 | `P1` oder `P2` |
| `[data-testid="privacy-overlay"]` | `data-private-step` | 1 | `battle-plans` \| `ambush` |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Privacy-Screen | Jeder Spieler-Wechsel bei privater Aktion | Spieler-Name, „Weiter wenn bereit" | BLOCKEND |

---

## §AMBUSH (PRIVAT) — Marker platzieren + Corps-Auswahl je Marker

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Ambush-Marker platzieren (Pass 1) | `[data-testid="btn-place-ambush-marker"]` | Max 2 Marker (3 mit Strategist); in legalem Terrain (Ambush-Spalte aus `terrain-region-model.json`); max 5 UD von eigener Edge (7 UD Light Troops); Defender zuerst; Marker-Shell public (F151/F152) |
| 2 | Corps je Marker auswählen | `[data-testid="ambush-corps-select-{markerN}"]` | JE Marker eigene Corps-Auswahl; mehrere Marker dürfen dasselbe Corps; Flank-March-Corps ausgeschlossen; vollständiges Nicht-Flank-Corps darf vollständig Ambush sein (F125) |
| 3 | Ambush-Phase bestätigen | `[data-testid="btn-confirm-ambush"]` | Privacy-Screen → Deployment-Phase |

> PASS_2-Hinweis: Unit-Zuweisung (Units→Marker, max 4, keine Art/SCh/WWg, Commander nicht CiC) und Fake-Marker-Deklaration sind NICHT Teil der G3-Interaktion — siehe GOLDEN_ACTIONS_G3.md G3-P2-05 (User-Entscheidung [0.86](3)+(4)+(6)).

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `PLACE_AMBUSH_MARKER` (Defender, dann Attacker) | `game.setup.ambushMarkers[]` mit Owner + Footprint (Shell public, Inhalt privat) |
| 2 | `SELECT_AMBUSH_CORPS` (markerId, corpsId) | Marker→Corps-Zuordnung (PRIVAT); Flank-March-Corps ausgeschlossen (F139); F125: ganzes Nicht-Flank-Corps zulässig |
| 3 | `CONFIRM_AMBUSH` | Privacy-Screen → Deployment-Phase |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="ambush-marker-{n}"]` | `data-marker-owner` | 1 | `P1` / `P2` |
| `[data-testid="ambush-marker-{n}"]` | `data-marker-x-ud`, `data-marker-y-ud` | 1 | Marker-Position |
| `[data-testid="ambush-corps-select-{n}"]` | `data-ambush-corps` | 2 | Corps-ID des Markers |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Privacy-Screen | Vor/nach Ambush-Aktionen | Spieler-Wechsel | BLOCKEND |
| Corps-Zuordnung geändert | `SELECT_AMBUSH_CORPS` | Zuordnung gespeichert (nur Besitzer) | HINWEIS |

---

## §DEPLOYMENT — Corps deployen (Popup → Preview → Drag-and-Drop)

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Corps-Auswahl-Popup öffnen (Deployment-Beginn) | `[data-testid="deployment-corps-popup"]` | Aktives Corps wählen (Deployment-Reihenfolge: Defender zuerst, abwechselnd corps-weise — F127/F131) |
| 2 | Einheiten über Canvas-Drag-and-Drop platzieren | `battlefield-canvas` + Preview-Panel `[data-testid="deployment-preview-panel"]` | Units in eigener Deployment-Zone; Light ≤ 7 UD Edge (0 UD Flanke), andere ≤ 5 UD (≥ 4 UD Flanke); Commander in Command Range; Preview-Panel zeigt Corps-Einheiten und Zone |
| 3 | Snapping-QoL (permanente Hilfe) | `battlefield-canvas` | Raster-Snapping initial 0.1 UD (**User-Designentscheidung/Testkonstante, KEINE Regelquelle** — User-Entscheidung [0.86](8)); mit linker Shift-Taste umgehbar; prüft KEINE Gruppenlegalität und entscheidet KEINE Regellegalität; finale Pose-/Engine-Validierung autoritativ |
| 4 | Einheit umplatzieren (Korrekturen bis Corps-Abschluss) | Canvas-Klick auf deployte Unit + `[data-testid="btn-move-deployed-unit"]` | `MOVE_DEPLOYED_UNIT`; Validierung gegen Zone |
| 5 | Corps-Deployment abschließen | `[data-testid="btn-confirm-corps-deployment"]` | **Deaktiviert bis vollständige Platzierung** (`data-deploy-confirm-disabled="true"`); danach Sicherheits-Popup `[data-testid="deploy-confirm-dialog"]` → Bestätigen → nächster Spieler |
| 6 | Alle Corps deployt | `data-setup-status` auf Deployment | Ansage „Deployment komplett" (ohne Ambush/Flank-March-Details) |

> Bounding-Box (User-Entscheidung [0.86](9)): Die Deployment-Bounding-Box wird NUR aus tatsächlich platzierten Einheiten und öffentlichen Battlefield-Objekten gespeichert; Flank March hat keinen Einfluss. Spätere illegale Ambush-Platzierung kann nachträglich sanktioniert werden (F123).

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `PLACE_UNIT` (unitId, pose) | `UnitInstance.pose` gesetzt; Zone validiert (F129); Snapping-Versatz ist QoL und ändert KEINE Regellegalität |
| 2 | `PLACE_COMMANDER` | Commander in Command Range (F37) |
| 3 | `MOVE_DEPLOYED_UNIT` | Pose verschoben; erneut validiert |
| 4 | `CONFIRM_CORPS_DEPLOYMENT` (Guard) | Corps als deployt markiert; NUR bei vollständiger Platzierung + bestätigtem Sicherheits-Popup; `deployedCorps[player]` erweitert |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="deployment-corps-popup"]` | `data-corps-popup-open` | 1 | `true` / `false` |
| `[data-testid="deployment-preview-panel"]` | `data-preview-corps` | 2 | Corps-ID des aktiven Corps |
| Canvas-Unit | `data-unit` | 2 | Unit-ID `{corpsId}-{entryName}-{n}` |
| Canvas-Unit | `data-x-ud`, `data-y-ud` | 2 | Pose aus `UnitInstance.pose` |
| Canvas-Unit | `data-corps-id` | 2 | Eltern-Corps |
| Deployment-Zone | `data-deployment-zone` | 2 | `left` \| `center` \| `right` (Battle-Plan-Feld) |
| `battlefield-canvas` | `data-snap-active` | 3 | `true` (Snapping aktiv) |
| `battlefield-canvas` | `data-snap-shift-hold` | 3 | `true` bei gedrückter linker Shift-Taste |
| `[data-testid="btn-confirm-corps-deployment"]` | `data-deploy-confirm-disabled` | 4–5 | `true` bis vollständige Platzierung |
| Corps-Status | `data-corps-deployed` | 5 | `true` / `false` |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Corps-Auswahl | `deployment-corps-popup` | Aktives Corps + wer ist dran | HINWEIS |
| Sicherheits-Popup | Vor `CONFIRM_CORPS_DEPLOYMENT` | „Corps X vollständig platziert. Bestätigen?" | BLOCKEND |
| Corps deployt | `CONFIRM_CORPS_DEPLOYMENT` | Welches Corps, wer ist dran | HINWEIS |
| Deployment komplett | Letztes Corps bestätigt | „Alle sichtbaren Corps auf dem Tisch" | HINWEIS |

---

## §DISMOUNTING — Entscheidung

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Dismounting-Entscheidung (Defender zuerst) | `[data-testid="dismount-select-{unitId}"]` | MVP: alle Roster ohne Mounted→Foot-Option → nur „Mounted" wählbar; Entscheidung irreversibel |
| 2 | Dismounting bestätigen | `[data-testid="btn-confirm-dismounting"]` | Bestätigungs-Dialog „X Einheiten haben Dismounted. Bestätigen?" vor Battle-Start |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `DECLARE_DISMOUNT` (unitId, target) | MVP: kein Target (alle Roster ohne Option); `dismountResolver()` definiert, liefert `null`; Irreversibilität persistent (F135–F137) |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="dismount-select-{unitId}"]` | `data-dismount-option` | 1 | `mounted` (MVP; volle Ziele = PASS_2) |
| `[data-testid="dismount-select-{unitId}"]` | `data-dismount-locked` | 1 | `true` nach Bestätigung |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Dismounting-Bestätigung | Vor `CONFIRM_SETUP` | Anzahl dismounted Einheiten, „Bestätigen?" | BLOCKEND |

---

## §SETUP-ABSCHLUSS — Start Battle

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Setup-Abschluss prüfen | `[data-testid="setup-phase-indicator"]` | `data-setup-status="complete"` erst wenn: Initiative, Region, Terrain, Camps, Battle Plans, Ambush, Deployment, Dismounting abgeschlossen UND beide `CONFIRM_SETUP` |
| 2 | Battle starten | `[data-testid="btn-start-battle"]` | Übergang zu Battle (Screen-Wechsel aus SETUP; Battle-HUD ist G4+ — hier nur Transition + Ziel-State) |
| 3 | Starten abgebrochen | `[data-testid="btn-cancel-setup"]` | Zurück in letzte offene Setup-Phase (kein Teilschritt verloren) |

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `CONFIRM_SETUP` (P1) | `setup.confirmed[P1] = true`; warte auf P2 (F54) |
| 2 | `CONFIRM_SETUP` (P2) | Beide bestätigt → Setup `complete`; canonicalState trägt Hidden Info in den Battle (F55); Übergang Turn 1 |

### DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-testid="btn-start-battle"]` | `disabled` | 1 | `false` erst bei `data-setup-status="complete"` |
| Screen | `data-setup-status` | 2 | `complete` |
| Phase-Indicator | `data-setup-phase` | 2 | `complete` |

### TRANSIENT-EVENTS

| Ereignis | Auslöser | Inhalt | Dringlichkeit |
|---|---|---|---|
| Setup abgeschlossen | Beide `CONFIRM_SETUP` | „Setup abgeschlossen. Battle beginnt." | HINWEIS |
| Battle-Start | `btn-start-battle` | Transition zu Turn 1 (Ziel-Screen G4+) | BLOCKEND |

---

## DESIGN / ACCESSIBILITY

- Canvas: 4-Layer-Architektur (Background, Terrain, Units, Overlays) gem. `ui-layout.md §Canvas-Layer-Architektur`; Hit-Testing auf Units-Layer (Klick = `PLACE_UNIT`/`SELECT_UNIT`, Rechtsklick = Deselect); Deployment per Drag-and-Drop.
- **Gemeinsame Dice-Engine (dice-engine):** JEDER Würfel-Akt ist eine explizite Spieleraktion mit „Würfeln"-Button (Initiative `btn-roll-initiative`, Terrain `btn-roll-placement`, Adjustments `btn-roll-adjustment`); eine gemeinsame pure Dice-Engine (seeded & injiziert, AGENTS.md Constraint 9) dient G3 + Schnittstellen für CP/Shooting/Melee (G4+). 3D-Würfel = PASS_2/3 (G3-P2-07).
- **Snapping-QoL:** Permanente Raster-Hilfe beim Deployment, initial 0.1 UD — **User-Designentscheidung/Testkonstante, KEINE Regelquelle** (User-Entscheidung [0.86](8)); mit linker Shift-Taste umgehbar; prüft KEINE Gruppenlegalität; finale Pose-/Engine-Validierung autoritativ.
- I12-Verdrahtung: Jeder Intent → Resolver (Engine, pure) → Reducer (immutable) → State → Canvas/DOM. Keine Regel-Logik im UI (`ui-layout.md §UI-Regeln`).
- Dark panels `#1a1a2e`, Parchment-Text `#e0d5c0`; Privacy-Overlay = Vollbild ohne Spiel-Infos.
- Tastatur: Enter/Space = fokussierter Button; Escape in blockierenden Popups = sicherer Abbruch; Fokus kehrt nach Popup-Schließen zum Auslöser zurück.
- WCAG-AA-Kontrast; keine Information allein durch Farbe; `setup-status` als `aria-live="polite"`.
- `.INVALID.json` wird nicht geladen (kein G3-Einfluss).

@source: GAME_VISION.md §4 SETUP, §2 Schritte 2–10; specs/02-architektur/ui-layout.md §Left Panel, §Programm-Flow, §Canvas-Layer-Architektur, §UI-Regeln; specs/01-regelwerk/phase-setup.md; specs/01-regelwerk/terrain-and-setup.md; specs/01-regelwerk/hidden-info.md; specs/04-product/board-interaction.md; specs/04-product/accessibility.md; facts/setup/*, facts/terrain-and-setup/*, facts/hidden-info/*; data/terrain-region-model.json; data/army-list-region-mapping.json; data/profile-protection-cohesion-mapping.json; AGENTS.md I10/I12/I13 + Constraint 9; GOLDEN_ACTIONS_G3.md §[0.86]-SYNC (User-Entscheidungen (1)–(10))



