import { CustomMetricEntry } from '@/types';

interface WorkforceAdjustmentResult {
  adjustment: number;
  rationale: string;
  model: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function buildPrompt(input: {
  accomplishments: string;
  blockers: string;
  managerVisibilityNote: string;
  customMetrics: CustomMetricEntry[];
}): string {
  const metrics = input.customMetrics.length
    ? input.customMetrics.map((item) => `${item.name}: ${item.value}/10`).join(', ')
    : 'None';

  return [
    'You are scoring one employee daily update for performance adjustment.',
    'Output strict JSON only with keys: adjustment, rationale.',
    'Rules:',
    '- adjustment must be an integer between -15 and 15.',
    '- positive for strong concrete outcomes, unblocking others, leadership behavior.',
    '- negative for significant blockers, low output, quality risk, or repeated unresolved issues.',
    '- rationale must be one concise sentence.',
    `Accomplishments: ${input.accomplishments || 'None provided.'}`,
    `Blockers: ${input.blockers || 'None provided.'}`,
    `Manager note: ${input.managerVisibilityNote || 'None provided.'}`,
    `Custom metrics: ${metrics}`,
  ].join('\n');
}

function parseAiResponse(rawText: string): { adjustment: number; rationale: string } | null {
  const text = rawText.trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const candidate = jsonMatch ? jsonMatch[0] : text;

  try {
    const parsed = JSON.parse(candidate);
    const adjustment = Number(parsed.adjustment);
    const rationale = String(parsed.rationale ?? '').trim();
    if (Number.isNaN(adjustment) || !rationale) return null;
    return {
      adjustment: Math.round(clamp(adjustment, -15, 15)),
      rationale,
    };
  } catch {
    return null;
  }
}

async function tryGemini(prompt: string): Promise<WorkforceAdjustmentResult | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 200,
          },
        }),
      },
    );

    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string') return null;

    const parsed = parseAiResponse(text);
    if (!parsed) return null;
    return {
      adjustment: parsed.adjustment,
      rationale: parsed.rationale,
      model: 'gemini-1.5-flash',
    };
  } catch {
    return null;
  }
}

async function tryHuggingFace(prompt: string): Promise<WorkforceAdjustmentResult | null> {
  const key = process.env.HF_API_KEY;
  if (!key) return null;

  try {
    const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.HF_MODEL || 'Qwen/Qwen2.5-7B-Instruct',
        messages: [
          { role: 'system', content: 'Return strict JSON only. No markdown, no extra text.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 140,
        temperature: 0.1,
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== 'string') return null;

    const parsed = parseAiResponse(text);
    if (!parsed) return null;
    return {
      adjustment: parsed.adjustment,
      rationale: parsed.rationale,
      model: data?.model || 'hf-qwen2.5-7b-instruct',
    };
  } catch {
    return null;
  }
}

export async function getAiAdjustedScore(input: {
  baseScore: number;
  accomplishments: string;
  blockers: string;
  managerVisibilityNote: string;
  customMetrics: CustomMetricEntry[];
}): Promise<WorkforceAdjustmentResult & { finalScore: number }> {
  const prompt = buildPrompt(input);
  const fromGemini = await tryGemini(prompt);
  const fromHf = fromGemini ? null : await tryHuggingFace(prompt);

  const fallbackAdjustment = (() => {
    const posWords = [
      'completed',
      'closed',
      'delivered',
      'improved',
      'optimized',
      'mentored',
      'resolved',
      'unblocked',
      'led',
      'launched',
    ];
    const negWords = [
      'blocked',
      'delay',
      'incident',
      'missed',
      'rework',
      'escalation',
      'stuck',
      'overdue',
      'risk',
      'failed',
    ];

    const text = `${input.accomplishments} ${input.blockers} ${input.managerVisibilityNote}`.toLowerCase();
    let score = 0;

    for (const word of posWords) {
      if (text.includes(word)) score += 1;
    }
    for (const word of negWords) {
      if (text.includes(word)) score -= 1;
    }

    if (input.blockers.trim().length > 160) score -= 2;
    if (input.accomplishments.trim().length > 120) score += 1;

    const customInfluence = input.customMetrics.reduce((sum, metric) => sum + (metric.value - 5) / 3, 0);
    score += customInfluence;

    return Math.round(clamp(score, -8, 8));
  })();

  const ai =
    fromGemini ??
    fromHf ?? {
      adjustment: fallbackAdjustment,
      rationale:
        fallbackAdjustment === 0
          ? 'Fallback text analysis found balanced positive and negative signals.'
          : `Fallback text analysis adjusted score by ${fallbackAdjustment >= 0 ? '+' : ''}${fallbackAdjustment} based on qualitative input and custom metrics.`,
      model: 'fallback-text-analysis',
    };

  return {
    ...ai,
    finalScore: Math.round(clamp(input.baseScore + ai.adjustment, 0, 100)),
  };
}
