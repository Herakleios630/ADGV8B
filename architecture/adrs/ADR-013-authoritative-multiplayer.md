# ADR-013: Authoritative Multiplayer Intent Exchange

- **Status:** Accepted
- **Erstellt:** 2026-07-15
- **Ersetzt:** Keine

## Entscheidung

Multiplayer in V3 verwendet ein **authoritatives Server-Modell**:

```text
Client Player View
  → Intent (via WebSocket)
  → Server Application Use Case
  → Resolver + Reducer (mit server-seitigem RNG)
  → Canonical State + Replay
  → Per-Player Projection
  → Event/Projection Update an jeden Client
```

Clients dürfen lokale Ghost-Previews rechnen (identische Geometrie-Engine), aber nur der Server akzeptiert Intents, zieht RNG Draws, und schreibt Canonical State.

## Konsequenzen

- Kein Peer-to-Peer-Determinismus nötig (Client-Vertrauen irrelevant)
- Reconnect: Client empfängt einen **Player-View Snapshot** für seine authentifizierte Rolle,
  plus den Spieler-sichtbaren Event-Stream zum Aufholen. Der Server allein restored oder
  behält Canonical State. Kein Client erhält vollen Canonical-State-Zugriff.
- Sequenznummern und Idempotenz für Intents (Doppel-Sendung = kein Doppel-Effekt)
- RNG-Autorität ausschließlich Server
- Hotseat: selber Server-Prozess, zwei lokale Player Views

## Gegenargumente

- Server-Pflicht verhindert Offline-Spiel (akzeptiert für v1)
- Latenz: Intents sind kommandierte Aktionen (kein Echtzeit-Reflex-Spiel)
