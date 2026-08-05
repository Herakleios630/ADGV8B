// === CAPABILITY MANIFEST (ADR-005, extrahiert G3a-E) ===
import type { CapabilityManifest } from '../domain/types';

/**
 * Read-only Capability-Manifest. `start` ist seit G1 playable,
 * `army-selection` seit G2-A; alle anderen Features sind `placeholder`
 * bis zu ihrem Gate.
 * @rule product.feature-gates.structure
 * @source architecture/adrs/ADR-005-progressive-ui-shell-and-feature-gates.md §Required Capability Manifest
 * @source specs/04-product/capability-states.md §2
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
