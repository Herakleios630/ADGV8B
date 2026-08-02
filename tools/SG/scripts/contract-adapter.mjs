/**
 * Contract-to-Generator Adapter — übersetzt Domain-Contracts in
 * ScenarioGenerationSpecs, die der Scenario-Generator versteht.
 *
 * Nutzung:
 *   import { expandDomainContract } from './contract-adapter.mjs';
 *   const specs = expandDomainContract('operations/contract-replay-save.json');
 *   specs.forEach(spec => generateScenario(spec.fact, spec.contract, spec.template, config));
 *
 * @module contract-adapter
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Erweitert einen Domain-Contract in eine Liste von ScenarioGenerationSpecs.
 *
 * @param {string} contractPath — Pfad zur Domain-Contract-JSON
 * @param {string} [releaseId] — Optional override für releaseId
 * @returns {Array<ScenarioGenerationSpec>}
 */
export function expandDomainContract(contractPath, releaseId) {
  const contract = JSON.parse(readFileSync(contractPath, 'utf8'));

  // Validierung
  if (!contract.contractId) throw new Error('Contract missing contractId');
  if (!contract.contractKind) throw new Error('Contract missing contractKind');
  if (!contract.scenarioFamilies || contract.scenarioFamilies.length === 0) {
    throw new Error('Contract has no scenarioFamilies');
  }

  const specs = [];
  const rid = releaseId || contract.releaseId || 'standard-200-core-r1';

  for (const family of contract.scenarioFamilies) {
    for (const variant of family.variants) {
      const spec = {
        // SG erwartet diese Felder (aus altem Interface)
        factIds: contract.relevantFactIds || [],
        contractId: contract.contractId,
        releaseId: rid,
        contractKind: contract.contractKind,
        domain: contract.domain,

        // Scenario-spezifisch
        variant: mapVariant(variant),
        scenarioId: `${contract.contractKind}.${family.familyId}.${variant}`,
        description: family.description,

        // Diagnostics (nur für error/boundary-Varianten)
        diagnosticCodes: variant === 'error' || variant === 'boundary'
          ? family.expectedDiagnostics || []
          : [],

        // Erwartete Events (leer für non-rule Kinds)
        expectedEvents: contractKindHasEvents(contract.contractKind)
          ? [{ type: 'placeholder', note: 'Filled by template' }]
          : [],

        // Zustands-Felder aus Contract
        requiredFields: contract.requiredFields || [],
        templateKind: contract.contractKind,
        _fixtureRef: null
      };

      // If family has testFixtures, attach first matching fixture
      if (family.testFixtures && family.testFixtures.length > 0) {
        const fixture = family.testFixtures.find(f => f.variant === variant) || family.testFixtures[0];
        if (fixture && fixture.inputRef) {
          spec._fixtureRef = fixture.inputRef;
        }
      }

      specs.push(spec);
    }
  }

  return specs;
}

/**
 * Mapped Contract-Varianten auf SG-Varianten.
 * Contract: legal | error | replay | boundary
 * SG:       legal | error | replay | negative
 */
function mapVariant(v) {
  if (v === 'boundary') return 'negative';
  return v;
}

/**
 * Welche contractKinds erwarten ruleEvents?
 */
function contractKindHasEvents(kind) {
  return kind === 'rule-resolution' || kind === 'geometry-observation';
}

/**
 * @typedef {object} ScenarioGenerationSpec
 * @property {string[]} factIds
 * @property {string} contractId
 * @property {string} releaseId
 * @property {string} contractKind
 * @property {string} domain
 * @property {string} variant — legal|error|replay|negative
 * @property {string} scenarioId
 * @property {string} description
 * @property {string[]} diagnosticCodes
 * @property {Array} expectedEvents
 * @property {string[]} requiredFields
 * @property {string} templateKind
 */
