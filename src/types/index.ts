export type RoleName =
  | 'Individual Contributor'
  | 'Senior IC'
  | 'Team Lead'
  | 'Manager'
  | 'Director'
  | 'VP';

export interface SimulationInput {
  currentRole: RoleName;
  targetRole: RoleName;
  workHours: number;
  meetingsPerWeek: number;
  teamSize: number;
  decisionFrequency: 'Low' | 'Medium' | 'High';
  supportLevel: 'Strong Mentorship' | 'Moderate Support' | 'Minimal Support';
  context?: string;
}

export interface RoleBenchmark {
  id: number;
  name: RoleName;
  level: number;
  cognitiveLoadAvg: number;
  typicalMeetingsMin: number;
  typicalMeetingsMax: number;
  typicalTeamMin: number;
  typicalTeamMax: number;
  decisionFrequency: 'Low' | 'Medium' | 'High';
}

export interface SimulationResult {
  cognitiveLoad: number;
  responsibilityIncrease: number;
  benchmarkGap: number;
  riskScore: number;
  classification: 'Safe' | 'Risky' | 'Unsustainable';
  aiRiskAdjustment?: number;
  aiRiskRationale?: string;
  explanation: string;
  benchmark: RoleBenchmark | null;
}

export interface Employee {
  id: number;
  employeeCode: string;
  fullName: string;
  role: string;
  department: string;
  managerName: string;
  tenureMonths: number;
  baselineTarget: number;
}

export interface EmployeeDailyLog {
  id: number;
  employeeId: number;
  logDate: string;
  hoursWorked: number;
  meetingsCount: number;
  tasksCompleted: number;
  deepWorkHours: number;
  qualityScore: number;
  decisionImpact: 'Low' | 'Medium' | 'High';
  stressLevel: number;
  blockers: string;
  accomplishments: string;
  managerVisibilityNote: string;
  aiSummary: string;
  performanceScore: number;
  aiAdjustment: number;
  aiAdjustmentRationale: string;
  aiModelUsed: string;
  customMetrics: CustomMetricEntry[];
}

export interface CustomMetricEntry {
  name: string;
  value: number;
}

export interface WorkforceSummary {
  averagePerformanceScore: number;
  averageHoursWorked: number;
  averageQualityScore: number;
  averageStressLevel: number;
  totalTasksCompleted: number;
  totalMeetings: number;
  consistencyScore: number;
  promotionReadinessScore: number;
  trend: 'Improving' | 'Stable' | 'Declining';
}
