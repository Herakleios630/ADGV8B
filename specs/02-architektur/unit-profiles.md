# Unit Profiles – Spec

> **Zweck:** Definiert das Baukasten-System zum Erstellen von Einheiten
> aus Kategorien, Typen, Qualitäten und Properties.
> Basiert auf den Daten aus `TroopTypes.csv` (Army List Spreadsheet V4).
> **Cohesion:** aus `Table_Page_22.md` (Rules.pdf p.22).
> **Movement:** aus `Table_Page_29.md` (Rules.pdf p.29).

## Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | `docs/spec/06-source/markdown/Table_Page_22.md` | Cohesion & Protection pro Kategorie |
| 2 | `docs/spec/06-source/markdown/Table_Page_29.md` | Movement Allowance (Open/Rough/Difficult) |
| 3 | `docs/spec/06-source/pdf/TroopTypes.csv` | Alle Einheitentypen + Punktkosten |
| 4 | `docs/spec/06-source/pdf/ArmyLists1-82.pdf` | Army-List-Regeln |
| 5 | ADG Konzept (Nutzer) | Baukasten-Design |

---

## 1. Konzept

Statt ~130 feste Profile zu hardcoden, wird ein **Baukasten-System** verwendet:

1. **Kategorie** wählen (HI, MI, LI, Cv, Kn, El, etc.)
2. **Typ** wählen (Spearmen, Swordsmen, Bowmen, etc.)
3. **Qualität** wählen (Elite, Ordinary, Mediocre, Levy)
4. **Properties** per Checkbox hinzufügen (Armour, Impact, 2HW, Support, etc.)

Das System **validiert** gegen die CSV-Daten: Nur Kombinationen, die in der offiziellen
Armeeliste existieren, sind wählbar.

---

## 2. Kategorien (Base Types)

### 2.1 Foot Units

| ID | Name | Base W | Base D | Cohesion | Prot. | Move Open | Move Rough | Move Diff. | Road |
|----|------|--------|--------|----------|-------|-----------|------------|------------|------|
| `LI` | Light Infantry | 1.0 | 0.5 | **2** | 1 | 3 | 3 | 3 | +1 |
| `LMI` | Loose Medium Inf. (Bow/Xbow/Handgun/Jav) | 1.0 | 0.75 | **3** | 0–1 | 3 | 3 | 2 | +0* |
| `MI` | Medium Infantry (Swords/Spear) | 1.0 | 0.75 | **3** | 1 | 3 | 3 | 2 | +0* |
| `HI` | Heavy Infantry (Swords/Spear/Pike, Foot Knights, Levy) | 1.0 | 0.75 | **4**³ | 1 | 2/3¹ | 2 | 1 | +0¹ |
| `WWg` | War Wagons | 1.0 | 1.5 | **4** | 2 | 2 | 1 | – | +0 |
| `Art` | Artillery | 1.0 | 1.0 | **2** | 1 | 0/2⁴ | 0/1⁴ | – | – |

> ¹ HI: 3 UD in Open wenn Start in Operational Zone. Sonst 2 UD.
> ³ HI Foot Knights: Protection [3] (inkl. Heavy Armour). HI Levy: Cohesion 3.
> ⁴ Art: Heavy Art = 0 Move (nur Center-Pivot). Light/Medium Art = 2 Open / 1 Rough.
> \* LMI/MI auf Road: Open-Allowance + optional +1 UD.

### 2.2 Mounted Units

| ID | Name | Base W | Base D | Cohesion | Prot. | Move Open | Move Rough | Move Diff. | Road |
|----|------|--------|--------|----------|-------|-----------|------------|------------|------|
| `LH` | Light Cavalry | 1.0 | 1.0 | **2** | 1 | 5 | 4 | 2 | +1 |
| `Cv` | Cavalry (Medium/Heavy, Light Chariot, Medium Camelry) | 1.0 | 1.0 | **3** | 0–[1]² | 4 | 3 | 1 | +1 |
| `HCh` | Heavy Chariots | 1.0 | 1.5 | **3** | [1]² | 3 | 1 | – | – |
| `Ct` | Cataphracts | 1.0 | 1.0 | **3** | [2]² | 3 | 1 | – | – |
| `Kn` | Knights (Medium/Heavy) | 1.0 | 1.0 | **3** | [1]–[2]² | 3 | 2 | 1 | +1 |
| `El` | Elephants | 1.0 | 1.5 | **3** | 0 | 3 | 3 | 1 | +1 |
| `SCh` | Scythed Chariot | 1.0 | 1.5 | **1** | 0 | 4 | 2 | – | – |

> ² Protection in [Klammern] = inkl. Armour/Heavy Armour.
> Light Camelry (CAM_L) und Medium Camelry (CAM_M) sind Sub-Typen von LH bzw. Cv.

> ² Protection in [Klammern] = inkl. Armour/Heavy Armour.

---

## 3. Reco (Scouting Factor)

Aus `TroopTypes.csv`:

| Truppentyp | Reco |
|------------|------|
| Light Infantry (LI, LMI) | 0.34 |
| Light Cavalry (LH) | 1 |
| Light Camelry (LH/Cv sub-type) | 1 |
| Alle anderen | 0 |

---

## 4. Properties (Ausrüstung & Fähigkeiten)

### 4.1 Property-Liste

| ID | Name | Kosten-Delta | Effekte |
|----|------|-------------|---------|
| `armour` | Armour | +2 | Armour Save, erhöht Protection |
| `heavy_armour` | Heavy Armour | – | In Protection-Wert enthalten (Ct, Kn) |
| `impact` | Impact | +1 | Impact-Fähigkeit (Charge-Bonus) |
| `2hw` | 2HW | +1 | Zweihandwaffe (Melee-Bonus) |
| `polearm` | Polearm | +1 | Stangenwaffe (Reach, Melee-Bonus) |
| `impetuous` | Impetuous | 0 | Muss chargen wenn Feind in Range |
| `support` | Support | +1 | Integrierte Nahkampfunterstützung |
| `pavise` | Pavise | +1 | Pavisen (Schildwall, +1 Protection vs Shooting) |
| `stakes` | Stakes | +1 | Pfähle (Bonus gegen Kavallerie-Charge) |
| `missile_support` | Missile Support | +1 | Integrierte Fernkampfunterstützung |
| `bow` | Bow | +2 | Schusswaffe: Bow |
| `longbow` | Longbow | +2 | Schusswaffe: Longbow |
| `crossbow` | Crossbow | +2 | Schusswaffe: Crossbow |
| `firearm` | Firearm | +2 | Schusswaffe: Firearm |
| `javelin` | Javelin | +1 | Schusswaffe: Javelin |
| `sling` | Sling | +1 | Schusswaffe: Sling |
| `incendiary` | Incendiary | +1 | Brandsätze (Special) |
| `atlatl` | Atlatl | 0 | Speerschleuder (Range-Bonus) |
| `blades` | Blades | 0 | Klingen (War Wagon Melee +2 vs El) |
| `integrated` | Integrated | +1 | Leichte Artillerie in Einheit integriert |
| `expendable` | Expendable | -1 | Entbehrlich (kein Armee-Cohesion-Verlust) |
| `battle_ready` | Battle-Ready | 0 | War Wagon: +1 vs all unless Mediocre |
| `furious_charge` | Furious Charge | – | Bestimmte Einheiten: Bleibt trotz Impact-Cancel |

### 4.2 Qualitäts-Stufen

| ID | Anzeige | Kosten-Delta | Dice-Modifier (Melee/Shooting) |
|----|---------|-------------|-------------------------------|
| `elite` | Elite | +2 | +1 |
| `ordinary` | (keine) | 0 | 0 |
| `mediocre` | Med | -2 | -1 |
| `levy` | Levy | -3 | -1 |

---

## 5. Datenmodell

```js
// src/data/unit-profiles.js

export const UNIT_CATEGORIES = {
  HI: {
    id: 'HI',
    name: 'Heavy Infantry',
    baseDepth: 0.75,
    baseWidth: 1.0,
    cohesion: 4,
    protection: 1,
    movement: { open: 2, openBoost: 3, rough: 2, difficult: 1, road: false },
    allowedTypes: ['spearmen', 'swordsmen', 'pikemen', 'foot-knights', 'levy']
  },
  Cv: {
    id: 'Cv',
    name: 'Cavalry (Medium/Heavy)',
    baseDepth: 1.0,
    baseWidth: 1.0,
    cohesion: 3,
    protection: 0,
    movement: { open: 4, rough: 3, difficult: 1, road: true },
    allowedTypes: ['cavalry', 'impact', 'bow', 'crossbow', 'firearm', 'impetuous']
  },
  Kn: {
    id: 'Kn',
    name: 'Knights',
    baseDepth: 1.0,
    baseWidth: 1.0,
    cohesion: 3,
    protection: 1,  // [1] Medium, [2] Heavy – already includes armour
    movement: { open: 3, rough: 2, difficult: 1, road: true },
    allowedTypes: ['knight']
  },
  WWg: {
    id: 'WWg',
    name: 'War Wagons',
    baseDepth: 1.5,
    baseWidth: 1.0,
    cohesion: 4,
    protection: 2,
    movement: { open: 2, rough: 1, difficult: 0, road: false },
    allowedTypes: ['war-wagon', 'blades']
  },
  // ... weitere Kategorien gemäß §2.1/2.2 (13 Standard-Kategorien total)
};

export const QUALITY_LEVELS = {
  elite:   { id: 'elite',   name: 'Elite',   costDelta: +2, diceModifier: +1 },
  ordinary:{ id: 'ordinary',name: 'Ordinary',costDelta:  0, diceModifier:  0 },
  mediocre:{ id: 'mediocre',name: 'Mediocre',costDelta: -2, diceModifier: -1 },
  levy:    { id: 'levy',    name: 'Levy',    costDelta: -3, diceModifier: -1 }
};
```

---

## 6. Punktkosten-System

### 6.1 Basis-Kosten

Die Basis-Kosten einer Einheit werden aus `TroopTypes.csv` entnommen.
Falls eine Kombination nicht in der CSV existiert, wird sie im Baukasten
**nicht angeboten**.

### 6.2 Validierungs-Regeln (aus CSV abgeleitet)

| Kategorie | Typ | Gültige Properties |
|-----------|-----|--------------------|
| MI | swordsmen | armour, impact, 2HW, polearm, support, bow, longbow, impetuous, stakes, atlatl |
| MI | spearmen | armour, impact, support, pavise |
| HI | swordsmen | armour, impact, 2HW, polearm, support, missile_support, impetuous |
| HI | spearmen | armour, support, pavise |
| LH | – | bow, crossbow, javelin, impact, firearm |
| Cv | – | bow, crossbow, javelin, impact, firearm, impetuous |
| Kn | – | impact, impetuous |

---

## 7. Profil-Builder (Engine)

```js
function buildUnitProfile(category, unitType, quality, properties) {
  // 1. Validiere Kombination gegen CSV-Daten
  // 2. Berechne finale Punktkosten:
  //    basisCost = CSV[category][type][quality]
  //    totalCost = basisCost + sum(property.costDelta)
  // 3. Ermittle Movement-Allowance (Open/Rough/Difficult aus p.29)
  // 4. Ermittle Cohesion aus p.22 (Default-Wert)
  // 5. Setze Kampf-Faktoren basierend auf Kategorie + Properties
  // 6. Erstelle Einheiten-Objekt mit allen Werten
  return unitProfile;
}
```

---

## 8. Szenario-Baukasten UI

```
┌─────────────────────────┐
│ PALETTE                 │
├─────────────────────────┤
│ Kategorie: [HI  ▾]      │
│ Typ:       [Spearmen ▾]│
│                          │
│ Qualität:  ○ Elite      │
│            ● Ordinary   │
│            ○ Mediocre   │
│                          │
│ Optionen:               │
│  ☑ Armour      +2 Pkt   │
│  ☐ Impact      +1 Pkt   │
│  ☐ Support     +1 Pkt   │
│  ☑ Pavise      +1 Pkt   │
│                          │
│ ┌─────────────────────┐ │
│ │ Kosten: 12 Punkte   │ │
│ │ Vorschau:           │ │
│ │ ═══════════════════ │ │
│ │    ✚               │ │
│ │ Spear Med Arm Pav   │ │
│ │ C:4 M:2/2/1 Prot:1  │ │
│ └─────────────────────┘ │
│                          │
│ [AUFS BATTLEFIELD ZIEHEN]│
└─────────────────────────┘
```

- Kategorie-Dropdown filtert verfügbare Typen
- Typ-Dropdown filtert verfügbare Properties
- Qualitäts-Radio filtert verfügbare Optionen
- Checkboxen, die laut CSV nicht kombinierbar sind, werden deaktiviert
- Live-Punktkosten-Berechnung
- Live-Vorschau mit aktuellem NATO-Symbol + Infotext + Stats

---

## 9. Army Builder (spätere Erweiterung)

Separater Bereich im Hauptmenü, um Armeen nach offiziellen Regeln zu erstellen.

- **Armeeliste** wählen (z.B. "Seleukiden", "Römer")
- **Budget** eingeben (Standard: 200 Punkte)
- **Corps** zusammenstellen (Einheiten per Baukasten hinzufügen)
- **Validierung** gegen Army-List-Regeln (max/min Anzahl pro Einheitentyp)
- **Export** als PDF (für Turniere)
- **Export** als JSON (fürs Spiel)

---

## 10. CSV-Import (Phase 13)

Die `TroopTypes.csv` wird beim Build (oder bei Bedarf) geparst und in ein
strukturiertes JS-Objekt überführt:

```js
// src/data/generated/unit-profiles.js (auto-generated)
export const ALL_UNIT_PROFILES = [
  {
    id: 'mi-swordsmen-ordinary',
    category: 'MI',
    name: 'Medium Swordsmen',
    type: 'swordsmen',
    quality: 'ordinary',
    properties: [],
    cost: 6,
    cohesion: 3,
    protection: 1,
    movement: { open: 3, rough: 3, difficult: 2, road: false },
    reco: 0
  },
  // ... alle ~130 Kombinationen
];
```

---

## 11. Abgrenzung

| Thema | Datei |
|-------|-------|
| Einheiten-Rendering | `unit-rendering.md` |
| Szenario-Baukasten UI | `scenario-builder.md` |
| Armee-Zusammenstellung (Budget) | `scenario-builder.md` |
| Movement-Allowance Details | `Table_Page_29.md`, `movement.md` |
| Unit Characteristics Details | `Table_Page_22.md` |
| Kampf-Faktoren | `melee.md`, `melee-decision-matrix.md` |
| Shooting-Faktoren | `shooting.md` |

---

> **Status dieser Datei:** Autoritativer Implementierungsauftrag. Datenmodell in Phase 1 vorbereiten.
> Vollständiger Szenario-Baukasten in Phase 13 implementieren.
> **Zuletzt aktualisiert:** Cohesion aus p.22, Movement aus p.29.
