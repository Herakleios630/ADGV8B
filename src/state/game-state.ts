// === APP-STATE (G0 State-Foundation) ===
import type { Action, AppState } from '../domain/types';
import { loadAllRosters } from '../engine/army/roster-loader';
import { selectCanStartSetup } from './army-selection-state';
import {
  createInitialSetupState, getPlayerIndex, isSetupAction, reduceSetupState, validateSetupArmies,
} from './setup-reducer';
import { CAPABILITY_MANIFEST } from '../constants/capabilities';

// === SELECTORS (G2-V3-A extrahiert; G2-V5-A2: Named-Periods + SubPeriod) ===
export {
  selectCurrentScreen, selectActivePlayer, selectCapabilityState, selectIsReadOnly,
  selectTransientMessage, selectAvailableRosters, selectArmyValidation, selectCanStartSetup,
  selectPeriods, selectSubPeriods, selectRostersForSubPeriod, selectFilterPeriod, selectFilterSubPeriod,
} from './army-selection-state';

// === CAPABILITY MANIFEST (re-exportiert für Abwärtskompatibilität) ===
export { CAPABILITY_MANIFEST };

// === INITIAL STATE ===
/**
 * Factory für den initialen App-State (G1: START playable, readOnly: false;
 * G2-A: 2 Players + Army-Selection-Felder).
 * @rule product.feature-gates.structure
 * @source DATA_BRIEF_G1.md §4 Implikation #7 | specs/04-product/capability-states.md §2
 */
export function createInitialState(): AppState {
  return {
    lifecycle: { phase: 'start', subPhase: 0, activePlayerId: null, turnNumber: 0 },
    manifest: CAPABILITY_MANIFEST,
    ui: {
      currentScreen: 'start', readOnly: false, transientMessage: null,
      filterPeriodP1: null, filterPeriodP2: null, filterSubPeriodP1: null, filterSubPeriodP2: null,
      selectedRosterP1: null, selectedRosterP2: null, confirmedP1: false, confirmedP2: false,
      armyValidation: { status: 'invalid', diagnostics: [] },
    },
    players: [
      { id: 'P1', name: 'Spieler 1', armyId: null },
      { id: 'P2', name: 'Spieler 2', armyId: null },
    ],
    availableRosters: [],
    game: null,
  };
}

// === REDUCER ===
/**
 * Immutable Reducer: Intent → Reducer → State → UI. Jeder mutierende Case gibt ein
 * NEUES AppState-Objekt via Spread zurück; Identity gibt unveränderten State zurück.
 * @rule operational.data-flow.core-sequence — Intent→Resolver→Reducer→State→UI
 * @rule operational.data-flow.immutable-state — State Immutability
 * @rule operational.phase-contracts.contract-definition — Capability-Gating, kein Phasen-Bypass
 * @source specs/02-architektur/data-flow.md §1-2
 */
export function reduceAppState(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'VIEW_CAPABILITY_STATUS':
      return { ...state, ui: { ...state.ui, currentScreen: 'foundation-capability-status', readOnly: true, transientMessage: null } };
    case 'ACTIVATE_CAPABILITY':
      return state;
    case 'NAVIGATE_TO':
      if (action.screen === 'start') return { ...state, ui: { ...state.ui, currentScreen: 'start', readOnly: false } };
      if (action.screen === 'foundation-capability-status') return { ...state, ui: { ...state.ui, currentScreen: 'foundation-capability-status', readOnly: true } };
      if (action.screen === 'army-selection') {
        const freshUi: AppState['ui'] = {
          ...state.ui, currentScreen: 'army-selection', readOnly: false,
          selectedRosterP1: null, selectedRosterP2: null, confirmedP1: false, confirmedP2: false,
        };
        return { ...state, ui: { ...freshUi, armyValidation: validateSetupArmies({ ...state, ui: freshUi }) } };
      }
      return state;
    case 'LOAD_ROSTERS': {
      if (state.availableRosters.length > 0) return state;
      return { ...state, availableRosters: loadAllRosters() };
    }
    case 'DISMISS_TRANSIENT':
      return { ...state, ui: { ...state.ui, transientMessage: null } };
    case 'SELECT_PERIOD': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      const filterField = pi === 0 ? 'filterPeriodP1' : 'filterPeriodP2';
      const subField = pi === 0 ? 'filterSubPeriodP1' : 'filterSubPeriodP2';
      const rosterField = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
      const hadPriorSelection = state.ui[rosterField] !== null;
      const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
      const newUi: AppState['ui'] = {
        ...state.ui, [filterField]: action.period, [subField]: null, [rosterField]: null, [cField]: false,
        transientMessage: hadPriorSelection ? 'Auswahl zurückgesetzt — Periode geändert.' : state.ui.transientMessage,
      };
      return { ...state, players, ui: { ...newUi, armyValidation: validateSetupArmies({ ...state, players, ui: newUi }) } };
    }
    case 'SELECT_SUBPERIOD': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      const subField = pi === 0 ? 'filterSubPeriodP1' : 'filterSubPeriodP2';
      const rosterField = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
      const hadPriorSelection = state.ui[rosterField] !== null;
      const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
      const newUi: AppState['ui'] = { ...state.ui, [subField]: action.subPeriod, [rosterField]: null, [cField]: false,
        transientMessage: hadPriorSelection ? 'Auswahl zurückgesetzt — Sub-Periode geändert.' : state.ui.transientMessage };
      return { ...state, players, ui: { ...newUi, armyValidation: validateSetupArmies({ ...state, players, ui: newUi }) } };
    }
    case 'SELECT_ARMY': {
      const playerIndex = getPlayerIndex(action.playerId);
      if (playerIndex === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      if (!state.availableRosters.some(r => r.rosterId === action.rosterId)) return state;
      const newPlayers = state.players.map((p, i) => (i === playerIndex ? { ...p, armyId: action.rosterId } : p));
      return { ...state, players: newPlayers, ui: { ...state.ui,
        [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId,
        armyValidation: validateSetupArmies({ ...state, players: newPlayers, ui: { ...state.ui,
          [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId } }),
      } };
    }
    case 'CONFIRM_ARMY': {
      const playerIndex = getPlayerIndex(action.playerId);
      if (playerIndex === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      const playerKey = playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      if (state.ui[playerKey] === null) return state;
      return { ...state, ui: { ...state.ui, [playerIndex === 0 ? 'confirmedP1' : 'confirmedP2']: true } };
    }
    case 'START_SETUP': {
      if (!selectCanStartSetup(state)) return state;
      const p1Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP1);
      const p2Roster = state.availableRosters.find(r => r.rosterId === state.ui.selectedRosterP2);
      if (!p1Roster || !p2Roster) return state;
      const game = createInitialSetupState(p1Roster, p2Roster);
      return {
        ...state, game,
        ui: { ...state.ui, currentScreen: 'setup', readOnly: false },
        lifecycle: { ...state.lifecycle, phase: 'setup' },
      };
    }
    case 'EDIT_ARMY': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      const field = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      if (state.ui[field] === null) return state;
      const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
      const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
      const ui = { ...state.ui, [field]: null, [cField]: false };
      return { ...state, players, ui: { ...ui, armyValidation: validateSetupArmies({ ...state, players, ui }) } };
    }
    default: {
      // Setup-Action-Delegation (G3a-E): Wenn game existiert, delegiere an reduceSetupState
      if (state.game !== null && isSetupAction(action)) {
        const nextGame = reduceSetupState(state.game, action);
        if (nextGame !== state.game) return { ...state, game: nextGame };
      }
      return state;
    }
  }
}
