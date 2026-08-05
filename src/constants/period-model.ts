// @source INTERACTION_BRIEF_G2.md §v4-DELTA, §PERIOD- UND SUB-PERIOD-MODELL

export const PERIODS = [
  'Ancient Period', 'Classical', 'Roman', 'Dark Ages', 'Feudal', 'Late Middle', 'America',
] as const;
export type PeriodName = (typeof PERIODS)[number];

export const SUB_PERIODS: Record<PeriodName, readonly string[]> = {
  'Ancient Period': ['Sumer & Babylon', 'Ancient Egypt', 'Middle East', 'Early Europe', 'Early Asia'],
  'Classical': [],
  'Roman': [],
  'Dark Ages': [],
  'Feudal': [],
  'Late Middle': [],
  'America': [],
};

export const ROSTER_PERIOD_MAP: Record<string, { period: PeriodName; subPeriod: string }> = {
  'roster.09-assyrian-empire-sargonid.200':            { period: 'Ancient Period', subPeriod: 'Sumer & Babylon' },
  'roster.17-ancient-bedouin.200':                     { period: 'Ancient Period', subPeriod: 'Middle East' },
  'roster.32-phoenicians-of-cyprus-early.200':         { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.32-phoenicians-of-cyprus-late.200':          { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.32-phoenicians-of-cyprus-middle.200':        { period: 'Ancient Period', subPeriod: 'Early Europe' },
  'roster.34-indus-valley.200':                        { period: 'Ancient Period', subPeriod: 'Early Asia' },
};
