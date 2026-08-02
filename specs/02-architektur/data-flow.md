# Data Flow – Wie Daten durch das System fließen

> **Definiert den Weg der Daten: vom Benutzerklick bis zur visuellen Aktualisierung.**
> **Jeder Schritt hat einen klaren Ort (Engine, State, UI). Keine Abkürzungen.**

## Der Datenfluss in einem Satz

```
Benutzeraktion → UI feuert Intent → UseCase ruft Resolver (pure) 
→ ResolutionResult { RuleEvent[], Diagnostic[] } → Reducer wendet Events an 
→ Neuer State → UI liest neuen State → DOM aktualisiert
```

## Request-Lebenszyklus: Ein vollständiges Beispiel

**Was der Benutzer tut:** Einheit "u5" auswählen und 2 UD vorrücken.

### Schritt 1: Benutzer klickt Einheit an

```
UI (battlefield.js):
  onClick(event) → event.target ist DOM-Element von Einheit u5
  
  // UI liest NUR den State, berechnet nichts
  const unitId = event.target.dataset.unitId; // "u5"
  
  // UI feuert eine Action an den Reducer
  dispatch({ type: 'SELECT_UNIT', unitId: 'u5' });
```

### Schritt 2: Reducer verarbeitet die Action

```
State (movement-reducer.js):
  reduceMovement(state, action):
    if (action.type === 'SELECT_UNIT') {
      // Reducer validiert (gehört die Einheit zum aktiven Corps?)
      if (!isUnitInActiveCorps(state, action.unitId)) {
        // KEIN State-Change – UI zeigt Fehler an
        return state;
      }
      
      // Reducer ruft NUR Engine für Berechnungen
      const commandStatus = getCommandStatus(state, action.unitId);
      
      return {
        ...state,
        selectedUnitId: action.unitId,
        preview: null,  // Alte Vorschau löschen
      };
    }
```

### Schritt 3: UI aktualisiert die Anzeige

```
UI (battlefield.js):
  // UI abonniert State-Änderungen
  onStateChange(newState):
    if (newState.selectedUnitId !== this.lastSelectedUnitId) {
      // Alte Selektion entfernen
      this.clearSelectionHighlight();
      
      // Neue Selektion anzeigen (nur visuell!)
      this.highlightUnit(newState.selectedUnitId);
      
      this.lastSelectedUnitId = newState.selectedUnitId;
    }
```

### Schritt 4: Benutzer startet Advance

```
UI (left-panel.js):
  // Advance-Button wurde geklickt
  onAdvanceClick():
    dispatch({ type: 'BEGIN_ADVANCE_PREVIEW', unitId: 'u5', direction: 'forward' });
```

### Schritt 5: UseCase ruft Resolver, Reducer wendet Events an

```
// use-cases/movement.ts
export async function beginAdvancePreview(
  state: GameState,
  intent: { unitId: string; distanceUd: number }
): Promise<ResolutionResult> {
  const unit = getUnitById(state, intent.unitId);
  const enemyUnits = getEnemyUnitsForUnit(state, intent.unitId);
  
  // Resolver (pure) berechnet und validiert
  const resolutionResult = resolveAdvancePreview(unit, intent.distanceUd, enemyUnits);
  
  return resolutionResult; // { ruleEvents: RuleEvent[], diagnostics: Diagnostic[] }
}

// state/movement-reducer.ts
reduceMovement(state, action):
  if (action.type === 'BEGIN_ADVANCE_PREVIEW') {
    // Reducer wendet NUR die RuleEvents aus dem ResolutionResult an
    const resolutionResult = action.resolutionResult;
    
    return applyResolutionResult(state, resolutionResult);
    // → setzt preview: { ... } basierend auf RuleEvents
  }
```

The **Reducer never calls Engine/Resolver directly** — it only applies RuleEvents from the already-resolved `ResolutionResult`.

### Schritt 6: UI zeigt die Vorschau an

```
UI (battlefield.js):
  onStateChange(newState):
    if (newState.preview) {
      // UI rendert die Vorschau basierend auf State-Daten
      // KEINE eigene Berechnung – alle Werte kommen aus newState.preview
      this.renderAdvanceGhost(
        newState.preview.startPose,
        newState.preview.endPose,
        newState.preview.legal  // bestimmt Farbe (grün/rot)
      );
      
      // UI zeigt Diagnostiken an (kommt aus der Engine, nicht UI-eigen)
      this.renderDiagnostics(newState.preview.diagnostics);
    }
```

### Schritt 7: Benutzer bestätigt

```
UI (left-panel.js):
  onConfirmClick():
    dispatch({ type: 'CONFIRM_MOVEMENT' });
```

### Schritt 8: UseCase löst aus, Reducer wendet an

```
// use-cases/movement.ts
export async function confirmAdvanceMovement(
  state: GameState,
  unitId: string,
  endPose: Pose
): Promise<ResolutionResult> {
  const unit = getUnitById(state, unitId);
  
  // Resolver (pure) berechnet neuen Unit-State + erzeugt RuleEvents
  return resolveConfirmAdvance(unit, endPose);
  // → { ruleEvents: [{ type: 'UNIT_MOVED', unitId, newPose: endPose }, ...], diagnostics: [] }
}

// state/movement-reducer.ts
reduceMovement(state, action):
  if (action.type === 'CONFIRM_MOVEMENT') {
    const { ruleEvents } = action.resolutionResult;
    
    // Reducer als Event-Sink: wendet NUR RuleEvents an, ruft KEINE Resolver
    let nextState = state;
    for (const event of ruleEvents) {
      nextState = reduceRuleEvent(nextState, event);
    }
    return nextState;
  }
```

## Wer darf was? (Matrix)

| Aufgabe | Resolver | UseCase | State (Reducer) | UI |
|---------|----------|---------|-----------------|-----|
| Geometrie-Berechnung (Winkel, Distanz) | ✅ | ❌ | ❌ | ❌ |
| Regel-Validierung (ist Bewegung legal?) | ✅ | ❌ | ❌ | ❌ |
| ZOC-Erkennung (Feind in ZOC?) | ✅ | ❌ | ❌ | ❌ |
| Kampf-Modifier berechnen | ✅ | ❌ | ❌ | ❌ |
| Intent → Resolver orchestrieren | ❌ | ✅ | ❌ | ❌ |
| ResolutionResult → RuleEvents anwenden | ❌ | ❌ | ✅ | ❌ |
| Action-Log schreiben (für Replay) | ❌ | ❌ | ✅ | ❌ |
| State serialisieren | ❌ | ❌ | ✅ | ❌ |
| DOM-Elemente erzeugen/aktualisieren | ❌ | ❌ | ❌ | ✅ |
| Event-Handling (onClick) | ❌ | ❌ | ❌ | ✅ |
| Intent feuern (dispatch) | ❌ | ❌ | ❌ | ✅ |
| Farben basierend auf State wählen | ❌ | ❌ | ❌ | ✅ |
| Preview-Ghost anzeigen | ❌ | ❌ | ❌ | ✅ |

## Fehler-Fälle

### Fall 1: Resolver meldet "illegal"

```js
// Resolver (pure function)
function resolveAdvancePreview(unit, distanceUd, enemyUnits) {
  const endPose = calculateAdvanceEndPose(unit.pose, distanceUd);
  if (isInEnemyZoc(endPose, enemyUnits)) {
    return {
      ruleEvents: [],
      diagnostics: [{ code: 'zoc-blocked', text: 'Zielposition ist in feindlicher ZOC' }],
      preview: { legal: false },
    };
  }
  return { ruleEvents: [], diagnostics: [], preview: { legal: true, endPose } };
}

// → UseCase ruft Resolver, gibt ResolutionResult zurück
// → Reducer wendet RuleEvents an (hier: keine) und speichert preview
// → UI zeigt roten Ghost + Fehlermeldung aus diagnostics
```

### Fall 2: Reducer blockt die Action

```js
// State
if (action.type === 'BEGIN_ADVANCE_PREVIEW') {
  const unit = getUnitById(state, action.unitId);
  
  // Reducer prüft: Hat diese Einheit schon bewegt?
  if (state.movedUnitIds.includes(action.unitId)) {
    // Kein State-Change, aber UI bekommt Meldung
    return {
      ...state,
      lastError: { code: 'already-moved', text: 'Einheit wurde bereits bewegt.' },
    };
  }
}

// → UI zeigt lastError an (kein Crash)
```

### Fall 3: Phase-Transition-Fehler (State-Inkonsistenz)

```js
// use-cases/phase-transition.ts
export async function transitionPhase(
  state: GameState,
  toPhase: PhaseId
): Promise<ResolutionResult> {
  // UseCase ruft Resolver zur Validierung
  return resolvePhaseTransition(state.phase, toPhase, state);
}

// state/phase-reducer.ts
function reducePhaseTransition(state, action) {
  const { ruleEvents, diagnostics } = action.resolutionResult;
  
  if (diagnostics.length > 0) {
    // Loggen auf WARN-Level (erwarteter Fehler, kein Programmfehler)
    logEntry({
      level: 1, // WARN
      module: 'state',
      code: 'invalid-phase-transition',
      message: `Phase-Transition von ${state.phase} nach ${action.toPhase} nicht erlaubt`,
      data: { diagnostics },
    });
    
    // State bleibt unverändert, UI zeigt Diagnose an
    return {
      ...state,
      lastError: {
        code: 'invalid-phase-transition',
        diagnostics,
      },
    };
  }
  
  // Reducer als Event-Sink: wendet RuleEvents an
  let nextState = state;
  for (const event of ruleEvents) {
    nextState = reduceRuleEvent(nextState, event);
  }
  return nextState;
}

// → Phase-Protocol validiert den Übergang
// → Engine liefert DiagnosticsResult (legal: false + Begründung)
// → Reducer blockt den Übergang, UI zeigt Begründung
```

### Fall 4: Programmfehler (Unerwartete Exception)

```js
// state (error-handler)
function dispatchWithErrorHandling(state, action) {
  try {
    const newState = dispatch(state, action);
    
    // State-Konsistenz-Prüfung nach dem Dispatch
    if (newState && newState.phase && !isValidPhase(newState.phase)) {
      throw new StateError('invalid-phase', `Ungültige Phase: ${newState.phase}`);
    }
    
    return newState;
  } catch (err) {
    // Programmfehler → immer ERROR-Level loggen
    logEntry({
      level: 0, // ERROR
      module: 'system',
      code: err.code || 'unexpected-error',
      message: err.message || 'Ein unerwarteter Fehler ist aufgetreten.',
      data: { stateHashBefore: hashState(state) },
      stack: err.stack,
    });
    
    // State zurücksetzen mit Error-Markierung
    return { ...state, error: { hasError: true, code: err.code, message: err.message } };
    // → UI zeigt "Interner Fehler" + ggf. "Letzten State wiederherstellen"-Button
  }
}
```

## Erweiterte Error-Matrix

| Kategorie | Beispiel | Resolver (ResolutionResult) | State (Error-Handling) | UI (Anzeige) |
|-----------|----------|---------------------------|------------------------|-------------|
| **Regelverstoß (erwartet)** | Advance in ZOC | `{ ruleEvents: [], diagnostics: [...] }` | Blockt Aktion, speichert diagnostics | Rote Ghost + Meldung |
| **State-Inkonsistenz** | Ungültiger Phasen-Übergang | `{ ruleEvents: [], diagnostics: [...] }` | Blockt Transition, loggt WARN | Meldung im Top-Bar |
| **Programmfehler** | TypeError, undefined access | Exception | Catch im Dispatch, loggt ERROR, setzt errorState | "Interner Fehler"-Dialog + Reload |

## Immutable State

Der State ist **immutable**. Jede Änderung erzeugt einen neuen State:

```js
// ✅ RICHTIG – spread operator
return { ...state, selectedUnitId: 'u5' };

// ✅ RICHTIG – Array-Map für Teiländerungen
return { ...state, units: state.units.map(u => u.id === id ? updatedUnit : u) };

// ❌ FALSCH – direkte Mutation
state.selectedUnitId = 'u5';  // VERBOTEN
state.units[0].xUd = 12;      // VERBOTEN
```

**Warum Immutable?**
- Replay-System: Jeder State ist ein Snapshot, der wiederhergestellt werden kann
- Debugging: State-History kann inspiziert werden
- Undo: Einfaches Zurücksetzen auf vorherigen State

## Selectors (abgeleitete State-Zugriffe)

```js
// src/state/selectors.js
// Selectors sind pure Funktionen: State rein, berechneter Wert raus

export function getUnitsByOwner(state, ownerId) {
  return state.units.filter(u => u.owner === ownerId);
}

export function getActiveCorpsUnits(state) {
  return state.units.filter(u => u.corpsId === state.activeCorpsId);
}

export function getEnemyUnitsForUnit(state, unitId) {
  const unit = getUnitById(state, unitId);
  return state.units.filter(u => u.owner !== unit.owner);
}

export function getAvailableCp(state) {
  return state.commandContext.cpAvailable - state.commandContext.cpSpent;
}
```

**UI verwendet Selectors, nicht direkten State-Zugriff:**
```js
// UI
const activeUnits = getActiveCorpsUnits(state);  // ✅
// NICHT: state.units.filter(...) direkt im UI-Code  // ❌
```

## Pub/Sub-System (State → UI Notification)

**Das Pub/Sub-System ist die Brücke zwischen State-Änderungen und UI-Updates.**
Es ersetzt das V1-Pattern des kompletten DOM-Neuaufbaus bei jedem Render.

### Interface

```ts
// src/state/subscribe.ts

type Selector<T> = (state: GameState) => T;
type Callback<T> = (selected: T, previous: T) => void;
type Unsubscribe = () => void;

/**
 * Abonniert State-Änderungen für einen bestimmten Selektionsbereich.
 * Der Callback wird NUR aufgerufen, wenn sich der selektierte Wert ändert
 * (flacher Vergleich).
 */
export function subscribe<T>(
  selector: Selector<T>,
  callback: Callback<T>
): Unsubscribe;

/**
 * Dispatch einer Action. Benachrichtigt ALLE Subscriber,
 * deren selektierte Werte sich geändert haben.
 */
export function dispatch(action: Action): void;

/**
 * Gibt den aktuellen State zurück (Snapshot).
 */
export function getState(): GameState;
```

### Verwendung in UI-Komponenten

```ts
// src/ui/battlefield.ts
import { subscribe, getState } from '../state/subscribe.js';
import { getActiveCorpsUnits, getSelectedUnit } from '../state/selectors.js';

// Battlefield abonniert nur das, was es rendern muss
const unsubscribeUnits = subscribe(
  (state) => getActiveCorpsUnits(state),
  (units, previousUnits) => {
    // Nur rendern, wenn sich Einheiten geändert haben
    renderUnitLayer(units);
  }
);

const unsubscribeSelection = subscribe(
  (state) => state.selectedUnitId,
  (unitId, previousUnitId) => {
    updateSelectionHighlight(unitId);
  }
);

// Bei Unmount: unsubscriben
// unsubscribeUnits();
// unsubscribeSelection();
```

### Dispatch-Flow mit Pub/Sub

```
Benutzeraktion → dispatch(action) 
  → 1. Reducer verarbeitet Action → neuer State
  → 2. Action-Log schreibt Eintrag
  → 3. Alle Subscriptions werden evaluiert
      → Nur Callbacks mit geänderten Werten werden ausgeführt
      → UI aktualisiert selektiv (nicht kompletter DOM-Neuaufbau!)
  → 4. Debug-Logging (nur im Dev-Build)
```

### Performance-Garantien

| Garantie | Beschreibung |
|----------|-------------|
| **Flacher Vergleich** | `prevValue !== nextValue` bei Primitiven, `shallowEqual` bei Objekten |
| **Batch-Notification** | Mehrere Subscriptions werden synchron in einem Tick abgearbeitet |
| **Kein Re-Rendering-Loop** | Callbacks feuern keine automatischen Re-Dispatches |
| **Throttle für Mouse-Move** | Preview-Updates (Drag & Drop) werden auf 60fps gedrosselt |
| **Unsubscribe-Leak-Schutz** | In Dev-Mode: Warnung bei >100 aktiven Subscriptions |

### Abgrenzung zu V1

| V1 (Problem) | V2 (Lösung) |
|-------------|-------------|
| `container.innerHTML = '...'` zerstört kompletten DOM | Pub/Sub triggert selektive Canvas-Updates |
| Alle Einheiten werden bei jedem Klick neu gerendert | Nur geänderte Einheiten werden neu gezeichnet |
| `battlefieldUiMemory` speichert Scroll/Open-Zustände manuell | State erhält Canvas-Zustand, nicht DOM |
| Keine Trennung zwischen "was hat sich geändert" und "alles rendern" | Selector-Granularität bestimmt Render-Scope |

## Action-Log (für Replay)

Jede State-Änderung erzeugt einen Log-Eintrag:

```js
function dispatch(state, action) {
  const stateBefore = state;
  const stateAfter = reduceAppState(state, action);
  
  // Log für Replay
  logAction({
    actionType: action.type,
    payload: action.payload,
    stateHashBefore: hashState(stateBefore),
    stateHashAfter: hashState(stateAfter),
  });
  
  return stateAfter;
}
```

## Replay-Datenfluss (erweitert)

Das Replay-System baut auf dem Action-Log auf und erweitert es um einen Snapshot-Stack für Vor-/Zurück-Springen:

```
Replay-Datei (JSON)
  → Replay-Validator (Version, Hash, Korruption)
    → Replay-Controller (dispatched Aktionen sequenziell)
      → Snapshot-Stack (alle N Aktionen State sichern, Ringbuffer max 200)
        → Replay-Player (UI: Zeitstrahl, Controls)
          → Battlefield (passiver Modus: Animation ohne Interaktion)
```

### Snapshot-Stack (neu)

Alle `SNAPSHOT_INTERVAL` (default 10) Aktionen wird ein vollständiger State-Snapshot gespeichert:

```js
{
  snapshotIndex: 5,
  actionIndex: 47,
  actionType: "CONFIRM_ADVANCE",
  timestamp: 1000,         // relative Spieldauer in ms
  state: { /* vollständiger serialisierbarer Game-State */ },
  seed: 1234567,           // RNG-Seed zum Zeitpunkt des Snapshots
  hash: "a1b2c3d4"         // hashState(state) für Integrität
}
```

**Zusätzliche Snapshots** bei:
- Phasenwechsel (z.B. Movement → Shooting)
- Spielerwechsel (P1 → P2)

### Reverse-Step (Algorithmus)

```
reverseStep(currentActionIndex):
  1. Finde letzten Snapshot mit snapshotIndex < currentActionIndex
  2. Lade Snapshot.State → setze gameState zurück
  3. Setze RNG-Seed auf Snapshot.Seed
  4. Spule von snapshot.actionIndex+1 bis currentActionIndex-1 vor
     (dispatche Aktionen ohne UI-Animationen)
  5. Gib State zurück → UI zeigt neuen State
```

### Sprung zu Aktion N

```
jumpToAction(targetActionIndex):
  1. Finde Snapshot mit max(snapshotIndex) < Ziel (binäre Suche, O(log n))
  2. Lade Snapshot.State → setze gameState zurück
  3. Setze RNG-Seed auf Snapshot.Seed
  4. Spule von snapshot.actionIndex+1 bis Ziel
  5. Gib State zurück
```

### Passiver UI-Modus (für Replay)

Im Replay-Modus zeigt das Battlefield Einheitenbewegungen, aber:
- Keine Klick-Interaktion auf Einheiten oder Buttons
- Animationen interpolieren zwischen States: `lerp(stateA, stateB, progress)`
- Action-Typ wird kurz eingeblendet (z.B. "Advance: Einheit 5")
- Würfelergebnisse als Dice-Overlay