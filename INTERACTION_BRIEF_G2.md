# INTERACTION_BRIEF — G2: ARMY SELECTION

@gate: G2
@version: 4
@generated: 2026-08-04
@scope: Nur Army-Selection; keine Terrain-, Initiative-, Deployment-, Battle-Plan-, Ambush-, Dismounting- oder Army-Builder-Screens. Popups sind transienter UI-State, KEINE neue G3-Phase. Kein Army Builder (siehe ARMY-BUILDER-ABGRENZUNG), kein GATE_PLAN/SPEC_BRIEF — reine Interaction-Brief-Aktualisierung.

@source: GAME_VISION.md §4 Army-Selection (und §2 Schritt 1); SPEC_INDEX.md §G2; specs/02-architektur/ui-layout.md §Army-Selection und §Dialogs/Modals; specs/04-product/screen-flows.md §1, §3, §5; specs/04-product/accessibility.md §1.1–§1.6; specs/04-product/visual-direction.md; DATA_TRACE_G2.md (Period-/Sub-Period-Zuordnung der sechs Roster); User-Entscheidung: Period/Sub-Period-Zuordnung (2026-08-04)

---

## v4-DELTA: THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER (verbindlich — erweitert v3)

**Was sich ändert:** Die Auswahl-Hierarchie hat jetzt DREI Ebenen:
**Period-Dropdown → Sub-Period-Dropdown → Roster-Dropdown → genau eine Army-Detailkarte →
Confirm/Change direkt darunter.** Die v3-One-Page- und die Popup-Regeln (v2/v3) bleiben
vollständig gültig und verbindlich.

**Period-Dropdown — alle sieben offiziellen Perioden mit dynamischer Roster-Anzahl:**

| Period | Gültige fertige Roster |
|---|:---:|
| Ancient Period | 6 |
| Classical | 0 |
| Roman | 0 |
| Dark Ages | 0 |
| Feudal | 0 |
| Late Middle | 0 |
| America | 0 |

Die Anzahl je Period wird DATENBASIERT aus den vorhandenen gültigen Roster-Dateien berechnet
(`data-roster-count`), nicht hartcodiert.

**Sub-Period-Dropdown — Ancient Period (vollständig):**

| Sub-Period (Ancient Period) | Gültige fertige Roster |
|---|:---:|
| Sumer & Babylon | 1 |
| Ancient Egypt | 0 |
| Middle East | 1 |
| Early Europe | 3 |
| Early Asia | 1 |

**Aktuelle Roster-Zuordnung (Ancient Period):**
- **Assyrian** → Ancient Period / Sumer & Babylon
- **Bedouin** → Ancient Period / Middle East
- **Phoenician Early** → Ancient Period / Early Europe
- **Phoenician Late** → Ancient Period / Early Europe
- **Phoenician Middle** → Ancient Period / Early Europe
- **Indus** → Ancient Period / Early Asia

**Andere Perioden (Classical, Roman, Dark Ages, Feudal, Late Middle, America):** Ihre offiziellen
Sub-Periods dürfen im Datenmodell VORBEREITET sein, werden aber mit (0) angezeigt, solange die
offizielle Zuordnung im Workspace noch nicht transkribiert ist. Defensive Vorbereitung — kein
erfundener Inhalt.

**Dritte Dropdown-Option (Roster):** Enthält NUR echte gültige fertige Prebuilt-Roster. Keine
Army-List-Katalog-Platzhalter und keine `.INVALID.json`.

**Ersetzt (v3 → v4):** Die zweistufige Period→Roster-Auswahl (ohne Sub-Period) ist durch die
dreistufige Period→Sub-Period→Roster-Auswahl ersetzt. `data-filter-period` → `data-selected-period`
+ neu `data-selected-subperiod`; neu in der Auswahlkette: `subperiod-select-p1/p2`.

- **Gleiche Roster für P1/P2 erlaubt:** P1 und P2 dürfen denselben Roster wählen; die
  Validierung (200 Punkte, 3 Corps, genau 1 CiC, Pflicht-Camp) prüft jede Auswahl einzeln.
- **Kein direkter Setup-Bypass:** Der untere `btn-start-setup` bleibt ENTFERNT bzw. dauerhaft
  deaktiviert und darf die Summary NICHT umgehen. Setup-Handoff NUR über Summary-Bestätigung.
- **Popups v2/v3 unverändert verbindlich** (siehe POPUP-SPEZIFIKATION): `army-selection-p1`,
  `army-selection-p2`, `army-selection-summary`, `army-validation-error`, `setup-handoff`.
  Sie blockieren, behalten Focus/Escape/ARIA; Toasts sind nur ergänzend.
- **Kein Army Builder in G2** (siehe ARMY-BUILDER-ABGRENZUNG).

@source (v4-Delta): GAME_VISION.md §4 Army-Selection; SPEC_INDEX.md §G2; specs/02-architektur/ui-layout.md §Army-Selection (One-Page ohne Page-Scroll ab 1024px); specs/04-product/accessibility.md §1.1–§1.6 (Tastatur/ARIA/live-Regionen); specs/04-product/screen-flows.md §1 (Auswahlfluss); DATA_TRACE_G2.md (Period-/Sub-Period-Zuordnung der sechs Roster); User-Entscheidung: Period/Sub-Period-Zuordnung (2026-08-04)

---

## POPUP-SPEZIFIKATION (verbindlich — unverändert gültig, v2/v3)

Der gesamte Army-Selection-Flow wird durch blockierende Guidance-Popups geführt. Diese Popups sind
transienter UI-State, KEINE neue G3-Phase und KEINE neuen Screens im Sinne der Scope-Grenze.

### POPUP-GRUNDATTRIBUTE (gelten für JEDES Popup in diesem Flow)

| Element | Attribut | Erwartung |
|---|---|---|
| Modal | `data-testid` | `modal-army-guidance` |
| Modal | `role` | `dialog` |
| Modal | `aria-modal` | `true` |
| Modal | `data-popup-type` | `army-selection-p1` \| `army-selection-p2` \| `army-selection-summary` \| `army-validation-error` \| `setup-handoff` |
| Modal | `popup-title` | Titel des jeweiligen Popups (siehe Zustände) |
| Modal | `popup-message` | Text des jeweiligen Popups (siehe Zustände) |
| Modal | `aria-labelledby` | Verweist auf `popup-title` |
| Modal | `aria-describedby` | Verweist auf `popup-message` |
| OK | `data-testid` | `btn-popup-ok` |
| Ändern (optional) | `data-testid` | `btn-popup-change` |
| Bestätigen (optional) | `data-testid` | `btn-popup-confirm` |
| Summary-Roster P1 | `data-testid` | `army-summary-p1` |
| Summary-Roster P2 | `data-testid` | `army-summary-p2` |

### POPUP-ZUSTÄNDE (State-Machine)

| # | Zustand | `data-popup-type` | `popup-title` | `popup-message` | Buttons | Verhalten |
|---|---|---|---|---|---|---|
| 1 | Öffnen Army-Selection | `army-selection-p1` | „Armee-Auswahl“ | „Spieler 1, bitte Armee wählen.“ | nur `btn-popup-ok` | Unterliegende Roster-UI `inert`; Fokus nach OK auf P1-Auswahl |
| 2 | Nach P1-Confirm | `army-selection-p2` | „Armee-Auswahl“ | „Spieler 2, bitte Armee wählen.“ | nur `btn-popup-ok` | P1 bleibt confirmed/read-only; Fokus nach OK auf P2 |
| 3 | Nach P2-Confirm (gültig) | `army-selection-summary` | „Armee-Zusammenfassung“ | Echte P1/P2-Roster-Namen, 200 Punkte, 3 Corps | `btn-popup-change` („Ändern“) + `btn-popup-confirm` („Bestätigen“) | Ändern → Summary schließen; Bestätigen → `START_SETUP` |
| 4 | Validierung fehlgeschlagen | `army-validation-error` | „Ungültige Armee-Auswahl“ | Konkrete Diagnosen als Text | nur `btn-popup-ok` | KEIN Setup-Handoff; Diagnose bleibt sichtbar |
| 5 | Erfolg | `setup-handoff` | „Setup“ | „Armeen bestätigt. Setup beginnt.“ | nur `btn-popup-ok` | Handoff zu Setup; KEINE G3-Aktion |

### POPUP-UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Army-Selection öffnen | `[data-testid="screen-army-selection"]` | Popup `army-selection-p1` blockierend; One-Page-Layout `inert`; Fokus im Dialog |
| 2 | P1-Guidance bestätigen | `[data-testid="btn-popup-ok"]` | Popup geschlossen; Fokus auf P1-Auswahl (`period-select-p1`) |
| 3 | P1-Period wählen | `[data-testid="period-select-p1"]` | `data-selected-period` gesetzt; Sub-Period-Dropdown `subperiod-select-p1` aktiv |
| 4 | P1-Sub-Period wählen | `[data-testid="subperiod-select-p1"]` | `data-selected-subperiod` gesetzt; Roster-Dropdown `army-roster-select-p1` gefiltert |
| 5 | P1-Roster wählen | `[data-testid="army-roster-select-p1"]` | Detailkarte `selected-army-card-p1` gefüllt |
| 6 | P1 bestätigen | `[data-testid="btn-confirm-p1"]` | P1 gesperrt; Popup `army-selection-p2` erscheint; P1 read-only |
| 7 | P2-Guidance bestätigen | `[data-testid="btn-popup-ok"]` | Popup geschlossen; Fokus auf P2-Auswahl |
| 8 | P2-Period wählen | `[data-testid="period-select-p2"]` | `data-selected-period` gesetzt; P1 read-only |
| 9 | P2-Sub-Period wählen | `[data-testid="subperiod-select-p2"]` | `data-selected-subperiod` gesetzt; P1 read-only |
| 10 | P2-Roster wählen | `[data-testid="army-roster-select-p2"]` | Detailkarte `selected-army-card-p2` gefüllt; P1 read-only |
| 11 | P2 bestätigen | `[data-testid="btn-confirm-p2"]` | Validierung läuft |
| 12 | Gültig → Summary | `[data-testid="modal-army-guidance"]` | Popup `army-selection-summary` mit echten Namen, 200 Punkten, 3 Corps |
| 13 | Summary ändern | `[data-testid="btn-popup-change"]` | Summary schließt; Spieler ändert über `[data-testid="btn-change-roster-p1"]` / `[data-testid="btn-change-roster-p2"]` via `EDIT_ARMY`; danach erneut wählen/confirmieren |
| 14 | Summary bestätigen | `[data-testid="btn-popup-confirm"]` | Nur bei beiden confirmed + valid → `START_SETUP` |
| 15 | Invalid → Diagnose | `[data-testid="modal-army-guidance"]` | Popup `army-validation-error`, Diagnosen als Text, nur `btn-popup-ok`, kein Setup-Handoff |
| 16 | Erfolg | `[data-testid="modal-army-guidance"]` | Popup `setup-handoff`; „Armeen bestätigt. Setup beginnt.“; keine G3-Aktion |
| 17 | Zurück | `[data-testid="btn-back-army-selection"]` | Zurück ohne Sackgasse (nur außerhalb blockierender Popups erreichbar) |

### POPUP-HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `OPEN_ARMY_SELECTION` | `currentScreen === "army-selection"`; Popup-State `army-selection-p1`; sieben Perioden geladen; Ancient Period mit 6 gültigen Rostern (ohne INVALID, ohne Army-List-Kataloge), übrige Perioden 0 |
| 2 | `CONFIRM(P1)` | P1 gesetzt; aktiver Spieler P2; Popup-State `army-selection-p2` |
| 3 | `CONFIRM(P2)` | P1/P2 gesetzt; `armyValidation.status === "valid"`; Popup-State `army-selection-summary` |
| 4 | `EDIT_ARMY(P1/P2)` | Auswahl editierbar (über `btn-change-roster-p1/p2`); Summary geschlossen |
| 5 | `VALIDATE` | Beide: 200 Punkte, 3 Corps, genau 1 CiC, Pflicht-Camp; bei Fehler Diagnosen im Popup `army-validation-error` |
| 6 | `START_SETUP` | Nur bei beiden confirmed + valid: `currentScreen === "setup"`; kein Phasen-Bypass; nur über Summary-Bestätigung |

### POPUP-DOM-ATTRIBUTE (Visual-Verify)

| Element | Attribut | Nach Intent # | Erwarteter Wert |
|---|---|---|---|
| `[data-screen]` | `data-screen` | 1–6 | `army-selection` |
| Modal | `data-popup-type` | 1–6 | siehe POPUP-ZUSTÄNDE |
| Modal | `popup-title` / `popup-message` | 1–6 | exakter Text aus POPUP-ZUSTÄNDE |
| Modal | `aria-modal` / `role` | 1–6 | `true` / `dialog` |
| Start-Bereich | `data-testid` | 6 | `btn-start-setup`; dauerhaft deaktiviert; darf die Summary NICHT umgehen |
| Player indicator | `data-player` | 3 | `P1` oder `P2` |
| Selected card | `data-selection-state` | 3 | `selected` |
| Validation | `data-validation-status` | 5 | `valid` oder `invalid` |
| Feedback | `data-testid` | 5 | `army-validation-feedback` |

### POPUP-TRANSIENT-EVENTS

| Ereignis | Auslöser | Dringlichkeit |
|---|---|---|
| Popup `army-selection-p1` | Öffnen Army-Selection | BLOCKEND |
| Popup `army-selection-p2` | Nach `CONFIRM(P1)` | BLOCKEND |
| Popup `army-selection-summary` | Nach `CONFIRM(P2)` bei gültigem State | BLOCKEND |
| Popup `army-validation-error` | `VALIDATE` fehlgeschlagen | BLOCKEND |
| Popup `setup-handoff` | `START_SETUP` über Summary-Bestätigung | BLOCKEND |
| Roster ausgewählt | Spieler, Name, 200 Punkte, 3 Corps | HINWEIS (nur ergänzend) |
| Roster-Liste geladen | Army-Selection öffnet; sieben Perioden + Ancient-Sub-Periods mit dynamischer Anzahl im Dropdown | HINWEIS (nur ergänzend) |

**Regel:** Untere Toasts/Statuszeilen bleiben nur ergänzend; sie ersetzen KEIN blockierendes Popup.
Der bisherige direkte untere Start-Setup-Button bleibt ENTFERNT/DEAKTIVIERT und darf die Summary
NICHT umgehen.

---

## THREE-LEVEL PERIOD → SUB-PERIOD → ROSTER SELECTION (v4 — primärer Auswahlflow)

Eine Seite, zwei Spalten (P1 / P2), je Spalte: **Period-Dropdown → Sub-Period-Dropdown →
Roster-Dropdown → eine Detailkarte → Confirm/Change**. Kein vertikaler Page-Scroll ab 1024px;
die komplette Spalte (inkl. Confirm/Change sichtbar unterhalb der Karte) passt in den Viewport.

### UI-FLOW (Playwright)

| # | Aktion | Selector | Erwartung |
|---|---|---|---|
| 1 | Army-Selection öffnen | `[data-testid="screen-army-selection"]` | `data-selection-layout="one-page-period-roster"`; beide Period-Dropdowns ohne Auswahl; Sub-Period-/Roster-Dropdowns leer; keine Detailkarten; Confirm-P1/P2 disabled (nach Popup-OK) |
| 2 | P1-Period wählen | `[data-testid="period-select-p1"]` | Alle sieben Perioden mit dynamischer Anzahl (Ancient Period 6, Classical/Roman/Dark Ages/Feudal/Late Middle/America 0); `data-selected-period` gesetzt; `subperiod-select-p1` zeigt die Sub-Periods der gewählten Period |
| 3 | P1-Sub-Period wählen | `[data-testid="subperiod-select-p1"]` | `data-selected-subperiod` gesetzt; `army-roster-select-p1` enthält nur gültige Roster dieser Sub-Period (echte Prebuilt-Roster) |
| 4 | P1-Roster wählen | `[data-testid="army-roster-select-p1"]` | Genau EINE Detailkarte `selected-army-card-p1` gefüllt (Name, Punkte, Region, Command Value, 3 Corps); `btn-confirm-p1` enabled |
| 5 | P1-Period/Sub-Period ändern | `[data-testid="period-select-p1"]` / `[data-testid="subperiod-select-p1"]` | Roster-Dropdown neu gefiltert; bisherige Auswahl zurückgesetzt; Detailkarte leer; `btn-confirm-p1` disabled |
| 6 | Leere Sub-Period prüfen | `[data-testid="subperiod-select-p1"]` | Sub-Period ohne gültige Roster (z. B. Ancient Egypt) zeigt klaren Empty-State; Roster-Dropdown leer; `btn-confirm-p1` disabled |
| 7 | P1 bestätigen | `[data-testid="btn-confirm-p1"]` | P1 gesperrt/read-only; Popup `army-selection-p2` |
| 8 | P2-Period wählen | `[data-testid="period-select-p2"]` | analog P1; P1-Spalte read-only |
| 9 | P2-Sub-Period wählen | `[data-testid="subperiod-select-p2"]` | analog P1; P1-Spalte read-only |
| 10 | P2-Roster wählen | `[data-testid="army-roster-select-p2"]` | Detailkarte `selected-army-card-p2` gefüllt; `btn-confirm-p2` enabled |
| 11 | P2 bestätigen | `[data-testid="btn-confirm-p2"]` | Validierung läuft → Summary oder `army-validation-error` |
| 12 | Ändern nach Summary | `[data-testid="btn-change-roster-p1"]` / `[data-testid="btn-change-roster-p2"]` | Auswahl editierbar (nur nach Summary-Ändern via `btn-popup-change`); Dropdowns wieder aktiv |
| 13 | Leere Zustände prüfen | `[data-testid="army-empty-state"]` | Text je Zustand (siehe ZUSTÄNDE); Confirm-P1/P2 disabled |
| 14 | Zurück | `[data-testid="btn-back-army-selection"]` | Zurück ohne Sackgasse (nur außerhalb blockierender Popups erreichbar) |

**Ersetzt (v3 → v4):** Die zweistufige Period→Roster-Auswahl ohne Sub-Period-Ebene ist ersetzt.
Auswahl läuft ausschließlich über Period-/Sub-Period-/Roster-Dropdown, Details über die eine
Detailkarte. `roster-card-{rosterId}`-Raster, `btn-select-roster-{rosterId}` und
`btn-roster-details-{rosterId}` bleiben ersetzt (v3) und sind KEINE primären Elemente.

### HEADLESS-INTENTS (State-Verify)

| # | Intent | Erwarteter State |
|---|---|---|
| 1 | `OPEN_ARMY_SELECTION` | `currentScreen === "army-selection"`; sieben Perioden geladen; Ancient Period 6 gültige Roster (keine INVALID-Datei, keine Army-List-Kataloge), übrige Perioden 0 |
| 2 | `SELECT_PERIOD(P1, "Ancient Period")` | P1-`data-selected-period === "Ancient Period"`; `subperiod-select-p1` zeigt Sumer & Babylon (1), Ancient Egypt (0), Middle East (1), Early Europe (3), Early Asia (1); keine Auswahl; Confirm disabled |
| 3 | `SELECT_SUBPERIOD(P1, "Early Europe")` | P1-`data-selected-subperiod === "Early Europe"`; `army-roster-select-p1` zeigt genau 3 Roster (Phoenician Early/Late/Middle); Confirm disabled |
| 4 | `SELECT_ROSTER(P1, phoenician-early)` | P1 hat `armyId === rosterId`; `selected-army-card-p1` gefüllt; Confirm enabled |
| 5 | `EDIT_ARMY(P1/P2)` | Auswahl editierbar; Summary geschlossen (nur via `btn-popup-change`) |
| 6 | `CONFIRM(P1)` / `CONFIRM(P2)` | Aktiver Spieler wechselt; nach P2 läuft `VALIDATE`; Popup `army-selection-summary` bei gültig |
| 7 | `VALIDATE` | Beide: 200 Punkte, 3 Corps, genau 1 CiC, Pflicht-Camp; bei Fehler Diagnosen → `army-validation-error` |
| 8 | `START_SETUP` | Nur bei beiden confirmed + valid: `currentScreen === "setup"`; kein Phasen-Bypass; nur über Summary-Bestätigung; `btn-start-setup` bleibt deaktiviert |

**Hinweis:** P1/P2 dürfen denselben Roster wählen (z. B. beide Assyrian) — zulässig, Validierung
läuft pro Spieler.

### DOM-ATTRIBUTE (Visual-Verify — Pflicht-IDs/Attribute)

| Element | Attribut | Erwartung |
|---|---|---|
| Screen | `data-testid` | `screen-army-selection` |
| Screen | `data-screen` | `army-selection` |
| Layout-Container | `data-selection-layout` | `one-page-period-roster` |
| Period-Dropdown P1/P2 | `data-testid` | `period-select-p1` / `period-select-p2` |
| Period-Dropdown | `data-selected-period` | Exakter offizieller Period-Name (`Ancient Period` \| `Classical` \| `Roman` \| `Dark Ages` \| `Feudal` \| `Late Middle` \| `America`) oder leer |
| Period-Dropdown | `data-period-roster-count` | Anzahl gültiger Roster je Period (dynamisch: Ancient Period 6, übrige 0) |
| Sub-Period-Dropdown P1/P2 | `data-testid` | `subperiod-select-p1` / `subperiod-select-p2` |
| Sub-Period-Dropdown | `data-selected-subperiod` | Exakter offizieller Sub-Period-Name der gewählten Period oder leer |
| Sub-Period-Dropdown | `data-subperiod-roster-count` | Anzahl gültiger Roster je Sub-Period (dynamisch) |
| Roster-Dropdown P1/P2 | `data-testid` | `army-roster-select-p1` / `army-roster-select-p2` |
| Roster-Dropdown | `data-roster-count` | Anzahl gültiger Roster nach Period+Sub-Period-Filter (nur echte Prebuilt-Roster; keine Army-List-Katalog-Platzhalter, keine INVALID-Datei) |
| Detailkarte P1/P2 | `data-testid` | `selected-army-card-p1` / `selected-army-card-p2` |
| Detailkarte | `data-roster-id` | Exakte Roster-ID aus JSON |
| Detailkarte | `data-points` | `200` |
| Detailkarte | `data-effective-year` | Exaktes `effectiveDate.year` |
| Detailkarte | `data-region` | Exakte Region aus JSON |
| Detailkarte | `data-command-value` | Exakter Command Value aus JSON |
| Detailkarte | `data-roster-options` | Exakte Anzahl aus JSON: 6, 7 oder 14 |
| Detailkarte (Units) | `data-corps-id`, `data-unit-profile`, `data-unit-count` | Exakte Corps-/Profil-/Count-Werte je Unit |
| Detailkarte (Commander) | `data-commander-name`, `data-commander-command` | Exakter Commander aus JSON |
| Detailkarte (Options) | `data-option-source`, `data-option-target`, `data-option-applied` | `rosterOptions[]`: source → target, appliedCount, allowedMax, dateCondition, pointsDelta |
| Confirm P1/P2 | `data-testid` | `btn-confirm-p1` / `btn-confirm-p2` |
| Confirm P1/P2 | `disabled` | Solange keine Roster-Auswahl: disabled |
| Change P1/P2 | `data-testid` | `btn-change-roster-p1` / `btn-change-roster-p2` |
| Change P1/P2 | `disabled` | Solange Spieler nicht confirmed/Summary nicht geändert: disabled |
| Status | `data-testid` | `army-selection-status` |
| Status | `aria-live` | `polite` |
| Empty-State | `data-testid` | `army-empty-state` |
| Selection | `data-player` | `P1` oder `P2` |
| Selected card | `data-selection-state` | `selected` |
| Validation | `data-validation-status` | `valid` oder `invalid` |
| Feedback | `data-testid` | `army-validation-feedback` |
| Start button | `data-testid` | `btn-start-setup`; dauerhaft disabled; darf die Summary NICHT umgehen |

### ZUSTÄNDE (Keine Period / Keine Sub-Period / Leere Sub-Period / Kein Roster / No-Match / Change)

| Zustand | Auslöser | `army-empty-state`-Text | Confirm |
|---|---|---|---|
| Keine Period | Kein `data-selected-period` | „Bitte zuerst eine Periode wählen.“ | disabled |
| Keine Sub-Period | Period gewählt, keine Sub-Period gewählt | „Bitte zuerst eine Sub-Periode wählen.“ | disabled |
| Leere Sub-Period | Sub-Period ohne gültige Roster (z. B. Ancient Egypt) | „Keine fertigen Roster für diese Sub-Periode.“ | disabled |
| Kein Roster | Sub-Period gewählt, noch kein Roster gewählt | „Kein Roster gewählt. Bitte Roster aus der Sub-Periode wählen.“ | disabled |
| No-Match | Defensiv: keine Roster für die Filterkombination | „Kein Roster für diese Auswahl gefunden.“ | disabled |
| Period-Change | Gewählte Roster-Auswahl durch Period-/Sub-Period-Wechsel invalidiert | „Auswahl zurückgesetzt — Periode/Sub-Periode geändert.“ | disabled |

**Regel:** In JEDEM dieser Zustände ist der zugehörige Confirm (P1/P2) disabled und die
Statuszeile `army-selection-status` (aria-live=polite) meldet den Zustand.

### TRANSIENT-EVENTS

| Ereignis | Inhalt | Dringlichkeit |
|---|---|---|
| Popup `army-selection-p1` | Öffnen Army-Selection | BLOCKEND |
| Popup `army-selection-p2` | `CONFIRM(P1)` | BLOCKEND |
| Popup `army-selection-summary` | `CONFIRM(P2)` gültig | BLOCKEND |
| Popup `army-validation-error` | `VALIDATE` fehlgeschlagen | BLOCKEND |
| Popup `setup-handoff` | `START_SETUP` (via Summary-Bestätigung) | BLOCKEND |
| Roster ausgewählt | Spieler, Name, 200 Punkte, 3 Corps | HINWEIS |
| Period geändert | Filter zurückgesetzt, `data-selected-period` aktualisiert | HINWEIS |
| Sub-Period geändert | Roster-Filter neu, `data-selected-subperiod` aktualisiert | HINWEIS |
| Leere Sub-Period | Empty-State aktiv (z. B. Ancient Egypt) | HINWEIS |
| Keine Treffer | No-Match-Zustand aktiv | HINWEIS |
| Ungültiger Start | Fehlender Spieler und konkrete Validierungsdiagnose | BLOCKEND |
| Beide gültig | „Beide Armeen bestätigt. Setup beginnt.“ | HINWEIS |
| Hotseat-Wechsel | P1 → P2 | HINWEIS |
| Setup gestartet | `START_SETUP` | HINWEIS |

### KEYBOARD

- Enter/Space: wählt fokussierten Dropdown-Eintrag bzw. löst fokussierten Button aus (Confirm/Change/OK).
- Escape: schließt offene Dropdowns; in blockierenden Popups sicherer Abbruch (entspricht OK im Flow).
- Fokus-Reihenfolge je Spalte: Period-Dropdown → Sub-Period-Dropdown → Roster-Dropdown → Detailkarte (lesend) → Confirm/Change.
- Nach Popup-Schließen kehrt der Fokus zum auslösenden Element zurück.
- `army-selection-status` ist `aria-live="polite"`; Zustandswechsel werden angesagt.
- WCAG-AA-Kontrast und keine Information allein durch Farbe.

---

## PERIOD- UND SUB-PERIOD-MODELL (v4)

| Period | Sub-Period | Roster | Anzahl |
|---|---|:---|:---:|
| Ancient Period | Sumer & Babylon | Assyrian | 1 |
| Ancient Period | Ancient Egypt | — | 0 |
| Ancient Period | Middle East | Bedouin | 1 |
| Ancient Period | Early Europe | Phoenician Early, Phoenician Late, Phoenician Middle | 3 |
| Ancient Period | Early Asia | Indus | 1 |
| Classical | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |
| Roman | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |
| Dark Ages | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |
| Feudal | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |
| Late Middle | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |
| America | (offizielle Sub-Periods vorbereitet, nicht transkribiert) | — | 0 |

- Period-/Sub-Period-Anzahlen werden datenbasiert aus den gültigen Roster-Dateien berechnet.
- Sub-Periods anderer Perioden dürfen vorbereitet sein, zeigen aber (0), solange die offizielle
  Zuordnung im Workspace nicht transkribiert ist.
- Das Roster-Dropdown enthält ausschließlich echte gültige fertige Prebuilt-Roster.

---

## ECHTE ROSTER (Dateien, Quellen)

| Roster | Sub-Period | effectiveDate.year | Options | Roster-ID-Datei |
|---|:---|---:|---:|---|
| Indus | Early Asia | -2700 | 7 | data/prebuilt-armies/34-indus-valley.200pt.json |
| Bedouin | Middle East | -999 | 6 | data/prebuilt-armies/17-ancient-bedouin.200pt.json |
| Phoenician Early | Early Europe | -935 | 7 | data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json |
| Assyrian | Sumer & Babylon | -745 | 14 | data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json |
| Phoenician Late | Early Europe | -600 | 7 | data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json |
| Phoenician Middle | Early Europe | -334 | 7 | data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json |

- Drei Phoenician-Varianten sind getrennte Roster-Einträge (Early/Late/Middle), je eigener
  `effectiveDate.year` und eigener Roster-ID — niemals zusammengefasst.
- `.INVALID.json` wird NICHT geladen (historical only).
- Army-List-Kataloge (`data/army-lists/`) werden NICHT als fertige G2-Roster angezeigt
  (siehe ARMY-BUILDER-ABGRENZUNG).

@source: data/prebuilt-armies/34-indus-valley.200pt.json; data/prebuilt-armies/17-ancient-bedouin.200pt.json; data/prebuilt-armies/32-phoenicians-of-cyprus-early.200pt.json; data/prebuilt-armies/09-assyrian-empire-sargonid.200pt.json; data/prebuilt-armies/32-phoenicians-of-cyprus-late.200pt.json; data/prebuilt-armies/32-phoenicians-of-cyprus-middle.200pt.json; DATA_TRACE_G2.md; User-Entscheidung Period/Sub-Period-Zuordnung

---

## ARMY-BUILDER-ABGRENZUNG (v4)

- **G2 baut KEINEN Army Builder.** Der Army-Selection-Screen wählt ausschließlich aus FERTIGEN
  Prebuilt-Rostern (`data/prebuilt-armies/`).
- Ein späterer Army Builder verwendet dieselbe Hierarchie **Period → Sub-Period → Army-List-Katalog**
  und öffnet danach ein SEPARATES Builder-Fenster.
- `generatedBy: army-builder`/der kanonische Contract für Army-List-Kataloge sind NUR VORBEREITET —
  kein G2-Verhalten, keine G2-Daten, kein G2-Screen.
- **Army-List-Kataloge (`data/army-lists/`) werden NIEMALS als fertige G2-Roster angezeigt** und
  erscheinen nicht im Roster-Dropdown (dritte Ebene).
- Das Roster-Dropdown enthält ausschließlich echte gültige Prebuilt-Roster-Dateien — keine
  Katalog-Platzhalter, keine `.INVALID.json`.

---

## DESIGN / ACCESSIBILITY

- Dark panels `#1a1a2e`, parchment text `#e0d5c0`, selection gold, illegal red plus text/icon; no information by color alone.
- One-Page-Layout: ab 1024px KEIN vertikaler Page-Scroll; Confirm/Change bleiben sichtbar unterhalb der Detailkarte.
- Keyboard Enter/Space parity und WCAG-AA contrast sind required (auch in allen Popups).
- Popup-Accessibility: Fokus im Dialog (`:focus` auf Dialog/erster Button), `aria-labelledby` auf `popup-title`, `aria-describedby` auf `popup-message`; Enter/Space = OK bzw. fokussierter Button, Escape = sicherer Abbruch (entspricht OK im Flow); kein Farb-only; Fokus kehrt nach Schließen zum auslösenden Element zurück.
- Popups sind transienter UI-State und KEINE neue G3-Phase; sie erweitern den Army-Selection-Screen, nicht das Screen-Modell.
- `.INVALID.json` is historical only and is not loaded.
- Options-/Replacement-Details werden aus `rosterOptions[]` gerendert: source → target, appliedCount, allowedMax, dateCondition, pointsDelta, exactSource.
- Gleiche Roster für P1/P2 sind erlaubt.
- `army-selection-status` (aria-live=polite) meldet Zustandswechsel; Toasts bleiben ergänzend, ersetzen KEIN blockierendes Popup.
- Alter Kartenflow (sechs parallele Roster-Karten, `btn-select-roster-{rosterId}`, `btn-roster-details-{rosterId}`) ist als ERSETZT markiert und wird NICHT mehr als primärer Auswahlflow verwendet.
- Auswahl-Hierarchie v4: Period → Sub-Period → Roster (datenbasiert gefiltert); leere Sub-Perioden zeigen klaren Empty-State.

@source: specs/02-architektur/ui-layout.md §Army-Selection und §Dialogs/Modals; specs/04-product/screen-flows.md §1, §3, §5; specs/04-product/accessibility.md §1.1–§1.6; specs/04-product/visual-direction.md; specs/04-product/visual-semantics.md; DATA_RULES_G2.md §§7–10; DATA_TRACE_G2.md; GAME_VISION.md §2 Schritt 1 und §4 Army-Selection; SPEC_INDEX.md §G2; User-Entscheidung Period/Sub-Period-Zuordnung
