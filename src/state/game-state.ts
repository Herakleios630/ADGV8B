// === APP-STATE (G0 State-Foundation) ===
import type { Action, AppState, ArmyValidationStatus, CapabilityManifest } from '../domain/types';
import { loadAllRosters } from '../engine/army/roster-loader';
import { CORPS_PER_ARMY, POINTS_PER_ARMY } from '../constants/standard-200';
import { selectCanStartSetup } from './army-selection-state';

// === SELECTORS (G2-V3-A extrahiert; G2-V5-A2: Named-Periods + SubPeriod) ===
export {
  selectCurrentScreen, selectActivePlayer, selectCapabilityState, selectIsReadOnly,
  selectTransientMessage, selectAvailableRosters, selectArmyValidation, selectCanStartSetup,
  selectPeriods, selectSubPeriods, selectRostersForSubPeriod, selectFilterPeriod, selectFilterSubPeriod,
} from './army-selection-state';

// === CAPABILITY MANIFEST (ADR-005) ===
/**
 * Read-only Capability-Manifest. `start` ist seit G1 playable,
 * `army-selection` seit G2-A; alle anderen Features sind `placeholder`
 * bis zu ihrem Gate.
 * Kein `placeholder` gibt einen Phasen-Übergang frei (kein Phasen-Bypass).
 * @rule product.feature-gates.structure — Sequenzielle Gate-Struktur
 * @source architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Required Capability Manifest | specs/04-product/capability-states.md §2
 */
export const CAPABILITY_MANIFEST: CapabilityManifest = {
  rulesetReleaseId: 'adg-v4-standard-200-r1',
  capabilities: {
    'start': 'playable',
    'army-selection': 'playable',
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
 * Factory für den initialen App-State (G1: START-SCREEN ist playable, readOnly: false;
 * G2-A: 2 Players + Army-Selection-Felder).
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
      filterPeriodP1: null,
      filterPeriodP2: null,
      filterSubPeriodP1: null,
      filterSubPeriodP2: null,
      selectedRosterP1: null,
      selectedRosterP2: null,
      confirmedP1: false,
      confirmedP2: false,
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
      // 'start'/'foundation-capability-status'/'army-selection' playable; 'setup'/'battle'/'victory' → Identity (G2-Handoff)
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
      if (action.screen === 'army-selection') {
        // Frischer Start: Auswahl-Reset, dann Validierung über validateArmies()
        // (statt statischem Platzhalter) — liefert sofort die Diagnostik beider Spieler.
        const freshUi: AppState['ui'] = {
          ...state.ui,
          currentScreen: 'army-selection',
          readOnly: false,
          selectedRosterP1: null,
          selectedRosterP2: null,
          confirmedP1: false,
          confirmedP2: false,
        };
        return {
          ...state,
          ui: { ...freshUi, armyValidation: validateArmies({ ...state, ui: freshUi }) },
        };
      }
      return state;
    case 'LOAD_ROSTERS': {
      // Idempotent: wenn bereits geladen, nichts tun
      if (state.availableRosters.length > 0) return state;
      return {
        ...state,
        availableRosters: loadAllRosters(),
      };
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
        ...state.ui,
        [filterField]: action.period, // string (Period-Name) — kein parseInt mehr (G2-V5-A2)
        [subField]: null,             // SubPeriod-Reset bei Period-Wechsel (G2-V5-A2)
        [rosterField]: null,
        [cField]: false,
        transientMessage: hadPriorSelection ? 'Auswahl zurückgesetzt — Periode geändert.' : state.ui.transientMessage,
      };
      return {
        ...state, players,
        ui: { ...newUi, armyValidation: validateArmies({ ...state, players, ui: newUi }) },
      };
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
      return { ...state, players, ui: { ...newUi, armyValidation: validateArmies({ ...state, players, ui: newUi }) } };
    }
    case 'SELECT_ARMY': {
      const playerIndex = getPlayerIndex(action.playerId);
      if (playerIndex === -1) return state; // ungültiger playerId
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      // rosterId muss in availableRosters existieren
      if (!state.availableRosters.some(r => r.rosterId === action.rosterId)) return state;
      // Spiegelmatch erlaubt: P1 und P2 dürfen dieselbe rosterId wählen (Hotseat)
      const newPlayers = state.players.map((p, i) =>
        i === playerIndex ? { ...p, armyId: action.rosterId } : p
      );
      return {
        ...state,
        players: newPlayers,
        ui: {
          ...state.ui,
          [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId,
          armyValidation: validateArmies({ ...state, players: newPlayers, ui: { ...state.ui,
            [playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2']: action.rosterId } }),
        },
      };
    }
    case 'CONFIRM_ARMY': {
      const playerIndex = getPlayerIndex(action.playerId);
      if (playerIndex === -1) return state;
      if (action.playerId === 'P2' && !state.ui.confirmedP1) return state;
      // Spieler muss eine Auswahl getroffen haben
      const playerKey = playerIndex === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      if (state.ui[playerKey] === null) return state;
      return {
        ...state,
        ui: {
          ...state.ui,
          [playerIndex === 0 ? 'confirmedP1' : 'confirmedP2']: true,
        },
      };
    }
    case 'START_SETUP': {
      // Nur wenn beide Spieler bestätigt UND Auswahlen valide → Setup; sonst Identity
      if (!selectCanStartSetup(state)) return state;
      return {
        ...state,
        ui: {
          ...state.ui,
          currentScreen: 'setup',
          readOnly: false,
          armyValidation: state.ui.armyValidation,
        },
        lifecycle: {
          ...state.lifecycle,
          phase: 'setup',
        },
      };
    }
    case 'EDIT_ARMY': {
      const pi = getPlayerIndex(action.playerId);
      if (pi === -1) return state;
      const field = pi === 0 ? 'selectedRosterP1' : 'selectedRosterP2';
      if (state.ui[field] === null) return state; // nichts zu editieren → Identity
      const cField = pi === 0 ? 'confirmedP1' : 'confirmedP2';
      const players = state.players.map((p, i) => (i === pi ? { ...p, armyId: null } : p));
      const ui = { ...state.ui, [field]: null, [cField]: false };
      return { ...state, players, ui: { ...ui, armyValidation: validateArmies({ ...state, players, ui }) } };
    }
    default:
      // Unbekannte Action → Identity
      return state;
  }
}

// === INTERNE HILFSFUNKTIONEN ===
/**
 * Liefert den Player-Index für `playerId`: 0 für 'P1', 1 für 'P2', -1 für ungültig.
 * Defensive Eingabe-Validierung für SELECT_ARMY/CONFIRM_ARMY.
 * @rule operational.data-flow.core-sequence — Intent→Reducer
 */
function getPlayerIndex(playerId: string): number {
  if (playerId === 'P1') return 0;
  if (playerId === 'P2') return 1;
  return -1;
}

/**
 * Validiert beide Armee-Auswahlen: gewählt, 200 Pkt, 3 Corps, genau 1 CiC.
 * Spiegelmatch (gleiche rosterId) erlaubt (Hotseat). Pure function.
 * @rule operational.data-flow.immutable-state — pure function
 * @source specs/01-regelwerk/army-composition.md §structure, §budget, §commander-in-chief | specs/01-regelwerk/standard-200.md §project-default
 */
function validateArmies(state: AppState): ArmyValidationStatus {
  const p1RosterId = state.ui.selectedRosterP1;
  const p2RosterId = state.ui.selectedRosterP2;
  const p1Roster = state.availableRosters.find(r => r.rosterId === p1RosterId);
  const p2Roster = state.availableRosters.find(r => r.rosterId === p2RosterId);
  const diagnostics: string[] = [];
  if (!p1RosterId || !p1Roster) {
    diagnostics.push('P1 hat keine gültige Armee gewählt');
  } else {
    if (p1Roster.points !== POINTS_PER_ARMY) diagnostics.push('P1-Armee hat nicht 200 Punkte');
    if (p1Roster.corps.length !== CORPS_PER_ARMY) diagnostics.push('P1-Armee hat nicht 3 Corps');
    const p1CicCount = p1Roster.corps.filter(c => c.commander.isCic).length;
    if (p1CicCount !== 1) diagnostics.push(`P1-Armee hat ${p1CicCount} CiC (erwartet: 1)`);
  }
  if (!p2RosterId || !p2Roster) {
    diagnostics.push('P2 hat keine gültige Armee gewählt');
  } else {
    if (p2Roster.points !== POINTS_PER_ARMY) diagnostics.push('P2-Armee hat nicht 200 Punkte');
    if (p2Roster.corps.length !== CORPS_PER_ARMY) diagnostics.push('P2-Armee hat nicht 3 Corps');
    const p2CicCount = p2Roster.corps.filter(c => c.commander.isCic).length;
    if (p2CicCount !== 1) diagnostics.push(`P2-Armee hat ${p2CicCount} CiC (erwartet: 1)`);
  }
  // Doppelte Armee-Wahl ist erlaubt (beide Spieler dürfen gleiche Armee wählen —
  // das ist eine Design-Entscheidung für Hotseat)
  return {
    status: diagnostics.length === 0 ? 'valid' : 'invalid',
    diagnostics,
  };
}
