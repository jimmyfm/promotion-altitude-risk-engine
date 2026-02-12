/*
 * Deterministic risk engine for the Promotion Altitude Risk Engine —
 * AI + Benchmark Edition.
 *
 * This module exports a single function that accepts user input and
 * an optional role benchmark and returns a set of computed metrics
 * along with a classification.  The calculations follow the
 * specification provided by the project brief and remain
 * transparent and explainable.
 */

import { SimulationInput, RoleBenchmark } from '@/types';

type BenchmarkLike = Pick<
  RoleBenchmark,
  'typicalMeetingsMin' | 'typicalMeetingsMax' | 'typicalTeamMin' | 'typicalTeamMax'
> & {
  decisionFrequency: string;
  name: string;
};

// Map decision frequencies to numeric weights used in the cognitive
// load calculation.
const decisionWeights: Record<SimulationInput['decisionFrequency'], number> = {
  Low: 5,
  Medium: 15,
  High: 25,
};

// Map support levels to mitigation factors.  Higher support
// reduces cognitive load proportionally.
const supportMitigation: Record<SimulationInput['supportLevel'], number> = {
  'Strong Mentorship': 0.7,
  'Moderate Support': 0.85,
  'Minimal Support': 1,
};

// Map role names to numeric levels used to compute responsibility
// increases.  These values should correspond to the level column in
// RoleBenchmark.
const roleLevels: Record<SimulationInput['currentRole'], number> = {
  'Individual Contributor': 1,
  'Senior IC': 2,
  'Team Lead': 3,
  Manager: 4,
  Director: 5,
  VP: 6,
};

/**
 * Compute cognitive load based on hours, meetings, team size,
 * decision frequency and support level.  Hours above 40 add to
 * the load; hours below 40 reduce it only slightly.  Meeting and
 * team size scale linearly.  Decision weight is additive.
 */
function computeCognitiveLoad(input: SimulationInput): number {
  const { workHours, meetingsPerWeek, teamSize, decisionFrequency, supportLevel } = input;
  const hourComponent = workHours > 40 ? (workHours - 40) * 0.5 : 0;
  const meetingComponent = meetingsPerWeek * 1.0;
  const teamComponent = teamSize * 0.5;
  const decisionComponent = decisionWeights[decisionFrequency] ?? 10;
  const rawLoad = hourComponent + meetingComponent + teamComponent + decisionComponent;
  const mitigated = rawLoad * (supportMitigation[supportLevel] ?? 1);
  return Math.min(Math.max(Math.round(mitigated), 0), 100);
}

/**
 * Compute the percentage increase in responsibility from current to
 * target role.  Each level jump counts as 25%.  The increase is
 * capped at 100%.
 */
function computeResponsibilityIncrease(currentRole: SimulationInput['currentRole'], targetRole: SimulationInput['targetRole']): number {
  const current = roleLevels[currentRole] ?? 1;
  const target = roleLevels[targetRole] ?? current;
  const diff = Math.max(target - current, 0);
  const increase = diff * 25;
  return Math.min(increase, 100);
}

/**
 * Compute a benchmark gap score that measures how far the user's
 * workload deviates from typical expectations for the target role.
 * If no benchmark is provided, the gap is zero.  The gap is
 * calculated by summing the differences in meetings and team size
 * relative to the typical ranges.  Decision frequency is mapped
 * into a numeric penalty if higher than typical.
 */
function computeBenchmarkGap(input: SimulationInput, benchmark: BenchmarkLike | null): number {
  if (!benchmark) return 0;
  let gap = 0;
  // Meetings: penalise if outside typical range
  if (input.meetingsPerWeek < benchmark.typicalMeetingsMin) {
    gap += (benchmark.typicalMeetingsMin - input.meetingsPerWeek) * 1;
  } else if (input.meetingsPerWeek > benchmark.typicalMeetingsMax) {
    gap += (input.meetingsPerWeek - benchmark.typicalMeetingsMax) * 1;
  }
  // Team size: penalise if outside range
  if (input.teamSize < benchmark.typicalTeamMin) {
    gap += (benchmark.typicalTeamMin - input.teamSize) * 0.5;
  } else if (input.teamSize > benchmark.typicalTeamMax) {
    gap += (input.teamSize - benchmark.typicalTeamMax) * 0.5;
  }
  // Decision frequency: penalty if more aggressive than typical
  const frequencyOrder: Record<string, number> = { Low: 1, Medium: 2, High: 3 };
  const inputLevel = frequencyOrder[input.decisionFrequency];
  const benchLevel = frequencyOrder[benchmark.decisionFrequency] ?? 2;
  if (inputLevel > benchLevel) {
    gap += (inputLevel - benchLevel) * 5;
  }
  return Math.min(Math.round(gap), 100);
}

/**
 * Calculate the final risk metrics given user input and an optional
 * benchmark.  Returns the cognitive load, responsibility increase,
 * benchmark gap, risk score and classification.
 */
export function calculateRisk(input: SimulationInput, benchmark: BenchmarkLike | null): {
  cognitiveLoad: number;
  responsibilityIncrease: number;
  benchmarkGap: number;
  riskScore: number;
  classification: 'Safe' | 'Risky' | 'Unsustainable';
} {
  const cognitiveLoad = computeCognitiveLoad(input);
  const responsibilityIncrease = computeResponsibilityIncrease(
    input.currentRole,
    input.targetRole,
  );
  const benchmarkGap = computeBenchmarkGap(input, benchmark);
  // Final risk: 60% cognitive, 20% responsibility, 20% benchmark gap
  const riskIndex = 0.6 * cognitiveLoad + 0.2 * responsibilityIncrease + 0.2 * benchmarkGap;
  const riskScore = Math.min(Math.round(riskIndex), 100);
  let classification: 'Safe' | 'Risky' | 'Unsustainable';
  if (riskScore <= 40) classification = 'Safe';
  else if (riskScore <= 70) classification = 'Risky';
  else classification = 'Unsustainable';
  return {
    cognitiveLoad,
    responsibilityIncrease,
    benchmarkGap,
    riskScore,
    classification,
  };
}
