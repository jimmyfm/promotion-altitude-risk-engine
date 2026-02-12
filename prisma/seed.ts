import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function computePerformanceScore(input: {
  hoursWorked: number;
  meetingsCount: number;
  tasksCompleted: number;
  deepWorkHours: number;
  qualityScore: number;
  stressLevel: number;
  decisionImpact: 'Low' | 'Medium' | 'High';
}): number {
  const decisionWeight = input.decisionImpact === 'High' ? 8 : input.decisionImpact === 'Medium' ? 5 : 2;
  const taskScore = Math.min(input.tasksCompleted, 12) * 2;
  const deepWorkScore = Math.min(input.deepWorkHours, 8) * 2.2;
  const qualityScoreContribution = input.qualityScore * 0.35;
  const meetingPenalty = input.meetingsCount > 6 ? (input.meetingsCount - 6) * 1.8 : 0;
  const stressPenalty = input.stressLevel * 2.2;
  const hourPenalty = input.hoursWorked < 6 ? (6 - input.hoursWorked) * 2.5 : input.hoursWorked > 11 ? (input.hoursWorked - 11) * 1.8 : 0;
  const baseline = 20;
  const raw =
    baseline +
    taskScore +
    deepWorkScore +
    qualityScoreContribution +
    decisionWeight -
    meetingPenalty -
    stressPenalty -
    hourPenalty;
  return Math.round(clamp(raw, 0, 100));
}

function textAdjustment(input: { accomplishments: string; blockers: string; note: string }): { adj: number; rationale: string } {
  const text = `${input.accomplishments} ${input.blockers} ${input.note}`.toLowerCase();
  const negativeSignals = ['failed', 'missed deadline', 'late', 'escalation', 'blocked', 'rework', 'conflict', 'did not deliver'];
  const positiveSignals = ['completed', 'improved', 'unblocked', 'mentored', 'resolved', 'led', 'delivered'];
  let score = 0;
  for (const keyword of negativeSignals) {
    if (text.includes(keyword)) score -= 3;
  }
  for (const keyword of positiveSignals) {
    if (text.includes(keyword)) score += 1;
  }
  const adj = Math.round(clamp(score, -10, 6));
  return {
    adj,
    rationale:
      adj === 0
        ? 'Seed fallback text analysis found balanced signals.'
        : `Seed text analysis adjusted score by ${adj >= 0 ? '+' : ''}${adj}.`,
  };
}

async function seedRoleBenchmarks() {
  const benchmarks = [
    { name: 'Individual Contributor', level: 1, cognitiveLoadAvg: 25, typicalMeetingsMin: 0, typicalMeetingsMax: 5, typicalTeamMin: 0, typicalTeamMax: 1, decisionFrequency: 'Low' },
    { name: 'Senior IC', level: 2, cognitiveLoadAvg: 35, typicalMeetingsMin: 5, typicalMeetingsMax: 10, typicalTeamMin: 0, typicalTeamMax: 2, decisionFrequency: 'Low' },
    { name: 'Team Lead', level: 3, cognitiveLoadAvg: 45, typicalMeetingsMin: 10, typicalMeetingsMax: 15, typicalTeamMin: 3, typicalTeamMax: 8, decisionFrequency: 'Medium' },
    { name: 'Manager', level: 4, cognitiveLoadAvg: 60, typicalMeetingsMin: 15, typicalMeetingsMax: 20, typicalTeamMin: 8, typicalTeamMax: 15, decisionFrequency: 'Medium' },
    { name: 'Director', level: 5, cognitiveLoadAvg: 70, typicalMeetingsMin: 20, typicalMeetingsMax: 25, typicalTeamMin: 15, typicalTeamMax: 30, decisionFrequency: 'High' },
    { name: 'VP', level: 6, cognitiveLoadAvg: 80, typicalMeetingsMin: 25, typicalMeetingsMax: 35, typicalTeamMin: 30, typicalTeamMax: 50, decisionFrequency: 'High' },
  ];

  for (const role of benchmarks) {
    await prisma.roleBenchmark.upsert({ where: { name: role.name }, update: role, create: role });
  }
}

async function seedEmployeesAndLogs() {
  const employees = [
    { employeeCode: 'EMP-1001', fullName: 'Ava Patel', role: 'Senior IC', department: 'Platform Engineering', managerName: 'Monica Reed', tenureMonths: 22, baselineTarget: 82 },
    { employeeCode: 'EMP-1002', fullName: 'Noah Kim', role: 'Team Lead', department: 'Data Engineering', managerName: 'Monica Reed', tenureMonths: 30, baselineTarget: 85 },
    { employeeCode: 'EMP-1003', fullName: 'Liam Johnson', role: 'Individual Contributor', department: 'Product Analytics', managerName: 'Rafael Moore', tenureMonths: 14, baselineTarget: 76 },
    { employeeCode: 'EMP-1004', fullName: 'Mia Garcia', role: 'Manager', department: 'Customer Success', managerName: 'Sophie Turner', tenureMonths: 41, baselineTarget: 84 },
    { employeeCode: 'EMP-1005', fullName: 'Ethan Walker', role: 'Senior IC', department: 'Security Engineering', managerName: 'Monica Reed', tenureMonths: 26, baselineTarget: 80 },
    { employeeCode: 'EMP-1006', fullName: 'Olivia Chen', role: 'Team Lead', department: 'Revenue Operations', managerName: 'Rafael Moore', tenureMonths: 33, baselineTarget: 83 },
  ];

  const createdEmployees = [] as { id: number; employeeCode: string }[];

  for (const employee of employees) {
    const saved = await prisma.employee.upsert({
      where: { employeeCode: employee.employeeCode },
      update: employee,
      create: employee,
    });
    createdEmployees.push({ id: saved.id, employeeCode: saved.employeeCode });
  }

  await prisma.employeeDailyLog.deleteMany();

  const seedLogs = [
    { code: 'EMP-1001', date: '2026-02-01', hours: 8.6, meetings: 4, tasks: 6, deep: 4.2, quality: 90, decision: 'Medium', stress: 4, blockers: 'Cross-team API alignment pending', accomplishments: 'Completed incident automation module and reviewed PRs.', note: 'Strong ownership and communication.' },
    { code: 'EMP-1001', date: '2026-02-02', hours: 9.1, meetings: 5, tasks: 7, deep: 4.6, quality: 92, decision: 'High', stress: 5, blockers: 'Legacy dependency bottleneck', accomplishments: 'Designed rollback-safe deployment flow.', note: 'Demonstrates staff-level judgment.' },
    { code: 'EMP-1001', date: '2026-02-03', hours: 8.2, meetings: 3, tasks: 5, deep: 4.8, quality: 88, decision: 'Medium', stress: 4, blockers: 'Awaiting security sign-off', accomplishments: 'Refactored service integration tests.', note: 'Consistent delivery quality.' },
    { code: 'EMP-1001', date: '2026-02-04', hours: 8.8, meetings: 4, tasks: 6, deep: 4.4, quality: 91, decision: 'Medium', stress: 5, blockers: 'Vendor SDK issue', accomplishments: 'Led architecture review and resolved migration risk.', note: 'Positive leadership influence.' },

    { code: 'EMP-1002', date: '2026-02-01', hours: 9.4, meetings: 8, tasks: 5, deep: 3.1, quality: 86, decision: 'High', stress: 6, blockers: 'Hiring delays impacting sprint throughput', accomplishments: 'Unblocked ETL redesign and coached two ICs.', note: 'Effective prioritization under load.' },
    { code: 'EMP-1002', date: '2026-02-02', hours: 9.0, meetings: 7, tasks: 6, deep: 3.4, quality: 87, decision: 'High', stress: 6, blockers: 'Analytics spec ambiguity', accomplishments: 'Delivered governance checklist for data quality.', note: 'Strong stakeholder management.' },
    { code: 'EMP-1002', date: '2026-02-03', hours: 8.7, meetings: 6, tasks: 5, deep: 3.8, quality: 88, decision: 'Medium', stress: 5, blockers: 'None material', accomplishments: 'Reduced data pipeline runtime by 18%.', note: 'Execution and coaching are balanced.' },
    { code: 'EMP-1002', date: '2026-02-04', hours: 9.5, meetings: 8, tasks: 4, deep: 2.4, quality: 72, decision: 'High', stress: 8, blockers: 'Failed project milestone, urgent support escalations, and missed deadline on delivery.', accomplishments: 'Handled incident response but did not deliver planned scope.', note: 'Teamwork friction and escalation pressure impacted output quality.' },

    { code: 'EMP-1003', date: '2026-02-01', hours: 7.8, meetings: 3, tasks: 4, deep: 3.9, quality: 81, decision: 'Low', stress: 4, blockers: 'Waiting on product clarification', accomplishments: 'Built dashboard slices for retention KPI.', note: 'Solid early-career execution.' },
    { code: 'EMP-1003', date: '2026-02-02', hours: 8.1, meetings: 2, tasks: 5, deep: 4.1, quality: 84, decision: 'Low', stress: 3, blockers: 'Data mapping friction', accomplishments: 'Automated recurring funnel report.', note: 'Improving velocity week-over-week.' },
    { code: 'EMP-1003', date: '2026-02-03', hours: 8.0, meetings: 3, tasks: 5, deep: 4.0, quality: 85, decision: 'Medium', stress: 4, blockers: 'No major blockers', accomplishments: 'Partnered with PM on experiment analysis.', note: 'Collaboration quality is rising.' },

    { code: 'EMP-1004', date: '2026-02-01', hours: 9.6, meetings: 10, tasks: 6, deep: 2.6, quality: 89, decision: 'High', stress: 7, blockers: 'Resource capacity constraints', accomplishments: 'Closed major escalation cycle with enterprise client.', note: 'Strong manager under pressure.' },
    { code: 'EMP-1004', date: '2026-02-02', hours: 9.3, meetings: 9, tasks: 6, deep: 2.8, quality: 90, decision: 'High', stress: 7, blockers: 'Staffing gaps in onboarding team', accomplishments: 'Implemented weekly playbook for account health.', note: 'High impact but sustainable staffing needed.' },
    { code: 'EMP-1004', date: '2026-02-03', hours: 8.9, meetings: 8, tasks: 5, deep: 3.0, quality: 88, decision: 'Medium', stress: 6, blockers: 'Large renewal negotiation', accomplishments: 'Improved churn-alert workflow and coverage.', note: 'Strong process discipline.' },
    { code: 'EMP-1004', date: '2026-02-04', hours: 9.5, meetings: 9, tasks: 7, deep: 2.7, quality: 91, decision: 'High', stress: 7, blockers: 'Executive request turnaround', accomplishments: 'Prepared board-ready customer health summary.', note: 'Executive communication is excellent.' },

    { code: 'EMP-1005', date: '2026-02-01', hours: 8.4, meetings: 4, tasks: 5, deep: 4.5, quality: 93, decision: 'Medium', stress: 4, blockers: 'Pen-test schedule overlap', accomplishments: 'Patched critical auth vulnerability.', note: 'High technical depth and reliability.' },
    { code: 'EMP-1005', date: '2026-02-02', hours: 8.7, meetings: 4, tasks: 6, deep: 4.7, quality: 94, decision: 'High', stress: 4, blockers: 'Vendor SOC report delay', accomplishments: 'Completed threat-model review for new feature.', note: 'Proactive risk mitigation.' },
    { code: 'EMP-1005', date: '2026-02-03', hours: 8.5, meetings: 3, tasks: 5, deep: 4.9, quality: 95, decision: 'Medium', stress: 3, blockers: 'No major blockers', accomplishments: 'Automated secrets rotation for staging.', note: 'Exceptional execution consistency.' },
    { code: 'EMP-1005', date: '2026-02-04', hours: 8.9, meetings: 4, tasks: 6, deep: 4.6, quality: 94, decision: 'High', stress: 4, blockers: 'Cross-team compliance questions', accomplishments: 'Led incident simulation and remediation plan.', note: 'Ready for expanded leadership scope.' },

    { code: 'EMP-1006', date: '2026-02-01', hours: 9.1, meetings: 7, tasks: 6, deep: 3.3, quality: 87, decision: 'Medium', stress: 6, blockers: 'CRM workflow limitations', accomplishments: 'Rolled out new forecasting template.', note: 'Strong operations ownership.' },
    { code: 'EMP-1006', date: '2026-02-02', hours: 8.9, meetings: 6, tasks: 6, deep: 3.5, quality: 88, decision: 'Medium', stress: 5, blockers: 'Data sync lag', accomplishments: 'Improved handoff quality with sales managers.', note: 'Good cross-functional influence.' },
    { code: 'EMP-1006', date: '2026-02-03', hours: 9.0, meetings: 7, tasks: 7, deep: 3.2, quality: 89, decision: 'High', stress: 6, blockers: 'Quarter-end volume surge', accomplishments: 'Built escalation dashboard for revenue blockers.', note: 'Strong in high-stakes cycles.' },
    { code: 'EMP-1006', date: '2026-02-04', hours: 8.8, meetings: 6, tasks: 6, deep: 3.6, quality: 88, decision: 'Medium', stress: 5, blockers: 'No major blockers', accomplishments: 'Documented team operating cadence improvements.', note: 'Consistent and manager-trusted delivery.' },
  ];

  for (const log of seedLogs) {
    const employee = createdEmployees.find((entry) => entry.employeeCode === log.code);
    if (!employee) continue;

    const score = computePerformanceScore({
      hoursWorked: log.hours,
      meetingsCount: log.meetings,
      tasksCompleted: log.tasks,
      deepWorkHours: log.deep,
      qualityScore: log.quality,
      stressLevel: log.stress,
      decisionImpact: log.decision as 'Low' | 'Medium' | 'High',
    });
    const adjustment = textAdjustment({
      accomplishments: log.accomplishments,
      blockers: log.blockers,
      note: log.note,
    });
    const finalScore = Math.round(clamp(score + adjustment.adj, 0, 100));

    await prisma.employeeDailyLog.create({
      data: {
        employeeId: employee.id,
        logDate: new Date(`${log.date}T17:00:00.000Z`),
        hoursWorked: log.hours,
        meetingsCount: log.meetings,
        tasksCompleted: log.tasks,
        deepWorkHours: log.deep,
        qualityScore: log.quality,
        decisionImpact: log.decision,
        stressLevel: log.stress,
        blockers: log.blockers,
        accomplishments: log.accomplishments,
        managerVisibilityNote: log.note,
        aiSummary: `Base score ${score}/100, text adjustment ${adjustment.adj >= 0 ? '+' : ''}${adjustment.adj}, final ${finalScore}/100. ${log.accomplishments}`,
        performanceScore: finalScore,
        aiAdjustment: adjustment.adj,
        aiAdjustmentRationale: adjustment.rationale,
        aiModelUsed: 'seed-fallback-text-analysis',
        customMetrics: '[]',
      },
    });
  }
}

async function main() {
  await seedRoleBenchmarks();
  await seedEmployeesAndLogs();
  console.log('Database seeded successfully with benchmarks, employees, and daily logs');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
