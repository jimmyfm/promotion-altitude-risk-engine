import { Employee, EmployeeDailyLog, WorkforceSummary } from '@/types';

interface AnalysisResult {
  recommendation: 'Promote' | 'Exceeds Expectations' | 'Meets Expectations' | 'Needs Support';
  summary: string;
}

function fallbackManagerRecommendation(employee: Employee, summary: WorkforceSummary): AnalysisResult {
  let recommendation: AnalysisResult['recommendation'] = 'Meets Expectations';

  if (summary.promotionReadinessScore >= 85 && summary.trend !== 'Declining') {
    recommendation = 'Promote';
  } else if (summary.promotionReadinessScore >= 75) {
    recommendation = 'Exceeds Expectations';
  } else if (summary.promotionReadinessScore < 60 || summary.averageStressLevel > 7.5) {
    recommendation = 'Needs Support';
  }

  return {
    recommendation,
    summary:
      `Employee ${employee.fullName} has a promotion readiness score of ${summary.promotionReadinessScore}/100 ` +
      `with a ${summary.trend.toLowerCase()} trend. ` +
      `Average quality is ${summary.averageQualityScore}/100 and stress is ${summary.averageStressLevel}/10. ` +
      `Recommendation: ${recommendation}.`,
  };
}

async function tryGemini(prompt: string): Promise<string | null> {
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
            temperature: 0.3,
            maxOutputTokens: 450,
          },
        }),
      },
    );

    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === 'string' && text.trim() ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function generateManagerRecommendation(
  employee: Employee,
  logs: EmployeeDailyLog[],
  summary: WorkforceSummary,
): Promise<AnalysisResult> {
  const fallback = fallbackManagerRecommendation(employee, summary);
  const prompt =
    `You are preparing a manager-ready performance recommendation.\n\n` +
    `Employee: ${employee.fullName} (${employee.role}, ${employee.department})\n` +
    `Tenure: ${employee.tenureMonths} months\n` +
    `Logs reviewed: ${logs.length}\n` +
    `Average performance score: ${summary.averagePerformanceScore}/100\n` +
    `Average quality score: ${summary.averageQualityScore}/100\n` +
    `Average stress: ${summary.averageStressLevel}/10\n` +
    `Consistency score: ${summary.consistencyScore}/100\n` +
    `Promotion readiness: ${summary.promotionReadinessScore}/100\n` +
    `Trend: ${summary.trend}\n\n` +
    `Return exactly this format:\n` +
    `Recommendation: <Promote|Exceeds Expectations|Meets Expectations|Needs Support>\n` +
    `Summary: <3-5 sentence executive summary with rationale and concrete next step>.`;

  const aiText = await tryGemini(prompt);
  if (!aiText) return fallback;

  const recommendationMatch = aiText.match(/Recommendation:\s*(Promote|Exceeds Expectations|Meets Expectations|Needs Support)/i);
  const summaryMatch = aiText.match(/Summary:\s*([\s\S]*)/i);

  if (!recommendationMatch || !summaryMatch) return fallback;

  const normalized = recommendationMatch[1].toLowerCase();
  const recommendation: AnalysisResult['recommendation'] =
    normalized === 'promote'
      ? 'Promote'
      : normalized === 'exceeds expectations'
        ? 'Exceeds Expectations'
        : normalized === 'needs support'
          ? 'Needs Support'
          : 'Meets Expectations';

  return {
    recommendation,
    summary: summaryMatch[1].trim(),
  };
}
