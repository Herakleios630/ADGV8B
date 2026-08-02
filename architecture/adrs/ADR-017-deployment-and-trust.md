# ADR-017: Deployment & Trust Model

- **Status:** Accepted
- **Erstellt:** 2026-07-15

## Entscheidung

| Aspekt | Wert |
|--------|------|
| Plattform | **Web-Browser.** Kein Desktop-Client in v1 |
| Server | **Authoritative Node.js Server.** Clients verbinden via Browser |
| Offline | **Nicht unterstützt in v1.** Server erforderlich |
| Hotseat | **Ja.** Zwei Spieler an einem Client. Player-View-Switch für private Phasen |
| Hosting | User hostet eigenen Server (localhost oder Netzwerk). Kein zentraler Game-Server |
| Assets | Alle Assets im Build gebündelt. Keine externen Abhängigkeiten zur Laufzeit |
| Updates | Server-Version gepinnt an Release. Client lädt bei Verbindung |

## Konsequenzen

- Kein Installer nötig (Browser)
- `npm start` startet lokalen Server, Clients verbinden via `http://localhost:4096`
- Keine User-Accounts, kein Login (lokales Netzwerk oder localhost)
- Hotseat: selber Browser, zwei Player Views via Tab-Wechsel oder Overlay.
  **Hotseat v1 is trust-based.** A shared unlocked browser does not provide cryptographic
  or screen-level secrecy between local players. The view switch reduces accidental exposure
  but is not a security boundary. Multiplayer secrecy (separate server sessions) is enforced
  by the server, not the client.

## Operational Details

- **Updates:** Client muss exakt zur Server-Build-/Release-ID passen. Abweichung = Verbindungsabbruch.
- **Session:** Server vergibt Session-Token bei Verbindung (kein User-Account). Token dient für Reconnect-Identität.
- **Player-Seat:** Host weist p1/p2 zu. Hotseat = ein Token, zwei Views.
- **Transport:** WebSocket + JSON-Intents/Events. `wss://` bei Remote, `ws://` bei localhost.
- **Persistence:** Server speichert in lokalem Verzeichnis. Kein Cloud-Server. Backup = manuell.
- **Host-Privilegien:** Host hat Zugriff auf Canonical State (Audit/Debug). Clients nicht.
- **Rate-Limiting:** Max 10 Intents/Sekunde/Client. Invalid-Intent = Diagnostic zurück.
