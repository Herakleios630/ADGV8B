# ADR-014: Save Snapshot, Replay Continuation & Compatibility

- **Status:** Accepted
- **Erstellt:** 2026-07-15

## Entscheidung

Drei getrennte Save-Artefakte:

1. **Server Canonical Checkpoint:** Vollständiger Canonical State + RNG-State + Draw-Log.
   Nur der Server persistiert diesen. Ermöglicht Match-Resume.
2. **Client Export:** Player-View-Snapshot für einen Spieler. Nur sichtbare Information.
   Kein Match-Resume möglich — nur Archiv/Export.
3. **Replay Export:** Action-/Intent-Log + RNG-Log (ADR-010). Vollständig, deterministisch
   reproduzierbar. Kein Snapshot nötig.

Ein **Save** (Server-Checkpoint) enthält:

1. Vollständigen serialisierbaren **Player-View Snapshot** (kein Canonical State für Clients). Der Server persistiert Canonical State als Server-Checkpoint.
2. Gepinnte **Release-ID + Schema-Version + Geometry-Policy-ID** — bei Inkompatibilität: Lade-Fehler (fail-closed).
3. **RNG-State + Draw-Log** für deterministische Wiederaufnahme.
4. **Replay-Historie** ODER Snapshot als Startpunkt.
5. **Save-Integritäts-Hash** (SHA-256 über Snapshot + Log).

## Konsequenzen

- Keine stillschweigende Migration zwischen Versionen (fail-closed).
- Schema-Änderung zwischen Saves = expliziter Migrationspfad ODER Lade-Fehler.
- **Server ist Save-Autorität.** Clients können Export anfordern, aber nur der Server schreibt.
- **Manuelle Saves** (Spieler speichert) vs. **Server-Checkpoints** (automatisch nach jeder Phase) vs. **Replay-Export** (nur Action-Log) — drei getrennte Konzepte.
- **Aufbewahrung:** Server behält Saves bis zum manuellen Löschen oder Match-Ende.
- **Resume-Authentifizierung:** Spieler muss Session-Token besitzen um fortzusetzen.

## Gegenargumente

- Server-Pflicht für Saves = kein Offline-Save (akzeptiert für v1).
