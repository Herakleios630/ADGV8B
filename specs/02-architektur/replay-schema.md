# Replay-Schema – Spezifikation für Schach-Niveau-Replay

> **Version 1.0** – Dieses Dokument beschreibt das vollständige Replay-System für Art de la Guerre.
> Ziel: Ein Replay-System, das mindestens den Funktionsumfang von Schach-Replays (z.B. lichess/PGN) erreicht.

---

## 1. Übersicht

### 1.1 Zwei Benutzergruppen

| Gruppe | Ziel | Features |
|--------|------|----------|
| **Spieler (Analyse)** | Eigenes Spiel nachvollziehen, Fehler analysieren | Zeitstrahl, Vor/Zurück, Speed, Metadaten |
| **Entwickler (Debug)** | Bug reproduzieren und isolieren | State-Inspector, Hash-Prüfung, Breakpoints |

### 1.2 Datenfluss (Replay-Modus)

```
Replay-Datei (JSON)
  → Replay-Validator (Version, Hash, Korruptionserkennung)
    → Replay-Controller (dispatched Aktionen sequenziell)
      → Snapshot-Stack (alle N Aktionen State sichern)
        → Replay-Player (UI: Zeitstrahl, Controls)
          → Battlefield (passiver Modus: Animationen)
```

### 1.3 Vergleich Schach vs. Art de la Guerre

| Fähigkeit | Schach (PGN/lichess) | Art de la Guerre |
|-----------|----------------------|----------------|
| Vollständiges Zug-Log | ✅ PGN | ✅ Action-Log |
| Deterministisch | ✅ | ✅ (Seed-RNG) |
| Step vorwärts | ✅ | ✅ |
| Step rückwärts | ✅ (takeback) | ✅ (Snapshot-Stack) |
| Sprung zu Zug N | ✅ | ✅ (Snapshot + Fast-Forward) |
| Geschwindigkeitskontrolle | ✅ | ✅ (0.5x–max) |
| Export/Import | ✅ PGN | ✅ JSON |
| Metadaten (Header) | ✅ (Event, Date, Result) | ✅ (JSON-Schema) |
| Versionierung | ✅ (PGN-Standard) | ✅ (Replay-Format-Version) |
| URL-ladbar | ✅ (lichess ?replay=) | ✅ (?replay=URL) |
| Passiver UI-Modus | ✅ (nur beobachten) | ✅ (Animationen ohne UI-Interaktion) |
| Analyse-Tools | ✅ (Engine-Links) | 🔧 (geplant für V2) |

---

## 2. Snapshot-Stack (ToDo 1)

### 2.1 Zweck

Ermöglicht **Reverse-Step** und **Sprung zu Aktion N**, ohne das gesamte Replay von vorne abspielen zu müssen.

### 2.2 Aufnahmestrategie

Ein Snapshot wird **alle N Aktionen** erstellt. N ist konfigurierbar:

- **Default**: `SNAPSHOT_INTERVAL = 10` (alle 10 Aktionen ein Snapshot)
- **Bei Phasenwechsel** (Phase-Transition) zusätzlicher Snapshot
- **Bei Spielerwechsel** (P1 → P2) zusätzlicher Snapshot

### 2.3 Speicherstrategie

- **Ringbuffer** mit maximal `MAX_SNAPSHOTS = 200` Einträgen
- Deckt damit 200 × 10 = 2000 Aktionen ab (deutlich mehr als ein typisches Spiel)
- Snapshots speichern den **vollständigen serialisierbaren State**

### 2.4 Snapshot-Format

```js
{
  "snapshotIndex": 5,          // Fortlaufender Index
  "actionIndex": 47,           // Letzte verarbeitete Action
  "actionType": "CONFIRM_ADVANCE", // Typ der letzten Action
  "timestamp": 1000,           // Relative Spieldauer in ms (für Zeitstrahl)
  "state": { /* vollständiger serialisierbarer Game-State */ },
  "step": {           // RNG-Zustand zum Zeitpunkt des Snapshots
    "seed": 1234567,
    "drawLog": []
  },
  "hash": "a1b2c3d4"          // hashState(state) für Integrität
}
```

### 2.5 Serialisierung

- `JSON.stringify(State)` – State muss vollständig serialisierbar sein (keine Funktionen, keine Zirkelreferenzen)
- State wird **nicht komprimiert** – Snapshots sind für Entwickler lesbar

### 2.6 Performance-Überlegung

- Ein vollständiger State-Snapshot für ~50 Einheiten schätze ich auf ~5–15 KB (serialisiert)
- 200 Snapshots = ~1–3 MB RAM
- Akzeptabel für ein Browser-Spiel

---

## 3. Reverse-Step (ToDo 2)

### 3.1 Algorithmus

```
reverseStep(currentActionIndex):
  1. Finde den letzten Snapshot mit snapshotIndex < currentActionIndex
  2. Lade Snapshot.State → setze gameState zurück
  3. Setze RNG-Seed auf Snapshot.Seed
  4. Spule von snapshot.actionIndex+1 bis currentActionIndex-1 vor
     (dispatche Aktionen aus actionLog ohne UI-Animationen)
  5. Gib State zurück → UI zeigt neuen State
```

### 3.2 Edge Cases

- **Erste Aktion (Index 0)**: Kein Snapshot nötig – initialer Zustand wird als Snapshot 0 gespeichert
- **Snapshot direkt vor Ziel**: spule nur 0–9 Aktionen vor (schnell, da keine Animation)
- **Kein Snapshot verfügbar**: Fallback – von Anfang (Snapshot 0) spulen

### 3.3 Integritätsprüfung

Nach jedem Fast-Forward (Spulen) wird `hashState(state)` mit dem gespeicherten `stateHashAfter` der letzten gespulten Action verglichen. Bei Abweichung: Fehlermeldung, Replay wird gestoppt.

---

## 4. Sprung zu Aktion N (ToDo 3)

### 4.1 Algorithmus

```
jumpToAction(targetActionIndex):
  1. Setze Ziel = targetActionIndex
  2. Finde Snapshot mit max(snapshotIndex) < Ziel
     → binäre Suche im Snapshot-Stack (O(log n))
  3. Lade Snapshot.State
  4. Setze RNG-Seed auf Snapshot.Seed  
  5. Spule von snapshot.actionIndex+1 bis Ziel
  6. Gib State zurück
```

### 4.2 UI-Darstellung

- Zeitstrahl zeigt alle Aktionen als Punkte
- Snapshots werden als dickere Markierungen auf dem Zeitstrahl dargestellt
- Beim Klick auf einen Aktionspunkt → `jumpToAction(n)`
- Während des Spulens: "Spiele zu Aktion 47..." mit kurzem Lade-Indikator

### 4.3 Optimierung

Für max-Geschwindigkeit (instant jump) werden Animationen deaktiviert:
- `SKIP_ANIMATION = true` beim Spulen
- Nur State-Updates, kein DOM-Interpolieren

---

## 5. Geschwindigkeitskontrolle (ToDo 4)

### 5.1 Speed-Stufen

| Stufe | Bezeichnung | Verzögerung pro Action | Nutzung |
|-------|-------------|------------------------|---------|
| 0.5x | Langsam | 2000 ms | Detail-Analyse |
| 1x | Normal | 1000 ms | Standard-Wiedergabe |
| 2x | Schnell | 500 ms | Überblick |
| 5x | Sehr schnell | 200 ms | Grob-Überblick |
| 10x | Turbo | 100 ms | Schnell-Vorspul |
| max | Sofort | 0 ms (requestAnimationFrame) | Zum gewünschten Zeitpunkt springen |

### 5.2 Auto-Play

```
autoPlay:
  - Timer-basiert: setInterval mit aktueller Verzögerung
  - Dispatch nächste Action aus actionLog
  - Bei Geschwindigkeitswechsel: Timer neu starten
  - Pause-Bedingungen:
    * Replay-Start: Pausiert bei Aktion 0 (wartet auf Play-Klick)
    * Replay-Ende: Automatische Pause nach letzter Aktion
    * Optionale Pause bei: jeder Charge/Shooting/Melee-Aktion
```

### 5.3 Pause-Bedingungen

Standardmäßig pausiert Auto-Play bei:

- **Charge-Kontakt** (damit Spieler die Situation analysieren kann)
- **Reaction-Phase** (Charge Reaction des Verteidigers)
- **Evade-Ergebnis** (Evade-Distanz-Würfel)
- **Shooting-Ergebnis** (Treffer-Würfel)
- **Melee-Ergebnis** (Kampf-Auflösung)
- **Rout-Check** (Rout-Ergebnis)
- **Spielende** (nach letzter Aktion)

Der Spieler kann "Pause bei Würfelergebnissen" an- und ausschalten.

---

## 6. Metadaten-Header (ToDo 5)

### 6.1 JSON-Schema

```js
{
  "$schema": "https://adg-online.dev/replay-schema-v1.json",
  "type": "object",
  "required": ["replayVersion", "gameVersion", "scenarioId", "players", "rngState", "actions"],
  
  "properties": {
    "replayVersion": {
      "type": "string",
      "description": "Format-Version des Replays (z.B. '1.0')",
      "pattern": "^\\d+\\.\\d+$"
    },
    "gameVersion": {
      "type": "string",
      "description": "Version der Spiel-Engine, die das Replay erzeugt hat"
    },
    "scenarioId": {
      "type": "string",
      "description": "ID des gespielten Szenarios"
    },
    "scenarioName": {
      "type": "string",
      "description": "Name des Szenarios (für UI-Anzeige)"
    },
    "players": {
      "type": "array",
      "minItems": 2,
      "maxItems": 2,
      "items": {
        "type": "object",
        "required": ["name", "side"],
        "properties": {
          "name":  { "type": "string" },
          "side":  { "type": "string", "enum": ["p1", "p2"] },
          "army":  { "type": "string" },
          "points": { "type": "integer", "minimum": 0 }
        }
      }
    },
    "date": {
      "type": "string",
      "format": "date-time",
      "description": "Erstellungsdatum des Replays (ISO 8601)"
    },
    "duration": {
      "type": "integer",
      "description": "Spieldauer in Sekunden"
    },
    "result": {
      "type": "object",
      "properties": {
        "winner":    { "type": "string", "enum": ["p1", "p2", "draw"] },
        "reason":    { "type": "string", "enum": ["army-rout", "points", "concede", "timeout"] },
        "description": { "type": "string" }
      }
    },
    "rngState": {
      "type": "object",
      "description": "Initialer RNG-Zustand für deterministisches Replay (seed + drawLog gemäß ADR-010)",
      "required": ["seed"],
      "properties": {
        "seed": { "type": "integer", "description": "Initialer Mulberry32 Seed" },
        "drawLog": { "type": "array", "description": "Aufgezeichnete Zufallszüge (RngDraw[])" }
      }
    },
    "actionCount": {
      "type": "integer",
      "description": "Gesamtanzahl der Aktionen im Replay"
    }
  }
}
```

### 6.2 Beispiel-Header

```json
{
  "replayVersion": "1.0",
  "gameVersion": "0.12.0",
  "scenarioId": "charge-drill-front",
  "scenarioName": "Charge Drill – Front",
  "players": [
    { "name": "SpielerA", "side": "p1", "army": "Later Roman", "points": 200 },
    { "name": "SpielerB", "side": "p2", "army": "Early German", "points": 200 }
  ],
  "date": "2025-07-11T18:30:00Z",
  "duration": 2400,
  "result": {
    "winner": "p1",
    "reason": "army-rout",
    "description": "Army cohesion of P2 reached 0"
  },
  "rngState": { "seed": 1234567, "drawLog": [] },
  "actionCount": 87
}
```

---

## 7. Replay-Player UI (ToDo 6)

### 7.1 Layout

```
┌────────────────────────────────────────────────────────────┐
│  [◀◀] [◀] [▶ / ⏸] [▶▶]  [0.5x ▼]  [Aktion 47/87]  [⏹] │  ← Steuerleiste
│  ●━━━━━━━━━━━━━●━━━━━━━━━━━━━━━●━━━━━━━━━━━━━●━━━━━━━    │  ← Zeitstrahl
│  s0             s5             s10            s15         │  ← Snapshot-Markierungen
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌────────────────────────────────────────────────────┐    │
│  │                                                    │    │
│  │               Battlefield (passiv)                  │    │  ← Einheiten-Animationen
│  │               Keine Interaktion                     │    │
│  │               Nur beobachten                        │    │
│  │                                                    │    │
│  └────────────────────────────────────────────────────┘    │
├────────────────────────────────────────────────────────────┤
│  ⚔️ Charge Kontakt: Einheit 5 → Einheit 3 [Front]       │  ← Aktionsliste
│  🎲 Evade Distanz: Einheit 3 würfelt 4"                  │
│  🏹 Shooting: Einheit 7 schießt auf Einheit 2 → 2 Hits │
│  ⚔️ Melee: Einheit 5 vs Einheit 3 → Sieger P1           │  ← Scrollbar
│  ...                                                       │
└────────────────────────────────────────────────────────────┘
```

### 7.2 Steuerungselemente

| Element | Funktion | Hotkey |
|---------|----------|--------|
| ◀◀ (Skip Back) | Sprung zum letzten Snapshot | `J` |
| ◀ (Step Back) | Eine Aktion zurück | `←` oder `Z` |
| ▶ / ⏸ (Play/Pause) | Auto-Play starten/pausieren | `Space` |
| ▶▶ (Skip Forward) | Sprung zum nächsten Snapshot | `L` |
| ⏹ (Stop) | Replay zurücksetzen auf Aktion 0 | `R` |
| Speed-Dropdown | Geschwindigkeit wählen | `1`–`5` |
| Aktion X/Y | Aktuelle Position + Gesamtanzahl | – |

### 7.3 Zeitstrahl

- **Horizontale Leiste** unter den Steuerungen
- **Jede Aktion** als dünner vertikaler Strich
- **Snapshots** als dickere Markierung (●)
- **Im Fokus stehende Aktion** wird farblich hervorgehoben
- **Klickbar**: Klick auf eine Position springt zur nächstgelegenen Aktion
- **Zoom**: Scrollrad auf dem Zeitstrahl zoomt in/aus (feinere Auflösung)
- **Aktuelles Segment** (zwischen zwei Snapshots) wird farblich hinterlegt

### 7.4 Aktionsliste

- **Rechte Seitenleiste** (einklagbar)
- Zeigt jede Aktion als Zeile mit Icon + Text
- **Icons**: nach Action-Typ (⚔️ Charge, 🎲 Würfel, 🏹 Shooting, 🚶 Movement, ...)
- **Filterbar**: Nur bestimmte Action-Typen anzeigen (z.B. nur Melee)
- **Klickbar**: Klick auf eine Zeile → `jumpToAction(n)`
- **Aktuelle Zeile** wird hervorgehoben und automatisch in den sichtbaren Bereich gescrollt

---

## 8. Passiver UI-Modus (ToDo 7)

### 8.1 Prinzip

Im passiven Modus zeigt das Battlefield die Einheiten-Bewegungen, aber:

- **Keine Klick-Interaktion** auf Einheiten oder Buttons
- **Kein Preview-Ghost** (Entscheidungen wurden bereits getroffen)
- **Kein Context-Menü, kein Rechtsklick**
- **Alle UI-Elemente außer Replay-Controls sind deaktiviert**

### 8.2 Animationen zwischen States

```js
// Konzept: Interpolation zwischen zwei States
function interpolateState(stateA, stateB, progress) {
  // progress = 0.0 (stateA) bis 1.0 (stateB)
  return {
    units: stateA.units.map((unitA, i) => {
      const unitB = stateB.units[i];
      return {
        ...unitA,
        xUd: lerp(unitA.xUd, unitB.xUd, progress),
        yUd: lerp(unitA.yUd, unitB.yUd, progress),
        rotationRadians: lerpAngle(unitA.rotationRadians, unitB.rotationRadians, progress),
      };
    }),
  };
}
```

### 8.3 Animationsdetail

| Bewegungstyp | Dauer | Interpolation |
|-------------|-------|---------------|
| Advance (2 UD) | 400 ms | Linear |
| Wheel | 300 ms | Ease-In-Out |
| Charge-Kontakt | 800 ms | Ease-Out (schneller Start, sanftes Ende) |
| Evade | 600 ms | Linear |
| Conformation (shifting) | 400 ms | Ease-In-Out |
| Rout-Bewegung | 500 ms | Linear |
| Shooting-Pfeil | 200 ms | Instant (Pfeil über Animation) |
| Melee-Kontakt | 300 ms | Instant (Ergebnis-Overlay) |

### 8.4 Overlays im passiven Modus

- **Action-Typ** wird kurz eingeblendet: "Advance: Einheit 5" (oben links, 2s)
- **Würfelergebnisse** werden als großer Dice-Overlay eingeblendet (3s)
- **Kampfergebnisse** (Melee) als Combat-Overlay (5s, bis zur nächsten Aktion)
- **Phase-Wechsel** wird im Top-Bar angezeigt

---

## 9. Replay-Laden (ToDo 8)

### 9.1 Lademethoden

| Methode | Beschreibung | Beispiel |
|---------|-------------|----------|
| **URL-Parameter** | `?replay=` mit URL-encoded JSON oder externer URL | `?replay=data:,...` oder `?replay=https://example.com/replay.json` |
| **Startbildschirm** | Button "Replay laden" öffnet File-Selector | Drag & Drop oder Klick |
| **Drag & Drop** | Replay-JSON-Datei auf das Browser-Fenster ziehen | Datei wird validiert und geladen |
| **Lokaler Speicher** | Letzte 5 Replays werden in localStorage gespeichert | Schnelles Nachladen |

### 9.2 Startbildschirm-Integration

```
┌─────────────────────────────────┐
│                                 │
│        ⚔️ ADG ONLINE V2         │
│                                 │
│  [ 🎮 Neues Spiel ]            │
│  [ 📂 Szenario laden ]         │
│  [ 📺 Replay laden ]  ← NEU    │  ← Öffnet File-Selector
│  [ ⚙️ Optionen ]               │
│                                 │
│  ── Letzte Replays ──           │
│  1. P1 vs P2 – 2025-07-11  ⏎   │
│  2. P1 vs P2 – 2025-07-10  ⏎   │
│  3. ...                         │
│                                 │
└─────────────────────────────────┘
```

### 9.3 Validierung beim Laden

```js
function validateReplay(replayData) {
  // 1. Ist es ein gültiges JSON?
  if (typeof replayData !== 'object') return { valid: false, error: 'Invalid JSON' };
  
  // 2. Hat es alle erforderlichen Felder?
  const required = ['replayVersion', 'actions', 'seed'];
  for (const field of required) {
    if (!(field in replayData)) return { valid: false, error: `Missing field: ${field}` };
  }
  
  // 3. Ist die Version kompatibel?
  if (!isVersionCompatible(replayData.replayVersion)) {
    return { valid: false, error: `Incompatible version: ${replayData.replayVersion}` };
  }
  
  // 4. Sind alle Aktionen wohlgeformt?
  for (let i = 0; i < replayData.actions.length; i++) {
    const action = replayData.actions[i];
    if (!action.actionType) return { valid: false, error: `Action ${i} missing actionType` };
    if (action.stateHashBefore && !/^[a-f0-9]{8}$/.test(action.stateHashBefore)) {
      return { valid: false, error: `Action ${i} invalid stateHashBefore` };
    }
  }
  
  // 5. Sind die Metadaten vollständig?
  if (replayData.players && replayData.players.length !== 2) {
    return { valid: false, error: 'Need exactly 2 players' };
  }
  
  return { valid: true, replay: replayData };
}
```

### 9.4 Fehler beim Laden

| Fehler | UI-Reaktion |
|--------|-------------|
| Version inkompatibel | "Replay wurde mit Version X erstellt, aktuell ist Version Y. Bitte updaten." |
| Beschädigte Action (fehlendes Feld) | "Replay ist korrupt (Action 23: fehlendes actionType). Replay kann nicht geladen werden." |
| Hash-Konflikt (stateHash stimmt nicht) | "Replay-Integritätsprüfung fehlgeschlagen. Das Replay könnte manipuliert sein." |
| Seed nicht gesetzt | "Kein Seed gefunden. Replay ist nicht deterministisch wiederholbar." |
| Unbekannter Action-Typ | "Unbekannte Aktion 'MYSTERY_ACTION' in Action 15. Wird übersprungen." (Warnung, kein Abbruch) |

---

## 10. Versionierung & Abwärtskompatibilität (ToDo 9)

### 10.1 Replay-Format-Versionen

| Version | Änderungen | Status |
|---------|-----------|--------|
| 1.0 | Initiales Format mit Action-Log, Metadaten, Snapshots | 🟢 Aktuell |
| (zukünftig) | ... | 🔵 Geplant |

### 10.2 Kompatibilitätsregeln

```js
// Versionierung: semantisch
// Major.Minor
// Major-Bump: Breaking Changes (alte Replays nicht abspielbar)
// Minor-Bump: Erweiterungen (alte Replays abspielbar, neue Features optional)

function isVersionCompatible(replayVersion) {
  const [major, minor] = replayVersion.split('.').map(Number);
  const [currentMajor, currentMinor] = REPLAY_VERSION.split('.').map(Number);
  
  // Gleiche Major → kompatibel (Minor-Upgrades ignorieren)
  if (major === currentMajor) return true;
  
  // Alte Major-Version → inkompatibel
  return false;
}
```

### 10.3 Migrationspfad

Bei Breaking Changes (Major-Bump):

1. **Erkennung**: Replay-Version wird beim Laden geprüft
2. **Hinweis**: "Dieses Replay wurde mit einer älteren/nicht-kompatiblen Version erstellt."
3. **Option A**: Automatische Migration (falls möglich) – `migrateReplayV1ToV2(replay)`
4. **Option B**: Manuelle Konvertierung über separates Tool (für komplexe Änderungen)
5. **Option C**: Ablehnung mit Upgrade-Hinweis

### 10.4 Erweiterbarkeit

Neue Felder im Action-Log werden ignoriert (forward-compatibility):

```js
// Action-Log-Eintrag aus V1.0
{ "actionType": "CONFIRM_ADVANCE", "payload": { "unitId": "5" } }

// Action-Log-Eintrag aus V1.1 (neues Feld: distanceUd)
{ "actionType": "CONFIRM_ADVANCE", "payload": { "unitId": "5", "distanceUd": 2.0 } }
// V1.0-Player ignoriert das neue Feld distanceUd einfach
```

---

## 11. Spieler-Replay vs. Dev-Replay (ToDo 10 + 11)

### 11.1 Abgrenzung

| Aspekt | Spieler-Replay (Analyse) | Dev-Replay (Bug-Reproduktion) |
|--------|-------------------------|-------------------------------|
| **Zielgruppe** | Spieler | Entwickler |
| **UI** | Replay-Player, Zeitstrahl, Animationen | State-Inspector, Breakpoints |
| **Metadaten** | Vollständig (Namen, Ergebnis) | Nur technisch (Engine-Version, Seed) |
| **Geschwindigkeit** | 0.5x–max | max (sofort) |
| **Snapshot-Stack** | Für Vor/Zurück | Für Sprung zu beliebiger Action |
| **Fehler-Toleranz** | Streng (keine Korruption) | Tolerant (auch teilweise geladen) |
| **Export** | .adgreplay-Datei | .adgreplay-Datei + JSON-Zeile im Log |

### 11.2 Roadmap-Integration

**Vorgeschlagene Roadmap-Änderung:**

| Phase | Inhalt | Status-Änderung |
|-------|--------|----------------|
| **2b (neu): Replay-Infrastruktur** (1 Woche) | Snapshot-Stack, Replay-Controller, Validator, Header-Schema | neu |
| Phase 3–13 | Normale Feature-Entwicklung (jede Phase loggt automatisch) | unverändert |
| **Phase 14: Replay-UI** | Replay-Player, passiver Modus, Zeitstrahl, Aktionsliste | bleibt, aber früher begonnen |

**Begründung:**
- Phase 2b ist **Voraussetzung** für Debug während der Entwicklung
- Phase 14 bleibt für UI-Polish, aber die Infrastruktur kommt früher
- Jede neue Phase profitiert sofort von Replay-Debug (kein Warten bis Phase 14)

### 11.3 Empfohlene Ordner-Struktur (Code)

```
src/
  replay/
    replay-controller.js    ← NEU: Step vor/zurück, Sprung, Speed
    snapshot-stack.js       ← NEU: Snapshot-Aufnahme und -Suche
    replay-validator.js     ← NEU: Version, Hash, Korruption
    replay-header-schema.js ← NEU: JSON-Schema für Metadaten
  state/
    action-log.js           ← ANPASSEN: Metadaten-Header + Snapshot-Refs anhängen
  ui/
    replay-player.js        ← NEU: Vollständiger Player (Controls + Zeitstrahl)
    replay-overlay.js       ← NEU: Aktionsliste, Filter
    battlefield.js          ← ANPASSEN: Passiven Modus ergänzen
    start-screen.js         ← ANPASSEN: "Replay laden" Button
  constants/
    replay.js               ← NEU: SNAPSHOT_INTERVAL, MAX_SNAPSHOTS, SPEED_STEPS
```

---

## 12. Anhang: Vollständiges Replay-JSON (Beispiel)

```json
{
  "replayVersion": "1.0",
  "gameVersion": "0.12.0",
  "scenarioId": "charge-drill-front",
  "scenarioName": "Charge Drill – Front",
  "players": [
    { "name": "SpielerA", "side": "p1", "army": "Later Roman", "points": 200 },
    { "name": "SpielerB", "side": "p2", "army": "Early German", "points": 200 }
  ],
  "date": "2025-07-11T18:30:00Z",
  "duration": 2400,
  "result": {
    "winner": "p1",
    "reason": "army-rout",
    "description": "Army cohesion of P2 reached 0"
  },
  "rngState": { "seed": 1234567, "drawLog": [] },
  "actionCount": 87,
  
  "snapshots": [
    {
      "snapshotIndex": 0,
      "actionIndex": 0,
      "actionType": "INIT",
      "timestamp": 0,
  "rngState": {
    "seed": 1234567,
    "drawLog": []
  },
      "hash": "a1111111"
    },
    {
      "snapshotIndex": 1,
      "actionIndex": 10,
      "actionType": "CONFIRM_ADVANCE",
      "timestamp": 45000,
      "rngState": {
        "seed": 1234599,
        "drawLog": []
      },
      "hash": "b2222222"
    }
  ],
  
  "actions": [
    {
      "actionType": "INIT",
      "payload": { "scenarioId": "charge-drill-front" },
      "timestamp": 0,
      "stateHashBefore": null,
      "stateHashAfter": "a1111111",
      "randomValues": []
    },
    {
      "actionType": "SELECT_UNIT",
      "payload": { "unitId": "5" },
      "timestamp": 5200,
      "stateHashBefore": "a1111111",
      "stateHashAfter": "a2222222",
      "randomValues": []
    },
    {
      "actionType": "BEGIN_CHARGE",
      "payload": { "unitId": "5", "targetId": "3" },
      "timestamp": 8400,
      "stateHashBefore": "a2222222",
      "stateHashAfter": "a3333333",
      "randomValues": []
    },
    {
      "actionType": "DECLARE_REACTION",
      "payload": { "unitId": "3", "reaction": "stand-and-shoot" },
      "timestamp": 12300,
      "stateHashBefore": "a3333333",
      "stateHashAfter": "a4444444",
      "randomValues": []
    },
    {
      "actionType": "ROLL_EVADE_DISTANCE",
      "payload": { "unitId": "3", "distanceUd": 2 },
      "timestamp": 15600,
      "stateHashBefore": "a4444444",
      "stateHashAfter": "a5555555",
      "randomValues": [14, 28, 7]
    },
    {
      "actionType": "RESOLVE_CHARGE",
      "payload": {
        "chargerId": "5", "targetId": "3",
        "contactType": "front", "distanceUd": 3.5
      },
      "timestamp": 21000,
      "stateHashBefore": "a5555555",
      "stateHashAfter": "a6666666",
      "randomValues": []
    }
  ]
}
```

---

## 13. Dateien, die aktualisiert werden müssen

| Datei | Änderung |
|-------|----------|
| `docs/spec/02-architektur/replay-schema.md` | **Diese Datei** – Neu erstellt |
| `docs/spec/02-architektur/data-flow.md` | Replay-Datenfluss im Action-Log-Abschnitt ergänzen |
| `docs/spec/02-architektur/testing-strategie.md` | Replay-Testing (Validator, Snapshot-Konsistenz, Roundtrip) |
| `docs/spec/04-roadmap/roadmap.md` | Phase 2b einfügen, Phase 14 Beschreibung erweitern |
| `docs/spec/03-tasks/` (neu) | Task-Datei für Phase 2b: "Replay-Infrastruktur" |
| `docs/planning/handover.md` | Status und nächste Schritte dokumentieren |
| `README.md` | Replay-Feature erwähnen (sobald implementiert) |

---

## Änderungshistorie

| Datum | Version | Änderung |
|-------|---------|----------|
| 2025-07-11 | 1.0 | Initiale Spezifikation |