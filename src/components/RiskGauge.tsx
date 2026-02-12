'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionCard from '@/components/ui/SectionCard';
import MetricCard from '@/components/ui/MetricCard';
import AnimatedNumber from '@/components/ui/AnimatedNumber';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  riskScore: number;
  classification: 'Safe' | 'Risky' | 'Unsustainable';
  responsibilityIncrease: number;
  cognitiveLoad: number;
  benchmarkGap: number;
  aiRiskAdjustment?: number;
  aiRiskRationale?: string;
}

const badgeStyles: Record<Props['classification'], string> = {
  Safe: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Risky: 'border-amber-200 bg-amber-50 text-amber-700',
  Unsustainable: 'border-red-200 bg-red-50 text-red-700',
};

export default function RiskGauge({
  title,
  riskScore,
  classification,
  responsibilityIncrease,
  cognitiveLoad,
  benchmarkGap,
  aiRiskAdjustment,
  aiRiskRationale,
}: Props) {
  const fillPercent = Math.min(Math.max(riskScore, 0), 100);
  const reduceMotion = useReducedMotion();

  return (
    <SectionCard
      title={title}
      action={
        <span className={cn('rounded-full border px-3 py-1 text-xs font-semibold', badgeStyles[classification])}>
          {classification}
        </span>
      }
    >
      <div className="grid gap-5 md:grid-cols-[130px_1fr] md:items-center">
        <div className="mx-auto flex flex-col items-center">
          <div className="relative h-72 w-16 overflow-hidden rounded-full border border-slate-300 bg-slate-100 shadow-[inset_0_6px_16px_rgba(15,23,42,0.13)]">
            <div className="absolute inset-1 rounded-full bg-gradient-to-t from-emerald-500 via-amber-400 to-rose-500" />
            <motion.div
              className="absolute bottom-1 left-1 right-1 rounded-full bg-white/95"
              initial={false}
              animate={{ height: `${100 - fillPercent}%` }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }
              }
              style={{ boxShadow: 'inset 0 8px 18px rgba(255,255,255,0.7)' }}
            />
            {[0, 25, 50, 75, 100].map((tick) => (
              <div
                key={tick}
                className="absolute left-full ml-2 text-[10px] font-medium text-slate-500"
                style={{ bottom: `calc(${tick}% - 6px)` }}
              >
                {tick}
              </div>
            ))}
          </div>
          <div className="mt-3 text-center">
            <AnimatedNumber value={riskScore} className="text-4xl font-semibold text-slate-900" />
            <div className="text-xs uppercase tracking-[0.12em] text-slate-500">Risk Score</div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <MetricCard
            label="Responsibility"
            value={<AnimatedNumber value={responsibilityIncrease} suffix="%" />}
          />
          <MetricCard
            label="Cognitive Load"
            value={<AnimatedNumber value={cognitiveLoad} suffix="/100" />}
          />
          <MetricCard
            label="Benchmark Gap"
            value={<AnimatedNumber value={benchmarkGap} suffix="/100" />}
          />
        </div>
      </div>
      {typeof aiRiskAdjustment === 'number' && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          AI context adjustment: {aiRiskAdjustment >= 0 ? '+' : ''}{aiRiskAdjustment}
          {aiRiskRationale ? ` — ${aiRiskRationale}` : ''}
        </div>
      )}
    </SectionCard>
  );
}
