'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RoleBenchmark, SimulationInput } from '@/types';
import SectionCard from '@/components/ui/SectionCard';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Props {
  benchmark: RoleBenchmark | null;
  input: SimulationInput;
}

type DeltaTone = 'neutral' | 'good' | 'warn' | 'risk';

function DeltaBadge({ label, tone }: { label: string; tone: DeltaTone }) {
  const toneClass = {
    neutral: 'border-slate-200 bg-slate-50 text-slate-700',
    good: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    warn: 'border-amber-200 bg-amber-50 text-amber-700',
    risk: 'border-red-200 bg-red-50 text-red-700',
  }[tone];

  return <span className={cn('rounded-full border px-2 py-0.5 text-xs font-medium', toneClass)}>{label}</span>;
}

export default function BenchmarkPanel({ benchmark, input }: Props) {
  const [open, setOpen] = useState(true);
  const reduceMotion = useReducedMotion();

  const metrics = useMemo(() => {
    if (!benchmark) return null;
    type Row = {
      metric: string;
      typical: string;
      input: string;
      tone: DeltaTone;
      delta: string;
    };

    const meetingDiffValue =
      input.meetingsPerWeek < benchmark.typicalMeetingsMin
        ? benchmark.typicalMeetingsMin - input.meetingsPerWeek
        : input.meetingsPerWeek > benchmark.typicalMeetingsMax
          ? input.meetingsPerWeek - benchmark.typicalMeetingsMax
          : 0;

    const teamDiffValue =
      input.teamSize < benchmark.typicalTeamMin
        ? benchmark.typicalTeamMin - input.teamSize
        : input.teamSize > benchmark.typicalTeamMax
          ? input.teamSize - benchmark.typicalTeamMax
          : 0;

    const decisionOrder = { Low: 1, Medium: 2, High: 3 };
    const inputDecision = decisionOrder[input.decisionFrequency];
    const benchmarkDecision = decisionOrder[benchmark.decisionFrequency as keyof typeof decisionOrder];

    const decisionLabel = inputDecision === benchmarkDecision ? 'Aligned' : inputDecision > benchmarkDecision ? 'Above typical' : 'Below typical';

    return {
      rows: [
        {
          metric: 'Meetings/week',
          typical: `${benchmark.typicalMeetingsMin}-${benchmark.typicalMeetingsMax}`,
          input: `${input.meetingsPerWeek}`,
          tone: meetingDiffValue === 0 ? 'good' : meetingDiffValue > 6 ? 'risk' : 'warn',
          delta: meetingDiffValue === 0 ? 'Within range' : input.meetingsPerWeek > benchmark.typicalMeetingsMax ? `${meetingDiffValue} above typical` : `${meetingDiffValue} below typical`,
        },
        {
          metric: 'Team size',
          typical: `${benchmark.typicalTeamMin}-${benchmark.typicalTeamMax}`,
          input: `${input.teamSize}`,
          tone: teamDiffValue === 0 ? 'good' : teamDiffValue > 8 ? 'risk' : 'warn',
          delta: teamDiffValue === 0 ? 'Within range' : input.teamSize > benchmark.typicalTeamMax ? `${teamDiffValue} above typical` : `${teamDiffValue} below typical`,
        },
        {
          metric: 'Decision frequency',
          typical: benchmark.decisionFrequency,
          input: input.decisionFrequency,
          tone: decisionLabel === 'Aligned' ? 'good' : decisionLabel === 'Above typical' ? 'risk' : 'warn',
          delta: decisionLabel,
        },
      ] satisfies Row[],
    };
  }, [benchmark, input]);

  if (!benchmark || !metrics) return null;

  return (
    <SectionCard
      title="Benchmark Comparison"
      description={`Target role: ${benchmark.name}`}
      action={
        <Button variant="secondary" type="button" onClick={() => setOpen((prev) => !prev)}>
          {open ? 'Hide Details' : 'Show Details'}
        </Button>
      }
    >
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="max-h-72 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Metric</th>
                    <th className="px-3 py-2 font-semibold">Typical</th>
                    <th className="px-3 py-2 font-semibold">Input</th>
                    <th className="px-3 py-2 font-semibold">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.rows.map((row, index) => (
                    <tr key={row.metric} className={index % 2 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="px-3 py-2 text-slate-800">{row.metric}</td>
                      <td className="px-3 py-2 text-slate-700">{row.typical}</td>
                      <td className="px-3 py-2 text-slate-700">{row.input}</td>
                      <td className="px-3 py-2">
                        <DeltaBadge tone={row.tone} label={row.delta} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionCard>
  );
}
