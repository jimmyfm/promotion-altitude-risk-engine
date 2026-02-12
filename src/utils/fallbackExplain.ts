/*
 * Deterministic fallback explanation generator.
 *
 * When all external AI providers fail or no API key is provided, the
 * application uses this module to generate a concise, professional
 * explanation for the promotion risk.  It synthesises the computed
 * metrics and free‑form context into a narrative intended for
 * executive audiences.
 */

import { SimulationInput } from '@/types';

interface ComputedMetrics {
  cognitiveLoad: number;
  responsibilityIncrease: number;
  benchmarkGap: number;
  riskScore: number;
  classification: 'Safe' | 'Risky' | 'Unsustainable';
}

/**
 * Generate a structured explanation string given the input, metrics
 * and classification.  The explanation touches on why the
 * classification was assigned, highlights early failure modes, and
 * suggests a mitigation strategy.  It also reflects free‑form
 * context where provided.
 */
export function fallbackExplain(
  input: SimulationInput,
  metrics: ComputedMetrics,
): string {
  const lines: string[] = [];
  // Introduction
  lines.push(
    `Classification: ${metrics.classification}. This outcome reflects a cognitive load of ${metrics.cognitiveLoad}/100, a responsibility increase of ${metrics.responsibilityIncrease}% and a benchmark gap of ${metrics.benchmarkGap}/100. The resulting risk score is ${metrics.riskScore}/100.`,
  );
  // Contextual insight
  if (input.context && input.context.trim().length > 0) {
    lines.push(
      `Additional context provided suggests: ${input.context.trim().replace(/\s+/g, ' ')}. This information has been factored qualitatively into the assessment.`,
    );
  }
  // Failure mode prediction
  let failure: string;
  switch (metrics.classification) {
    case 'Safe':
      failure =
        'primary risk is underestimation of ramp‑up time; if unaddressed, minor delays or communication gaps may occur.';
      break;
    case 'Risky':
      failure =
        'execution bandwidth is likely to be the first constraint — decision throughput slows, context switching increases, and calendar density impairs deep work.';
      break;
    case 'Unsustainable':
      failure =
        'leadership capacity is overwhelmed; critical decisions may be deferred or mishandled, resulting in cascading issues across the team.';
      break;
  }
  lines.push(`At this altitude the ${failure}`);
  // Mitigation strategy
  let mitigation: string;
  switch (metrics.classification) {
    case 'Safe':
      mitigation =
        'gradually increase responsibilities and ensure clear communication of expectations; maintain a support channel for questions.';
      break;
    case 'Risky':
      mitigation =
        'reduce meeting load by 20%–30%, establish structured mentorship and delegate nonessential tasks for the first 90 days.';
      break;
    case 'Unsustainable':
      mitigation =
        'delay promotion or provide significant additional support: assign co‑lead, reduce scope, and implement a phased transition over 6–12 months.';
      break;
  }
  lines.push(`Mitigation: ${mitigation}`);
  // Confidence and assumptions
  lines.push(
    'Confidence in this assessment is moderate. Assumptions include typical organisational structures and that support levels remain constant unless otherwise specified.',
  );
  return lines.join('\n\n');
}