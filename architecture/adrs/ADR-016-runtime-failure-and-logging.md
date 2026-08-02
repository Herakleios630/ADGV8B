# ADR-016: Runtime Failure, Logging & Privacy Boundary

- **Status:** Accepted
- **Erstellt:** 2026-07-15

## Entscheidung

Drei getrennte Fehlerklassen:

| Klasse | Beispiel | Behandlung |
|--------|---------|-----------|
| **Rule Diagnostic** | "Slide blocked in ZOC" | Angezeigt, kein Crash |
| **Expected App Error** | "Save failed (disk full)" | Angezeigt, Recovery möglich |
| **Fatal Technical Error** | "Schema validation failed" | Crash, Save-Protection |

Logs enthalten:
- Strukturierte Einträge mit Match-ID + Correlation-ID
- KEINE privaten Gegnerdaten (Hidden Information)
- Debug-Bundle nur mit explizitem User-Export, ohne gegnerische Private-Data

## Konsequenzen

- Rule Diagnostics ≠ App Errors ≠ Fatale Fehler (getrennte Code-Pfade)
- Kein Logging von Battle Plans, Ambush-Inhalten oder gegnerischen Private States
