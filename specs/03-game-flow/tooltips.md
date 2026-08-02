# Tooltips — Spec

> **Zweck:** Definiert Rechtsklick-Tooltips mit Fact-Statements zur Regel-Transparenz.
> **Quelle:** Game-Flow Walkthrough 2026-07-20
> **Status:** V4 Draft

---

## 1. Trigger

**Rechtsklick** auf Einheit oder UI-Element → Tooltip-Popup mit Fact-Statement.

Feature-Gate: ab G4 (Movement). Tooltips benötigen Einheiten auf dem Canvas um sinnvoll zu sein.

---

## 2. Tooltip-Typen

### 2.1 Einheiten-Tooltip

**Eigene Einheit (Rechtsklick):**

```
┌─────────────────────────────────────┐
│  Heavy Swordsmen                     │
│  Assyrian Empire, Corps 1            │
│                                     │
│  Typ: Heavy Infantry                 │
│  Qualitaet: Ordinary                 │
│  Cohesion: 4/4                       │
│  Bewegung: 2 UD                      │
│  Faehigkeiten: Impact, Armour        │
│                                     │
│  Status: Bereit                      │
│  @rule units-and-bases.md §3.1       │
│  @spec unit-profiles.md              │
└─────────────────────────────────────┘
```

**Gegnerische Einheit (Rechtsklick):**

```
┌─────────────────────────────────────┐
│  Light Horsemen                      │
│  Bedouin Nomads, Corps 2             │
│                                     │
│  Typ: Light Cavalry                  │
│  Status: Disordered                  │
│  Cohesion: 2 / ?                     │
│                                     │
│  (Nur oeffentliche Infos sichtbar)   │
└─────────────────────────────────────┘
```

### 2.2 Aktions-Button-Tooltip

```
Rechtsklick auf [Rally]-Button:
┌──────────────────────────────────────────┐
│  Rally — command-and-cp.md §3.1          │
│                                          │
│  "Rally tests are made by rolling 1D6.  │
│   If successful, the unit regains        │
│   one cohesion point."                   │
│                                          │
│  Target: 3+ (>4 UD vom Feind)            │
│          4+ (≤4 UD)                       │
│          5+ (Commander engaged)           │
│                                          │
│  Kostet 1 CP                             │
│  300DPI Z.3236-3240                      │
└──────────────────────────────────────────┘
```

### 2.3 Commander-Tooltip

```
Rechtsklick auf Commander:
┌─────────────────────────────────────┐
│  Commander: Ashurbanipal             │
│  Quality: Competent (+3)             │
│  CV: 3                               │
│  CP-Formel: ceil((1D6 + 3) / 2)     │
│                                      │
│  Status: Included in Heavy Infantry  │
│  Engaged in Melee: Ja                │
│                                      │
│  @rule command-and-cp.md §2.1        │
└─────────────────────────────────────┘
```

---

## 3. Technische Anforderungen

| # | Anforderung | Typ |
|---|-----------|-----|
| T1 | Tooltip erscheint bei `contextmenu`-Event, `preventDefault()` | MUSS |
| T2 | Tooltip schliesst bei Klick ausserhalb oder ESC | MUSS |
| T3 | Einheiten-Tooltip zeigt nur oeffentliche Infos fuer Gegner | MUSS |
| T4 | Jeder Tooltip enthaelt `@rule`- oder `@spec`-Quellenverweis | MUSS |
| T5 | Tooltip-Text kommt aus zentraler Fact-Datenbank, nicht hardcoded | MUSS |
| T6 | Position: Naehe Mauszeiger, automatisch innerhalb Viewport | SOLL |
| T7 | Maximal 300px breit, scrollbar bei Ueberlauf | SOLL |

---

## 4. Datenmodell

```typescript
interface TooltipData {
  type: 'unit' | 'action' | 'commander' | 'terrain';
  title: string;
  fields: { label: string; value: string; visible: boolean }[];
  sourceRef: string; // @rule oder @spec Verweis
  sourceLine: string; // 300DPI Z.XXXX oder spec §X.Y
}
```

---

## 5. Product Facts (abzuleiten)

| # | factId | Inhalt |
|---|--------|--------|
| 1 | `product.tooltips.trigger` | Rechtsklick = Tooltip, ESC/Klick-ausserhalb = Schliessen |
| 2 | `product.tooltips.unit-own` | Eigene Einheit: Alle Infos, Profil, Status |
| 3 | `product.tooltips.unit-enemy` | Gegner: Nur oeffentliche Infos |
| 4 | `product.tooltips.action` | Aktions-Button: Fact-Statement + @rule-Quelle |
| 5 | `product.tooltips.commander` | Commander: Qualitaet, CV, CP-Formel, Status |
| 6 | `product.tooltips.position` | Positionierung nahe Mauszeiger, Viewport-Clamping |
| 7 | `product.tooltips.data-source` | Texte aus Fact-Datenbank, nicht hardcoded |
