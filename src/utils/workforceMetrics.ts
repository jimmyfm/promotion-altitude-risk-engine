import { CustomMetricEntry, EmployeeDailyLog, WorkforceSummary } from '@/types';

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function calculateWorkforceSummary(logs: EmployeeDailyLog[]): WorkforceSummary {
  if (logs.length === 0) {
    return {
      averagePerformanceScore: 0,
      averageHoursWorked: 0,
      averageQualityScore: 0,
      averageStressLevel: 0,
      totalTasksCompleted: 0,
      totalMeetings: 0,
      consistencyScore: 0,
      promotionReadinessScore: 0,
      trend: 'Stable',
    };
  }

  const total = logs.reduce(
    (acc, log) => {
      acc.performance += log.performanceScore;
      acc.hours += log.hoursWorked;
      acc.quality += log.qualityScore;
      acc.stress += log.stressLevel;
      acc.tasks += log.tasksCompleted;
      acc.meetings += log.meetingsCount;
      return acc;
    },
    { performance: 0, hours: 0, quality: 0, stress: 0, tasks: 0, meetings: 0 },
  );

  const averagePerformanceScore = Math.round(total.performance / logs.length);
  const averageHoursWorked = Number((total.hours / logs.length).toFixed(1));
  const averageQualityScore = Math.round(total.quality / logs.length);
  const averageStressLevel = Number((total.stress / logs.length).toFixed(1));

  const variance = logs.reduce((acc, log) => acc + Math.pow(log.performanceScore - averagePerformanceScore, 2), 0) / logs.length;
  const stdDev = Math.sqrt(variance);
  const consistencyScore = Math.round(clamp(100 - stdDev * 5, 0, 100));

  const stressPenalty = clamp((averageStressLevel - 5) * 4, 0, 20);
  const readinessRaw = averagePerformanceScore * 0.5 + averageQualityScore * 0.3 + consistencyScore * 0.2 - stressPenalty;
  const promotionReadinessScore = Math.round(clamp(readinessRaw, 0, 100));

  const sorted = [...logs].sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());
  const start = sorted.slice(0, Math.min(3, sorted.length));
  const end = sorted.slice(Math.max(sorted.length - 3, 0));
  const startAvg = start.reduce((sum, item) => sum + item.performanceScore, 0) / start.length;
  const endAvg = end.reduce((sum, item) => sum + item.performanceScore, 0) / end.length;
  const delta = endAvg - startAvg;
  const trend: WorkforceSummary['trend'] = delta > 3 ? 'Improving' : delta < -3 ? 'Declining' : 'Stable';

  return {
    averagePerformanceScore,
    averageHoursWorked,
    averageQualityScore,
    averageStressLevel,
    totalTasksCompleted: total.tasks,
    totalMeetings: total.meetings,
    consistencyScore,
    promotionReadinessScore,
    trend,
  };
}

export function computePerformanceScore(input: {
  hoursWorked: number;
  meetingsCount: number;
  tasksCompleted: number;
  deepWorkHours: number;
  qualityScore: number;
  stressLevel: number;
  decisionImpact: 'Low' | 'Medium' | 'High';
  customMetrics?: CustomMetricEntry[];
}): number {
  const decisionWeight = input.decisionImpact === 'High' ? 8 : input.decisionImpact === 'Medium' ? 5 : 2;
  const taskScore = Math.min(input.tasksCompleted, 12) * 2;
  const deepWorkScore = Math.min(input.deepWorkHours, 8) * 2.2;
  const qualityScoreContribution = input.qualityScore * 0.35;

  const meetingPenalty = input.meetingsCount > 6 ? (input.meetingsCount - 6) * 1.8 : 0;
  const stressPenalty = input.stressLevel * 2.2;
  const hourPenalty = input.hoursWorked < 6 ? (6 - input.hoursWorked) * 2.5 : input.hoursWorked > 11 ? (input.hoursWorked - 11) * 1.8 : 0;
  const baseline = 20;

  const customMetricImpact = (input.customMetrics ?? []).reduce((sum, metric) => {
    // Metric values are expected on a 0-10 scale and normalized into score points.
    return sum + (metric.value - 5) * 1.2;
  }, 0);

  const raw =
    baseline +
    taskScore +
    deepWorkScore +
    qualityScoreContribution +
    decisionWeight +
    customMetricImpact -
    meetingPenalty -
    stressPenalty -
    hourPenalty;
  return Math.round(clamp(raw, 0, 100));
}
