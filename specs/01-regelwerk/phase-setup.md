# Phase: Setup — Spec
> @specId: phase-setup
> @source: derived
> @confidence: draft
> @spec-version: 2.0
> @replaces: data/specs/phase-setup.md

> **Zweck:** Definiert die komplette Pre-Battle-Sequenz: Initiative, Attacker/Defender, Region, Terrain-Platzierung, Battle Plans, Ambush Markers, Flank March, Deployment.
> **Quelle:** 300DPI Z.4292-4297
> **Status:** ✅ verified-against-300dpi (2026-07-11)
> **Letzte Korrektur:** 2026-07-11
> **Known Gaps:** Keine
> **ABLAUF-SPEC — KEINE EIGENEN REGELWERTE.** Regelwerte aus `terrain-and-setup.md` (Gelände, Deployment-Zonen, Ambush-Distanzen) und `command-and-cp.md` (Commander-Values, Initiative-Formel). Diese Datei beschreibt NUR den ABLAUF und die State-Machine-Einbettung der Setup-Sequenz.

---

## §source-references — Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | `../06-source/markdown/Rules_v2.md` | p.70-80, Setup-Sequenz |
| 2 | `terrain-and-setup.md` | Terrain-Typen, Effekte |
| 3 | `hidden-info.md` | Private Daten, Player-Views |
| 4 | `standard-200.md` | 200-Punkte-Format-Defaults |
| 5 | `errata.md` | Setup-Errata |

---

## §setup-sequence — Setup-Sequenz (Gesamtablauf)

```
1.  Format wählen (Standard 200)
2.  Armeen wählen (P1, dann P2)
3.  Initiative berechnen & würfeln
4.  Attacker/Defender bestimmen
5.  Region wählen (Attacker)
6.  Terrain auswählen (gemäß Region)
7.  Terrain platzieren (in Reihenfolge)
8.  Roads platzieren (zuletzt)
9.  Terrain Adjustments (optional)
10. Camps & Fortifications
11. Battle Plans deklarieren (privat)
12. Ambush Markers platzieren (privat)
13. Flank March deklarieren (privat)
14. Corps deployen (in Deployment-Zonen)
15. Dismounting-Entscheidungen
16. Übergang zu Turn 1
```

---

## §initiative — Initiative

### §initiative-calculation — Berechnung

> **Quelle:** 300DPI Z.4292-4297, `command-and-cp.md` §command-value.
> **Status:** ✅ `verified-against-300dpi` (2026-07-11, WP-11)

Initiative-Wert = `floor(Summe aller Commander-Values / 2) + Strategist-Bonus + Scouting-Bonus`:

| Commander Quality | Value |
|-------------------|-------|
| Ordinary | 0 |
| Competent | +1 |
| Brilliant | +2 |
| Strategist | +2 |  (+1 extra ueber Bonus-Zeile)

| Bonus | Wert |
|-------|------|
| CiC ist Strategist | +1 |
| Scouting: 2 LH | +1 |
| Scouting: 6 LH | +2 |
| Scouting: 3 LI = 1 LH | — |

> **Beispiel:** Armee mit Competent (+1), Brilliant (+2), Ordinary (0) → Summe 3 / 2 = 1. CiC ist Strategist → +1. 2 LH → +1. Initiative = 3.

### §initiative-flow — Ablauf

- Beide Spieler addieren ihre Initiative-Werte
- Beide würfeln 1D6
- Spieler mit höherem Initiative-Wert addiert die Differenz (max +4) zu seinem Würfelergebnis
- Höchstes Gesamtergebnis = Gewinner
- Gewinner wählt: Attacker ODER Defender + Region

### §initiative-actions — Actions

- `CALCULATE_INITIATIVE` – Automatisch basierend auf Commanders
- `ROLL_INITIATIVE` – Würfeln (seeded RNG)
- `CHOOSE_ROLE` – Gewinner wählt Attacker oder Defender

---

## §attacker-defender — Attacker/Defender

| Rolle | Pflichten |
|-------|-----------|
| **Attacker** | Wählt Region. Platziert Terrain als Zweiter (nach Defender). |
| **Defender** | Platziert Terrain als Erster. |

---

## §region — Region

- Attacker wählt eine Region aus den **legalen Regionen seiner Armee-Liste**
- Region bestimmt: Compulsory Terrain, verfügbare optionale Terrain-Typen
- Actions: `SELECT_REGION`

---

## §terrain — Terrain

### §terrain-selection — Terrain-Selektion

- Compulsory Terrain (Pflicht): Wird automatisch hinzugefügt
- Optional Terrain: Spieler wählen aus verfügbaren Typen
- Selection Quota gemäß p.73-74 Tabellen
- Actions: `SELECT_COMPULSORY_TERRAIN`, `SELECT_OPTIONAL_TERRAIN`

### §terrain-placement — Terrain-Platzierung (Reihenfolge)

1. Defender platziert ERSTES Terrain-Stück
2. Attacker platziert ERSTES Terrain-Stück
3. Abwechselnd weiter, bis alle platziert sind
4. Roads werden IMMER ZULETZT platziert

### §placement-rules — Platzierungs-Regeln

- Mindestabstand zu Table-Edge: Gemäß p.75
- Nicht auf Deployment-Zonen
- Nicht überlappend mit anderen Terrain-Stücken
- Size-Bounds einhalten (aus p.72)
- Actions: `PLACE_TERRAIN`, `MOVE_TERRAIN`, `RESIZE_TERRAIN`

### §terrain-adjustments — Terrain Adjustments

- Nach Platzierung: Würfeln für Adjustment (p.76)
- Strategist: +1 auf Adjustment-Roll
- Erfolg: Terrain verschieben ODER entfernen ODER vergrößern/verkleinern
- Actions: `ADJUST_TERRAIN`, `REMOVE_TERRAIN`

---

## §camps-fortifications — Camps & Fortifications

- Jede Armee MUSS ein Camp platzieren (Standard 200)
- Camp-Typen: Fortified, Sacred, Unfortified
- Fortifications, Obstacles, Stakes nach Camp-Platzierung
- Platzierung in der eigenen Deployment-Hälfte
- Actions: `PLACE_CAMP`, `PLACE_FORTIFICATION`, `PLACE_OBSTACLE`, `PLACE_STAKES`

---

## §battle-plans — Battle Plans (PRIVAT)

Jeder Spieler deklariert für jedes Corps ein Battle Plan-Feld:

| Feld | Bedeutung |
|------|-----------|
| `left` | Linkes Deployment-Drittel |
| `center` | Mittleres Deployment-Drittel |
| `right` | Rechtes Deployment-Drittel |
| `flank-march` | Flankenmarsch (kommt später, Entry-Edge wählbar) |

- **Battle Plans sind PRIVAT** – Gegner sieht sie nicht
- Mindestens 1 Corps MUSS auf dem Feld deployen (nicht alle als Flank March)
- Actions: `DECLARE_BATTLE_PLAN`

---

## §ambush-markers — Ambush Markers (PRIVAT)

### §marker-placement — Marker-Platzierung

- Max. Anzahl: Gemäß Armee-Liste und Terrain (p.72: Ambush-Spalte)
- Platzierung: In legalem Terrain (Woods, Fields, Plantations, etc.)
- Mindestabstand zu Gegner: 4 UD (außer in special cases)
- Actions: `PLACE_AMBUSH_MARKER`

### §unit-assignment — Unit-Zuweisung

- Einheiten werden Markern zugewiesen (PRIVAT)
- Fake-Marker: Leer, ohne Einheit (täuscht Gegner)
- Actions: `ASSIGN_UNIT_TO_AMBUSH`, `DECLARE_FAKE_MARKER`

### §reveal-conditions — Reveal-Bedingungen

- Gegner kommt in Sichtlinie (< 4 UD in Open Terrain)
- Gegner kommt in Marker-Kontakt
- Besitzer wählt Reveal (kostet CP)
- Bei Reveal: Marker wird entfernt, Einheit erscheint

---

## §flank-march — Flank March (PRIVAT)

- Ganze Corps können als Flank March deklariert werden
- Entry-Edge: Links ODER Rechts (vom Besitzer gewählt)
- Ankunft: Ab Turn 1, 1D6 ≥ Turn-Nummer
- Strategist: +1 auf Ankunfts-Wurf
- **PRIVAT**: Gegner weiß nicht welches Corps und welche Entry-Edge
- Actions: `DECLARE_FLANK_MARCH`

---

## §deployment — Deployment

### §deployment-zones — Deployment-Zonen

- Standard 200: Eigenes Table-Drittel (durch Mittellinie begrenzt)
- Pro Corps: Einheiten im deklarierten Battle Plan-Feld deployen
- Commander innerhalb Command Range des Corps

### §deployment-order — Reihenfolge

1. Defender deployt ERSTES Corps (vollständig)
2. Attacker deployt ERSTES Corps (vollständig)
3. Abwechselnd weiter

### §deployment-actions — Actions

- `PLACE_UNIT` – Einheit in Deployment-Zone platzieren
- `PLACE_COMMANDER` – Commander platzieren
- `MOVE_DEPLOYED_UNIT` – Vor Bestätigung umplatzieren
- `CONFIRM_CORPS_DEPLOYMENT` – Corps-Deployment abschließen

---

## §dismounting — Dismounting

Vor Turn 1: Spieler können Dismounting deklarieren:
- Cavalry → Heavy Infantry (Werte ändern sich)
- Camelry → Medium Infantry
- **Irreversibel** für das gesamte Spiel
- Actions: `DECLARE_DISMOUNT`

---

## §hidden-info-transition — Hidden Info Übergang

Nach Setup → Turn 1:
- `canonicalState` enthält alle privaten Daten
- `playerView(pid)` filtert private Daten des Gegners
- UI zeigt NUR `playerView(currentPlayerId)`
- Reveal-Triggern: Auto-Detection durch Engine, Push an beide Player-Views

---

## §end-condition — End Condition

Setup ist abgeschlossen wenn:
- Initiative bestimmt
- Region gewählt
- Alle Terrain-Stücke platziert
- Alle Battle Plans deklariert
- Alle Ambush Markers + Zuordnungen fertig
- Alle Einheiten deployt
- Dismounting geklärt
- Beide Spieler `CONFIRM_SETUP` ausgelöst haben

→ Übergang zu **Turn 1, Command-Phase, Spieler 1, Corps 1**

---

## §v4-additions — V4-Ergaenzungen (Game-Flow Walkthrough 2026-07-20)

### §privacy-screens — Privacy-Screens

Zwischen JEDER verdeckten Spieler-Aktion wird ein Privacy-Screen eingeblendet:

```
┌──────────────────────────────────────────┐
│                                          │
│         SPIELER 1 AKTIV                  │
│                                          │
│    Spieler 2: BITTE WEGSCHAUEN           │
│    Oder Bildschirm abdecken              │
│                                          │
│         [Weiter wenn bereit]             │
│                                          │
└──────────────────────────────────────────┘
```

**Betroffene States:**
- S3-S5: Initiative-Prüfung (eigene Commander-Values sind verdeckt)
- S7: Battle Plans (pro Spieler, abwechselnd mit Privacy-Screen dazwischen)
- S12: Bei privater Konfiguration (falls implementiert)

**Verhalten:**
- Privacy-Screen = Vollbild-Overlay mit Spieler-Namen
- Button "[Weiter wenn bereit]" schliesst den Screen
- Keine Spiel-Informationen sichtbar

### §ambush-max-units — Ambush — Max 4 Units

- **Maximal 4 Einheiten pro Ambush-Marker** (nicht unbegrenzt)
- Mehrere Ambush-Marker moeglich, aber jeweils max 4 Units
- Fake-Marker enthalten 0 Units, zaehlen nicht gegen das Limit

### §dismounting-ui — Dismounting — UI-Detail

- Dropdown pro Einheit: "Mounted" / "Dismounted as HI" / "Dismounted as MI"
- Je nach Truppentyp unterschiedliche Optionen
- Irreversibel: Einmal dismounted, kein Remount
- Bestaetigung vor Spielstart: "3 Einheiten haben Dismounted. Bestaetigen?"
