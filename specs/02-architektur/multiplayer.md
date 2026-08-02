# Multiplayer & Server Architecture – Spec

> **Zweck:** Definiert die Multiplayer-Architektur für Art de la Guerre.
> Client-Server-Modell mit WebSockets, Action-Log-basiertem
> Game-Loop, Server-Autorität für Regelvalidierung und Zufälle,
> Persistenz für Speichern/Laden, Report-System.

## Source References

| Priorität | Quelle | Bereich |
|-----------|--------|---------|
| 1 | ADG Konzept (Nutzer) | Server-Struktur, Features |
| 2 | `docs/spec/02-architektur/replay-schema.md` | Action-Log, Snapshot-Stack |
| 3 | `docs/spec/02-architektur/data-flow.md` | State-Management |
| 4 | `docs/spec/01-regelwerk/sequence-of-play.md` | Phasen-Ablauf |

---

## 1. Server-Plattform

- **Host**: Ubuntu Server (Dyndns)
- **Runtime**: Node.js (gleiche Sprache wie Client)
- **Protokoll**: WebSocket (ws / socket.io)
- **Persistenz**: SQLite (identisch zum Client) für Spiele, Reports, User-Daten

---

## 2. Features

| Feature | Beschreibung |
|---------|-------------|
| **Spiele erstellen** | Spieler A erstellt Spiel (Szenario + Armee wählen) |
| **Spielen** | Echtzeit-WebSocket, Phasen-Protokoll wie Hotseat |
| **Speichern** | Spielstand server-seitig speichern |
| **Laden** | Gespeichertes Spiel wieder aufnehmen |
| **Reports** | Nach Spielende: Report als JSON gespeichert, abrufbar |
| **Parallele Geheimphase** | Setup/Ambush beide Spieler gleichzeitig, erst danach Deployment abwechselnd |

---

## 3. Architektur-Übersicht

```
┌──────────────┐       WebSocket        ┌──────────────┐
│   Client A   │ ←───────────────────→  │   Server     │
│  (Browser)   │                         │  (Node.js)   │
│              │                         │              │
│  Renderer    │                         │  Validator   │
│  UI          │                         │  State-Mgr   │
│  Action-Log  │                         │  Persistenz  │
└──────────────┘                         │              │
                                         │  ┌────────┐  │
┌──────────────┐       WebSocket        │  │ SQLite │  │
│   Client B   │ ←───────────────────→  │  └────────┘  │
│  (Browser)   │                         └──────────────┘
└──────────────┘
```

---

## 4. Game Loop (Multiplayer)

### 4.1 Grundprinzip

- **Server ist autoritativ**: Validiert alle Aktionen gegen die Regeln
- **Client ist "dumm"**: Sendet Action, empfängt bestätigten State
- **Action-Log** ist die gemeinsame Wahrheit (wie im Replay-System)
- **Kein Client-seitiges Vorberechnen** von Zufällen

### 4.2 Phasen-Ablauf

| Phase | Modus | Beschreibung |
|-------|-------|-------------|
| **Setup (Armee wählen)** | Parallel | Beide Spieler wählen Armee + Szenario |
| **Deployment (Corps)** | Abwechselnd | P1 stellt Corps auf → P2 → P1 → P2... |
| **Battle Plan / Ambush** | Parallel | Beide legen geheime Pläne fest |
| **Movement** | Abwechselnd | Phasing Player bewegt, anderer sieht zu (passiv) |
| **Charge** | Abwechselnd | Phasing Player deklariert, Non-Phasing reagiert |
| **Shooting** | Abwechselnd | Phasing Player schießt |
| **Melee** | Abwechselnd | Server löst auf, beide sehen Ergebnis |
| **Rout** | Abwechselnd | Server berechnet Flucht |

### 4.3 Nachrichten-Fluss

```
Client A                Server                 Client B
   │                       │                       │
   │── ACTION: ADVANCE ──→│                       │
   │                       │── VALIDATE ──→ (OK)  │
   │                       │── STATE_UPDATE ──→   │
   │←── STATE_UPDATE ──── │                       │
   │                       │                       │
   │                       │        (passiv)      │
   │                       │                       │
```

---

## 5. Datenmodell

### 5.1 Server-seitig

```js
db.games = {
  id: string (uuid),
  scenarioId: string,
  playerA: userId,
  playerB: userId,
  status: 'waiting' | 'deployment' | 'playing' | 'finished',
  currentPhase: string,
  activePlayer: 'A' | 'B',
  actionLog: JSONL,       // Vollständiges Action-Log
  snapshots: JSON[],       // Server-Snapshots (alle 50 Aktionen)
  createdAt: timestamp,
  updatedAt: timestamp,
  winner: null | 'A' | 'B' | 'draw'
};

db.reports = {
  id: string,
  gameId: string,
  playerA: userId,
  playerB: userId,
  result: { winner, cohesionLost, turns },
  replayUrl: string,       // Pfad zur Replay-Datei
  createdAt: timestamp
};
```

### 5.2 Client-seitig (identisch mit Hotseat)

- Der Client verwendet das **gleiche** State-Model wie Hotseat
- Action-Dispatch geht bei Multiplayer über WebSocket statt lokal
- Replay funktioniert identisch (Action-Log abspielen)

---

## 6. Speichern / Laden

### 6.1 Spiel speichern

- **Auslöser**: Spieler A klickt "Spiel speichern"
- Server speichert das gesamte Action-Log + letzten Snapshot
- Spiel kann jederzeit wieder geladen werden
- **Nur ein Spielstand pro Game-ID** (überschreibt)

### 6.2 Spiel laden

- Spieler laden das gespeicherte Spiel
- Server spult Action-Log ab (schnell, serverseitig)
- Beide Clients erhalten den aktuellen State
- Spiel wird fortgesetzt

---

## 7. Report-System

### 7.1 Was ist ein Report?

Ein Report ist das **Ergebnis** eines Spiels + Metadaten, ähnlich einem
Schach-PGN-Export:

```json
{
  "gameId": "abc-123",
  "scenario": "Open Battle (Standard 200 pts)",
  "playerA": "Spieler A (Seleukiden)",
  "playerB": "Spieler B (Römer)",
  "winner": "A",
  "turns": 6,
  "cohesionLostA": 12,
  "cohesionLostB": 28,
  "date": "2026-07-15T14:30:00Z",
  "replayUrl": "/replays/abc-123.json"
}
```

### 7.2 Report-Ansicht

- **Im Spielclient**: Liste aller eigenen Reports, filterbar
- **Replay abspielbar**: Aus Report-Detail direkt ins Replay springen

---

## 8. Sicherheit & Cheat-Prävention

- **Server validiert ALLES**: Kein Client-seitiges Vorberechnen
- **Seed-basiertes RNG**: Server generiert Seeds, Client kann nicht würfeln
- **Kein State-Blindvertrauen**: Server vergleicht Client-State-Hash mit eigenem
- **Action-Rate-Limiting**: Max 20 Aktionen/Sekunde pro Client

---

## 9. Implementierungs-Phasen (Vorschlag)

| Phase | Inhalt | Aufwand |
|-------|--------|--------|
| **M1** | Server-Grundgerüst (Node.js + ws + SQLite) | 1 Woche |
| **M2** | WebSocket-Protokoll (Action-Dispatch, State-Update) | 2 Wochen |
| **M3** | Speichern/Laden + Report-System | 1 Woche |
| **M4** | Parallele Setup-Phase + Player-Turns | 2 Wochen |
| **M5** | Sicherheit, Rate-Limiting, Integrationstests | 2 Wochen |

> **Eingeplant als Phase 17 (Multiplayer)** nach Phase 16 (Release Candidate).

---

## 10. Abgrenzung

| Thema | Datei |
|-------|-------|
| State-Management | `data-flow.md` |
| Replay-System | `replay-schema.md` |
| Action-Log-Format | `replay-schema.md` |
| RNG-Determinismus | `replay-schema.md` |
| Unit-Profile | `unit-profiles.md` |
| Szenario-Baukasten | `scenario-builder.md` |

---

> **Status dieser Datei:** Konzept. Detaillierte Implementierung in Phase 17.

---

## V4-Ergaenzungen (Game-Flow Walkthrough 2026-07-20)

### Room Codes

- Host erstellt Raum → Server generiert roomCode (z.B. `ADG-7XK2`)
- 6-stellig, alphanumerisch, Grossbuchstaben
- Code wird dem Host angezeigt: "Teile diesen Code: **ADG-7XK2**"
- Client gibt Code ein → joined Raum

### Game Lobby

```
┌──────────────────────────────────────────┐
│  LOBBY: ADG-7XK2                         │
│                                          │
│  Spieler A: Assyrian Empire [Bereit ✓]   │
│  Spieler B: Bedouin Nomads [Armee waehlen]│
│                                          │
│  [Start Game] (nur Host, wenn beide ready)│
│  [Raum verlassen]                        │
└──────────────────────────────────────────┘
```

- Beide Spieler sehen gleiche Lobby
- Army-Selection: Gleicher Screen wie Hotseat, JEDER Spieler waehlt seine Armee
- Ready-Status: Checkbox/Button pro Spieler
- Beide Ready → Host kann [Start Game] klicken
- [Start Game] → Setup S1 beginnt

### Disconnect Handling

- Bei Verbindungsabbruch: "Reconnecting... (30s)" Overlay
- Innerhalb 30s wieder verbunden → Spiel fortgesetzt
- Nach 30s keine Verbindung → "Opponent left. Save & Exit?" mit [Save & Exit] / [Wait]
- [Save & Exit] → Spielstand lokal gespeichert, zurueck zu START
- [Wait] → Timer reset, weitere 30s
