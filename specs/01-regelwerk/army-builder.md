# Army Builder — Spezifikation (V3.5)

**Status:** Draft | **Vergleichbar mit:** V2 `phase-setup.md` (253 Zeilen), `ui-layout.md` (287 Zeilen)
**Grundlage:** 4 Army-JSONs (Assyrian, Bedouin, Phoenicians, Indus Valley), Excel-Spreadsheet `Army_list_spreadsheet_V4.xlsx`, User-Vision

---

## 1. Screen-Flow

```
START → [Army Builder] → ARMY BUILDER SCREEN
                            │
                            ├── [Neue Liste] → Army-Auswahl → Datum → 3 Corps füllen
                            ├── [Liste laden] → JSON-Datei öffnen
                            └── [Zurück] → START
```

Army Builder ist ein **eigenständiger Screen**, nicht Teil des New-Game-Flows. Im New-Game-Flow werden FERTIGE Listen ausgewählt (Premade oder selbst erstellte).

---

## 2. Bildschirm-Aufteilung

```
┌──────────────────────────────────────────────────────────┐
│ TOP BAR: Army Builder — [List Name]             [Speichern] [Export PDF] [← Zurück] │
├──────────┬───────────────────────┬───────────────────────┤
│ LEFT     │ MITTE                 │ RIGHT                 │
│ PANEL    │ CORPS-BEREICH         │ PANEL                 │
│ (250px)  │                       │ (300px)               │
│          │ ┌─ CORPS 1 ─────────┐ │                       │
│ Army-    │ │ [Unit] [Bonus] [x]│ │ VALIDIERUNG           │
│ Auswahl  │ │ [Unit] [Bonus] [x]│ │                       │
│          │ │ [+ Add Unit]      │ │ Budget: 192/200 ✅    │
│ [Liste ▾]│ └──────────────────┘ │ Corps: 3/3 ✅          │
│          │                      │ CiC: Gesetzt ✅        │
│ Datum:   │ ┌─ CORPS 2 ─────────┐ │ Pool: Alle OK ✅      │
│ [___▾]   │ │ [Unit] [Bonus] [x]│ │                       │
│          │ │ [+ Add Unit]      │ │ ⚠️ Line infantry:     │
│ Info:    │ └──────────────────┘ │   4/8 (min 2)         │
│ Liste 9  │                      │ ✅ Heavy Chariots:     │
│ Assyrian │ ┌─ CORPS 3 ─────────┐ │   2/4 (max 4)        │
│ 745-609  │ │ [Unit] [Bonus] [x]│ │                       │
│ BC       │ │ [+ Add Unit]      │ │ Commander-Kosten: +3  │
│          │ └──────────────────┘ │ Camp: Standard (0)     │
│ Command: │                      │                       │
│ 6        │ COMMANDER:           │                       │
│          │ CiC: [______▾]       │                       │
│ Terrain: │ Corps 2: [_____▾]    │                       │
│ Plain    │ Corps 3: [_____▾]    │                       │
│ Mountain │                      │                       │
│          │ CAMP: [Standard ▾]   │                       │
├──────────┴───────────────────────┴───────────────────────┤
│ BOTTOM BAR: Hotkeys: Ctrl+S=Speichern, Ctrl+E=Export, Del=Unit entfernen     │
└──────────────────────────────────────────────────────────┘
```

---

## 3. LEFT PANEL — Army-Auswahl

### 3.1 Dropdown: Army-Liste

```
[Liste ▾]
├── 09 Assyrian Empire and Sargonid (745-609 BC, Ancient)
├── 17 Ancient Bedouin (3000-300 BC, Middle East)
├── 32 Phoenicians of Cyprus (1200-700 BC, Mediterranean)
├── 34 Indus Valley (2500-1000 BC, Indian)
└── (weitere per JSON-Import)
```

**Verhalten:**
- Bei Auswahl: LEFT PANEL befüllt Name, Nummer, Region, Command-Value, Terrain, Datum
- Terrain-Felder werden automatisch gesetzt (read-only)
- Datum-Feld: Dropdown mit gültigen Jahren innerhalb `dateRange`

### 3.2 Datum-Auswahl

```
Datum: [745 ▾] — [609 ▾] BC
```

**Verhalten:**
- Beide Jahreszahlen innerhalb `dateRange` wählbar
- Beeinflusst: dated replacements (z.B. Bedouin "after 1000 BC")
- Beeinflusst: historische Restriktionen pro Entry
- Beim Ändern des Datums: CORPS-BEREICH aktualisiert (Einheiten erscheinen/verschwinden basierend auf Zeitraum)

### 3.3 Info-Text

- Fließtext zur Armee: Historischer Kontext, Besonderheiten
- Aus `notes`-Feld des Army-JSON
- Zusätzlich: Army-List-spezifische Regeln aus `Ancient_Period.md`

---

## 4. MITTE — Corps-Bereich

### 4.1 Corps-Struktur

- **Genau 3 Corps** (Standard 200)
- Jedes Corps hat:
  - Name (editierbar, Default: "Corps 1", "Corps 2", "Corps 3")
  - Einheiten-Liste (0+ Units)
  - [+ Add Unit] Button
  - Commander-Zuordnung (Dropdown)

### 4.2 Unit hinzufügen

Pro Corps-Zeile:
```
[Entry: Line infantry ▾] [Profile: Heavy swordsmen ordinary 8pts] [Anzahl: 1 ▾] [Bonuses ▾] [x Entfernen]
```

**Dropdown "Entry":**
- Alle Entry-Namen der gewählten Armee-Liste
- Gefiltert nach Datum (dated replacements)
- Bereits gewählte Entries werden ausgegraut (nicht blockiert)

**Dropdown "Profile":**
- Profile des gewählten Entry (z.B. "Medium swordsmen ordinary 6pts")
- Punkte-Anzeige direkt im Dropdown

**Anzahl:**
- Integer-Spinner, 1 bis sharedPool.max
- Live-Updates: sharedPool-Verbrauch im RIGHT PANEL

**Bonuses:**
- Checkboxen für `abilities` (z.B. "add support +1", "upgrade to elite +2")
- Kosten-Update live: Punkte ändern sich

### 4.3 Commander

```
CiC (Commander-in-Chief): [Competent (+3) ▾]
Corps 2 Commander:        [Ordinary (0) ▾  ]
Corps 3 Commander:        [Ordinary (0) ▾  ]
```

- Dropdown: Ordinary (0), Competent (+3), Brilliant (Kosten aus Armee-Liste)
- Strategist: Checkbox (nur für CiC, +1 Initiative)
- **VALIDIERUNG**: Genau 1 CiC MUSS gesetzt sein

### 4.4 Camp

```
Camp: [Standard (0) ▾]
```

- Dropdown: Standard (0), Fortified (+6), Sacred (+8)
- Fortified/Sacred nur wenn Army-JSON es erlaubt

---

## 5. RIGHT PANEL — Live-Validierung

### 5.1 Budget-Anzeige

```
Budget: 192 / 200 ✅
```

- **Grün**: ≤ 200
- **Gelb**: 190-200 (Budget fast ausgeschöpft)
- **Rot**: > 200 (POINT_LIMIT_EXCEEDED)

Berechnung live:
- Units: Summe(profile.points × count + bonus-Kosten)
- Commander: CiC-Kosten + 2× Corps-Commander-Kosten
- Camp: Camp-Kosten

### 5.2 Regel-Prüfungen (live, on-change)

| Prüfung | Anzeige |
|---------|---------|
| Corps-Anzahl | 3/3 ✅ oder 2/3 ❌ (min 3) |
| CiC gesetzt | ✅ oder ❌ (muss gesetzt sein) |
| Jedes Corps ≥1 Unit | ✅ oder ❌ CORPS_EMPTY |
| Budget ≤ 200 | ✅ oder ❌ POINT_LIMIT_EXCEEDED |
| Shared-Pool-Max | ✅ oder ❌ SHARED_POOL_EXCEEDED |
| Shared-Pool-Min | ✅ oder ⚠️ POOL_UNDERFILLED |
| Entry-Min (wenn gesetzt) | ✅ oder ❌ UNIT_MINIMUM_VIOLATION |
| Entry-Max (wenn gesetzt) | ✅ oder ❌ UNIT_MAXIMUM_VIOLATION |
| Historische Restriktion (Datum) | ✅ oder ❌ HISTORICAL_RESTRICTION_VIOLATION |
| Commander-Kosten korrekt | ✅ oder ❌ COMMANDER_COST_MISMATCH |

### 5.3 Shared-Pool-Tracking

```
Line infantry: 6/8  ████████░░
Heavy chariots: 2/4 ██████░░░░
Horsemen: 3/8       ██████░░░░░░░░░░
```

- Visueller Balken pro Entry mit sharedPool
- **Rot**: max überschritten
- **Gelb**: min nicht erreicht

---

## 6. Validierungs-Engine

### 6.1 Engine-Anbindung

Army Builder nutzt die **existierenden M6 Validator Cards** (13 Cards, 412 Tests):
- `validateArmyList()` → POINT_LIMIT_EXCEEDED, CORPS_COUNT_BELOW_MINIMUM, etc.
- `validateSharedPool()` → SHARED_POOL_EXCEEDED, POOL_UNDERFILLED
- `validateHistoricalRestrictions()` → HISTORICAL_RESTRICTION_VIOLATION

**Aufruf:** Bei JEDER Änderung (Unit hinzu/entfernen, Anzahl ändern, Bonus toggeln, Datum ändern).

### 6.2 Live-Validierung vs. Final-Check

- **Live**: Alle Prüfungen, Warnungen als gelb, Fehler als rot
- **Final**: Vor Speichern/Export — alle Prüfungen MÜSSEN grün sein

---

## 7. Speichern & Export

### 7.1 Speichern (JSON)

```
→ army_assyrian_2026-07-20.json
```

- Enthält: listNumber, listName, selectedDate, corps[], commanderChoices, campChoice, totalPoints
- Validierung MUSS grün sein vor Speichern
- Dateiname-Vorschlag: `army_[listname]_[datum].json`

### 7.2 Export (PDF)

```
→ army_assyrian_2026-07-20.pdf
```

- Druckbares Format (Turnier-kompatibel)
- Inhalt:
  - Kopf: Listenname, Listennummer, Datum, Punktzahl
  - Tabelle: Corps 1/2/3 mit Einheiten, Profilen, Kosten
  - Commander: CiC + Corps-Commander mit Kosten
  - Camp: Typ + Kosten
  - Summe: Budget-Übersicht
  - Validierungs-Stempel: "Geprüft: alle Regeln eingehalten ✅"

### 7.3 Laden (JSON)

- Datei öffnen → Validierung prüfen → in CORPS-BEREICH laden
- Bei inkonsistenter Datei (andere Army-Liste): Warnung, trotzdem laden

---

## 8. Datenmodell

```typescript
interface ArmyBuilderState {
  selectedList: ArmyList | null;        // Gewählte Armee-Liste
  selectedDate: { from: number; to: number }; // Gewähltes Datum
  corps: CorpsBuilder[];                // 3 Corps
  commanderChoices: CommanderChoice[];  // CiC + Corps-Commander
  campChoice: CampChoice;               // Standard/Fortified/Sacred
  validation: ValidationResult;         // Live-Validierung
}

interface CorpsBuilder {
  name: string;
  units: BuilderUnit[];
}

interface BuilderUnit {
  entryName: string;          // z.B. "Line infantry"
  profileType: string;        // z.B. "Heavy swordsmen ordinary"
  count: number;
  points: number;             // profile.points + bonus-Kosten
  bonuses: string[];          // z.B. ["add support +1"]
}

interface CommanderChoice {
  corpsId: number;            // 1, 2, oder 3
  quality: 'ordinary' | 'competent' | 'brilliant';
  isCic: boolean;
  cost: number;
}
```

---

## 9. UI-Regeln (unumstößlich)

1. **KEINE Regel-Engine im UI-Code** — Validierung delegiert an M6 Resolver
2. **Jede Änderung** triggert Live-Validierung (max 100ms Verzögerung)
3. **Unit-IDs** army-weit eindeutig (Auto-Generierung: `[corps]-[entry]-[n]`)
4. **Keine Löschung** ohne Bestätigung (wenn bereits Units im Corps)
5. **Speichern NUR** wenn Validation grün
6. **PDF NUR** wenn Validation grün
7. **Undo/Redo**: Nicht für v1 (zu komplex)
8. **Barrierefreiheit**: Tab-Navigation durch alle Dropdowns, Screenreader-Texte

---

## 10. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.army-builder.layout` | Screen-Aufteilung (3 Panels, Maßangaben) |
| 2 | `product.army-builder.list-selection` | Dropdown + Auto-Fill Verhalten |
| 3 | `product.army-builder.date-filter` | Datum-Filterung + dated replacements |
| 4 | `product.army-builder.corps-editor` | Corps-Struktur, Unit-Add/Remove |
| 5 | `product.army-builder.unit-selection` | Entry/Profile/Anzahl/Bonus-Dropdowns |
| 6 | `product.army-builder.live-validation` | Echtzeit-Validierung + Anzeige |
| 7 | `product.army-builder.save-export` | JSON-Speichern, PDF-Export, Laden |
| 8 | `product.army-builder.commander-camp` | Commander/Camp-Auswahl |
