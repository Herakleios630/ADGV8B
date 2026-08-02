// === APP-STATE (G0 State-Foundation) ===
import type { Action, AppState, CapabilityManifest, CapabilityState, ScreenId } from '../domain/types';

// === CAPABILITY MANIFEST (ADR-005) ===
/**
 * Read-only Capability-Manifest. `start` ist seit G1 playable,
 * alle anderen Features sind `placeholder` bis zu ihrem Gate.
 * Kein `placeholder` gibt einen Phasen-Übergang frei (kein Phasen-Bypass).
 * @rule product.feature-gates.structure — Sequenzielle Gate-Struktur
 * @source architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Required Capability Manifest | specs/04-product/capability-states.md §2
 */
export const CAPABILITY_MANIFEST: CapabilityManifest = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'playable',
    'army-selection': 'placeholder',
    'setup.initiative': 'placeholder',
    'setup.terrain': 'placeholder',
    'setup.deployment': 'placeholder',
    'setup.privacy': 'placeholder',
    'battle.corps-activation': 'placeholder',
    'battle.movement': 'placeholder',
    'battle.charge': 'placeholder',
    'battle.shooting': 'placeholder',
    'battle.melee': 'placeholder',
    'battle.rout-pursuit': 'placeholder',
    'battle.victory': 'placeholder',
  },
};

// === INITIAL STATE ===
/**
 * Factory für den initialen App-State (G1: START-SCREEN ist playable, readOnly: false).
 * @rule product.feature-gates.structure — Sequenzielle Gate-Struktur
 * @source DATA_BRIEF_G1.md §4 Implikation #7 | specs/04-product/capability-states.md §2
 */
export function createInitialState(): AppState {
  return {
    lifecycle: {
      phase: 'start',
      subPhase: 0,
      activePlayerId: null,
      turnNumber: 0,
    },
    manifest: CAPABILITY_MANIFEST,
    ui: {
      currentScreen: 'start',
      readOnly: false,
      transientMessage: null,
    },
    players: [],
    game: null,
  };
}

// === REDUCER ===
/**
 * Immutable Reducer: Intent → Reducer → State → UI.
 * Jeder mutierende Case gibt ein NEUES AppState-Objekt via Spread zurück;
 * Identity-Cases (keine Änderung) geben den unveränderten State zurück.
 * @rule operational.data-flow.core-sequence — Intent→Resolver→Reducer→State→UI
 * @rule operational.data-flow.immutable-state — State Immutability
 * @rule operational.phase-contracts.contract-definition — Capability-Gating, kein Phasen-Bypass
 * @source specs/02-architektur/data-flow.md §1-2
 */
export function reduceAppState(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'VIEW_CAPABILITY_STATUS':
      return {
        ...state,
        ui: {
          ...state.ui,
          currentScreen: 'foundation-capability-status',
          readOnly: true,
          transientMessage: null,
        },
      };
    case 'ACTIVATE_CAPABILITY':
      // Alle Capabilities sind placeholder; selbst bei `available` existiert noch keine Logik.
      return state;
    case 'NAVIGATE_TO':
      // 'start' ist playable (G1); 'foundation-capability-status' bleibt Legacy erlaubt (G0-Kompatibilitaet).
      // 'army-selection', 'setup', 'battle', 'victory' → Identity (G2-Handoff: placeholder).
      if (action.screen === 'start') {
        return {
          ...state,
          ui: { ...state.ui, currentScreen: 'start', readOnly: false },
        };
      }
      if (action.screen === 'foundation-capability-status') {
        return {
          ...state,
          ui: { ...state.ui, currentScreen: 'foundation-capability-status', readOnly: true },
        };
      }
      return state;
    case 'DISMISS_TRANSIENT':
      return { ...state, ui: { ...state.ui, transientMessage: null } };
    default:
      // Unbekannte Action → Identity
      return state;
  }
}

// === SELECTORS ===
/** Aktueller Screen der UI. @rule operational.data-flow.core-sequence — UI liest State */
export function selectCurrentScreen(state: AppState): ScreenId {
  return state.ui.currentScreen;
}

/** Capability-Status einer Feature-Gate-ID; unbekannte IDs fallen auf `placeholder` zurück. */
export function selectCapabilityState(state: AppState, capabilityId: string): CapabilityState {
  return state.manifest.capabilities[capabilityId] ?? 'placeholder';
}

/** Read-only-Flag: true solange keine Capability playable ist. */
export function selectIsReadOnly(state: AppState): boolean {
  return state.ui.readOnly;
}

/** Transiente Nachricht (z.B. "Coming Soon") oder null. */
export function selectTransientMessage(state: AppState): string | null {
  return state.ui.transientMessage;
}
