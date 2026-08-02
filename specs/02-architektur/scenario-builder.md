# Szenario-Baukasten – Drag & Drop, Snap, Export

> **Baukasten für Spieler und Entwickler: Einheiten per Drag & Drop auf dem Battlefield platzieren,**
> **mit intelligentem Snap für Flanke, Support und Formation. Export für Tests und Replays.**

## Konzept

Der Szenario-Baukasten ersetzt die komplizierte manuelle Einheitenplatzierung des alten Projekts.

Zwei Nutzungs-Modi:

1. **Spieler-Modus**: Spieler baut sich Übungs-Szenarien oder freie Schlachten
2. **Entwickler-Modus**: Entwickler erstellt Test-Szenarien für Browser-Tests und Replays

Beide nutzen die gleiche Oberfläche, aber der Entwickler-Modus hat mehr Optionen (Seed setzen, erwartete Ergebnisse definieren).

## UI-Ansicht

┌──────────────────────────────────────────────────────────┐
│ TOP BAR: Szenario-Baukasten              [Export] [Test] │
├────────────┬──────────────────────────────┬──────────────┤
│ PALETTE    │                              │ EIGENSCHAFTEN│
│ (200px)    │      BATTLEFIELD             │ (250px)      │
│            │      (Drag & Drop)           │              │
│ Einheiten: │                              │ Einheit:     │
│ ┌────────┐ │  ┌──────────────────┐       │ Name: _____  │
│ │⚔️ Heavy │ │  │                  │       │ Typ: [▾]     │
│ │  Inf.  │ │  │                  │       │ Owner: P1/P2 │
│ └────────┘ │  │   (Drag from     │       │              │
│ ┌────────┐ │  │    palette or    │       │ Rotation:    │
│ │🏇 Light │ │  │    battlefield) │       │ [◀ 0° ▶]    │
│ │  Cav.  │ │  │                  │       │              │
│ └────────┘ │  │                  │       │ [x] Snap an  │
│ ┌────────┐ │  │                  │       │ [Duplizieren]│
│ │🐘 Eleph.│ │  │                  │       │ [Löschen]    │
│ └────────┘ │  │                  │       │              │
│            │  │                  │       │ Szenario:    │
│ Gelände:   │  │                  │       │ [Exportieren]│
│ ┌────────┐ │  │                  │       │ [Importieren]│
│ │🏔️ Hill  │ │  │                  │       │              │
│ └────────┘ │  └──────────────────┘       │ Erwartet:    │
│ ┌────────┐ │                              │ (Dev-Mode)   │
│ │🌳 Forest│ │  Minimap                    │ Contact: [▾] │
│ └────────┘ │  ┌──────┐                   │ Winner: [▾]  │
│            │  └──────┘                   │              │
│ Commander: │                              │              │
│ ┌────────┐ │                              │              │
│ │👤 Cmd.  │ │                              │              │
│ └────────┘ │                              │              │
└──────────────────────────────────────────┘
```

## Palette (linker Bereich)

Die Palette enthält alle verfügbaren Einheiten-Typen, Gelände-Typen und Commander.

**Einheiten-Typen** (aus `src/data/unit-profiles/`):
- Sortiert nach Kategorie: Infantry, Cavalry, Special
- Jeder Eintrag zeigt Icon + Kurznamen
- Drag & Drop von Palette aufs Battlefield erzeugt eine neue Einheit
- Beim Droppen: Snap-Regeln werden angewandt (siehe unten)

**Gelände-Typen**:
- Hill, Forest, Marsh, River, Road, Camp, Fortification
- Drag & Drop wie Einheiten
- Gelände hat feste Größe oder ziehbare Größe

**Commander**:
- Ein Commander pro Spieler (P1, P2)
- Drag & Drop, kann an Einheiten attachiert werden

## Battlefield (Mitte)

**Drag & Drop auf dem Battlefield:**
- Einheiten können frei verschoben werden (Drag = direkte Positionsänderung)
- Beim Loslassen (Drop): Snap-Logik wird ausgeführt
- Rotation per Drehregler in den Eigenschaften oder per Shortcut (R-Taste + Mausrad)
- Mehrfach-Selektion (Shift+Klick) für Gruppen-Bewegung

**Snap-Mechanik (wichtigste Neuerung):**

Das alte Projekt hatte massive Probleme, Einheiten korrekt in Flanke/Support-Position zu bringen.
Der Snap löst das automatisch.

```js
// Konzept der Snap-Logik (vereinfacht)
function snapUnitToNearby(draggedUnit, allUnits, battlefield) {
  const SNAP_DISTANCE_UD = 1.0; // Suchradius für Snap
  
  for (const target of allUnits) {
    if (target.id === draggedUnit.id) continue;
    
    const distance = getDistance(draggedUnit, target);
    if (distance > SNAP_DISTANCE_UD) continue;
    
    const relation = getGeometricRelationship(draggedUnit, target);
    
    switch (draggedUnit.desiredSnapMode) {
      case 'front-contact':
        // Einheit rastet vor der Front des Ziels ein
        return snapToFront(draggedUnit, target);
      case 'flank-contact':
        // Einheit rastet an der Flanke des Ziels ein
        return snapToFlank(draggedUnit, target);
      case 'rear-contact':
        // Einheit rastet im Rücken des Ziels ein
        return snapToRear(draggedUnit, target);
      case 'support':
        // Einheit rastet als Support neben dem Ziel ein
        return snapToSupport(draggedUnit, target);
      case 'attached':
        // Commander rastet an Einheit an
        return snapToAttach(draggedUnit, target);
    }
  }
  
  // Kein Snap – Einheit bleibt an Drop-Position
  return draggedUnit;
}
```

**Snap-Modi (im Eigenschaften-Panel wählbar):**
| Snap-Modus | Verhalten |
|------------|-----------|
| `none` | Kein Snap, freie Platzierung |
| `front-contact` | Rastet exakt vor der Front des nächstgelegenen Gegners ein |
| `flank-contact` | Rastet an der linken oder rechten Flanke des Gegners ein |
| `rear-contact` | Rastet im Rücken des Gegners ein |
| `support` | Rastet seitlich als Support neben einem Verbündeten ein |
| `attached` | Commander rastet an der Seite einer Einheit an |

**Visuelles Feedback beim Snap:**
- Beim Ziehen: Weiße "Snap-Vorschau"-Linie zur nächstgelegenen Einheit
- Kurz vor dem Einrasten: Kurzes Aufleuchten der Snap-Position
- Nach dem Snap: Einheiten sind exakt ausgerichtet, kein Überlapp

## Eigenschaften (rechter Bereich)

Zeigt die Eigenschaften der ausgewählten Einheit an und erlaubt Bearbeitung:

- **Name**: Freitext (z.B. "1st Heavy Infantry")
- **Typ**: Dropdown mit allen Unit-Profile-IDs
- **Owner**: P1 / P2
- **Rotation**: Drehregler (0°–359°) + Vorschau
- **Snap-Modus**: Dropdown (none, front-contact, flank-contact, rear-contact, support)
- **Buttons**: Duplizieren, Löschen

**Szenario-Weite Eigenschaften:**
- Szenario-Name
- Battlefield-Größe (in UD)
- Erwartetes Ergebnis (nur im Dev-Mode sichtbar)

## Export / Import

**Export-Format (JSON):**
```json
{
  "scenarioId": "my-charge-drill",
  "scenarioName": "Mein Charge-Szenario",
  "battlefield": { "widthUd": 40, "heightUd": 30 },
  "units": [
    {
      "id": "u1",
      "profileId": "light-cavalry",
      "xUd": 20.0,
      "yUd": 15.0,
      "rotationRadians": 0.0,
      "owner": "p1"
    },
    {
      "id": "u2",
      "profileId": "heavy-infantry",
      "xUd": 20.0,
      "yUd": 10.0,
      "rotationRadians": 0.0,
      "owner": "p2"
    }
  ],
  "expectedOutcome": {
    "contactType": "front",
    "chargerId": "u1",
    "targetId": "u2"
  }
}
```

**Export-Buttons:**
- **Export als JSON**: Lädt eine `.json`-Datei herunter
- **Export als Share-Link**: Kodiert das Szenario in die URL (Base64), so dass es per Link geteilt werden kann
- **Export für Browser-Test**: Erzeugt eine JavaScript-Testdatei, die das Szenario lädt und den erwarteten Ausgang prüft

**Import:**
- JSON-Datei hochladen
- Share-Link einfügen
- Aus der Liste gespeicherter Szenarien laden

## Entwickler-Modus (Dev-Mode)

Zusätzliche Optionen im Eigenschaften-Panel, nur sichtbar wenn `?dev=1` in der URL:

- **Random Seed**: Zahl (für deterministische Zufallszahlen im Test)
- **Erwartetes Ergebnis**: Dropdowns für Kontakt-Typ, Gewinner, Kohesion-Verlust
- **Assertion generieren**: Erzeugt automatisch eine Test-Assertion aus dem erwarteten Ergebnis
- **Replay-Vorschau**: Zeigt eine Mini-Vorschau des Spielverlaufs basierend auf gespeicherten Aktionen

## Snap-Beispiele aus dem alten Projekt

**Problem 1: "Unit 5 in die Flanke von Unit 17 stellen"**
- Ohne Snap: Manuell x/y-Koordinaten raten, 8 Versuche, nie exakt
- Mit Snap: Unit 5 auf "flank-contact" setzen, an Unit 17 ziehen → rastet sofort korrekt ein

**Problem 2: "Support-Position für Melee-Test"**
- Ohne Snap: Support steht zu weit weg oder überlappt
- Mit Snap: Support-Modus wählen, an Haupt-Einheit ziehen → exakt positioniert

**Problem 3: "Commander an Einheit attachieren"**
- Ohne Snap: Commander schwebt irgendwo, nicht klar ob attached
- Mit Snap: Commander auf "attached" setzen, an Einheit ziehen → visuell verbunden

## Roadmap-Status

- Phase 1 (Foundation): Palette + einfaches Drag & Drop, JSON-Export
- Phase 2 (Movement): Snap für front-contact und support
- Phase 5 (Conformation): Snap für flank-contact und rear-contact
- Phase 8 (Testing): Dev-Mode mit Replay-Vorschau und Test-Generator