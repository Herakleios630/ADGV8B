# ADR-015: AI Policy, Legal Intent & Headless Host Boundary

- **Status:** Accepted
- **Erstellt:** 2026-07-15

## Entscheidung

**AI konsumiert ausschließlich Player Projection + legale Intent-Menge.**
Sie darf keinen Canonical State lesen, keine Resolver-Regeln kopieren und keine Events konstruieren.

Der **Headless Host** verwendet exakt dieselben Application Use Cases wie UI und Multiplayer.

```text
Headless Host
  → Player Projection (AI's View)
  → LegalIntent[] (was ist erlaubt?)
  → AI wählt Intent
  → Application Use Case (identisch zu UI/Netzwerk)
  → Resolver + Reducer
  → Projection Update
  → Nächster Entscheidungszyklus
```

## Konsequenzen

- AI ist ein "Spieler-Adapter", kein "Engine-Backdoor"
- Gleiche Code-Pfade für Mensch, Netzwerk-Gegner und CPU
- Deterministische Budget-/Timeout-Grenze pro Entscheidung
