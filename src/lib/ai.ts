/*
 * AI integration helper for the Promotion Altitude Risk Engine — AI +
 * Benchmark Edition.
 *
 * Provider order: Gemini, OpenAI, Cohere, Hugging Face, deterministic fallback.
 */

import { fallbackExplain } from '@/utils/fallbackExplain';
import { SimulationInput } from '@/types';

interface Metrics {
  cognitiveLoad: number;
  responsibilityIncrease: number;
  benchmarkGap: number;
  riskScore: number;
  classification: 'Safe' | 'Risky' | 'Unsustainable';
}

interface ProviderText {
  text: string;
  model: string;
}

function buildPrompt(input: SimulationInput, metrics: Metrics): string {
  return `You are an expert HR risk analyst specializing in promotion sustainability.\n\n` +
    `Employee promotion simulation:\n` +
    `Current role: ${input.currentRole}\n` +
    `Target role: ${input.targetRole}\n` +
    `Cognitive load score: ${metrics.cognitiveLoad}/100\n` +
    `Responsibility increase: ${metrics.responsibilityIncrease}%\n` +
    `Benchmark gap: ${metrics.benchmarkGap}/100\n` +
    `Meetings per week: ${input.meetingsPerWeek}\n` +
    `Team size: ${input.teamSize}\n` +
    `Decision frequency: ${input.decisionFrequency}\n` +
    `Support level: ${input.supportLevel}\n` +
    (input.context && input.context.trim().length > 0
      ? `Context: ${input.context.trim().replace(/\s+/g, ' ')}\n`
      : '') +
    `\nBased on this data:\n\n` +
    `1. Explain why this promotion is classified as ${metrics.classification}.\n` +
    `2. Describe what typically fails first at this altitude.\n` +
    `3. Provide one mitigation strategy.\n` +
    `\nBe concise, professional, and executive-ready.`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function parseJsonObject(text: string): Record<string, unknown> | null {
  const match = text.match(/\{[\s\S]*\}/);
  const candidate = match ? match[0] : text;
  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function normalizeRiskAdjustmentSign(context: string, adjustment: number): number {
  const lower = context.toLowerCase();
  const negativeSignals = [
    'terrible',
    'poor teamwork',
    'failed',
    'missed deadline',
    'did not deliver',
    'late delivery',
    'conflict',
    'escalation',
    'underperform',
    'quality issue',
    'blocked',
  ];
  const positiveSignals = [
    'delivered early',
    'excellent collaboration',
    'strong ownership',
    'mentored',
    'customer praise',
    'high impact',
    'unblocked',
    'resolved',
  ];

  let negativeScore = 0;
  let positiveScore = 0;
  for (const signal of negativeSignals) {
    if (lower.includes(signal)) negativeScore += 1;
  }
  for (const signal of positiveSignals) {
    if (lower.includes(signal)) positiveScore += 1;
  }

  if (negativeScore > positiveScore && adjustment < 0) return Math.abs(adjustment);
  if (positiveScore > negativeScore && adjustment > 0) return -Math.abs(adjustment);
  return adjustment;
}

async function tryGemini(prompt: string): Promise<ProviderText | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 400,
          },
        }),
      },
    );
    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string' || !text.trim()) return null;
    return { text: text.trim(), model: 'gemini-1.5-flash' };
  } catch {
    return null;
  }
}

async function tryOpenAI(prompt: string): Promise<ProviderText | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 300,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const message: string | undefined = data.choices?.[0]?.message?.content;
    return message ? { text: message.trim(), model: 'gpt-3.5-turbo' } : null;
  } catch {
    return null;
  }
}

async function tryCohere(prompt: string): Promise<ProviderText | null> {
  const key = process.env.COHERE_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch('https://api.cohere.ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'command-nightly',
        prompt,
        max_tokens: 300,
        temperature: 0.6,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text: string | undefined = data.generations?.[0]?.text;
    return text ? { text: text.trim(), model: 'command-nightly' } : null;
  } catch {
    return null;
  }
}

async function tryHuggingFace(prompt: string): Promise<ProviderText | null> {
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
          { role: 'system', content: 'You are an executive HR analyst. Respond directly and concisely.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 380,
        temperature: 0.2,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text: string | undefined = data?.choices?.[0]?.message?.content;
    return text ? { text: text.trim(), model: data?.model || 'hf-qwen2.5-7b-instruct' } : null;
  } catch {
    return null;
  }
}

async function getProviderText(prompt: string): Promise<ProviderText | null> {
  return (
    (await tryGemini(prompt)) ??
    (await tryOpenAI(prompt)) ??
    (await tryCohere(prompt)) ??
    (await tryHuggingFace(prompt))
  );
}

export async function getAIExplanation(
  input: SimulationInput,
  metrics: Metrics,
): Promise<string> {
  const prompt = buildPrompt(input, metrics);
  const response = await getProviderText(prompt);
  if (response) return response.text;
  return fallbackExplain(input, metrics);
}

export async function getAIRiskAdjustment(input: SimulationInput): Promise<{
  adjustment: number;
  rationale: string;
  model: string;
}> {
  const context = (input.context ?? '').trim();
  if (!context) {
    return {
      adjustment: 0,
      rationale: 'No additional context was provided for AI risk adjustment.',
      model: 'none',
    };
  }

  const prompt = [
    'You evaluate promotion risk context.',
    'Return strict JSON with keys: adjustment, rationale.',
    'Rules:',
    '- adjustment must be an integer from -40 to 40.',
    '- positive adjustment increases risk, negative decreases risk.',
    '- strongly penalize evidence of failed delivery, poor teamwork, missed deadlines, and leadership concerns.',
    '- rationale must be one concise sentence.',
    `Context: ${context}`,
  ].join('\n');

  const fromProvider = await getProviderText(prompt);
  if (fromProvider) {
    const parsed = parseJsonObject(fromProvider.text);
    const adjustment = Number(parsed?.adjustment);
    const rationale = String(parsed?.rationale ?? '').trim();
    if (!Number.isNaN(adjustment) && rationale) {
      const normalized = normalizeRiskAdjustmentSign(context, Math.round(clamp(adjustment, -40, 40)));
      return {
        adjustment: normalized,
        rationale,
        model: fromProvider.model,
      };
    }
  }

  const lower = context.toLowerCase();
  const negativeSignals = [
    'terrible at team work',
    'poor teamwork',
    'failed project',
    'did not deliver',
    'missed deadline',
    'late delivery',
    'conflict',
    'escalation',
    'underperform',
    'quality issue',
  ];
  const positiveSignals = [
    'delivered early',
    'unblocked',
    'mentored',
    'excellent collaboration',
    'strong ownership',
    'high impact',
    'customer praise',
  ];

  let score = 0;
  for (const item of negativeSignals) {
    if (lower.includes(item)) score += 10;
  }
  for (const item of positiveSignals) {
    if (lower.includes(item)) score -= 4;
  }
  if (lower.includes('failed')) score += 8;
  if (lower.includes('not deliver')) score += 10;
  if (lower.includes('terrible')) score += 8;
  if (lower.includes('did not deliver on time')) score += 10;

  const adjustment = Math.round(clamp(score, -20, 45));
  return {
    adjustment,
    rationale:
      adjustment === 0
        ? 'Fallback context analysis found balanced risk signals.'
        : `Fallback context analysis applied a ${adjustment >= 0 ? '+' : ''}${adjustment} risk adjustment from qualitative notes.`,
    model: 'fallback-context-analysis',
  };
}
