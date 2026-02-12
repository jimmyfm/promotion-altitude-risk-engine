'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import PageShell from '@/components/layout/PageShell';
import SectionCard from '@/components/ui/SectionCard';
import Button from '@/components/ui/Button';

export default function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <PageShell>
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="space-y-6"
      >
        <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_-35px_rgba(15,23,42,0.4)] backdrop-blur md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Landing Page</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900 md:text-4xl">Purpose of the Tool</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-700 md:text-base">
            Promotion Altitude Risk Engine helps leadership teams make defensible promotion decisions by combining deterministic risk scoring,
            benchmark comparisons, and AI-generated executive narratives. It supports both pre-promotion scenario simulation and ongoing workforce
            performance monitoring based on daily employee activity logs.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/simulator"><Button variant="primary">Open Promotion Simulator</Button></Link>
            <Link href="/workforce"><Button variant="secondary">Open Workforce Analytics</Button></Link>
          </div>
        </section>

        <SectionCard
          title="How the Logic Works"
          description="Exact scoring and decision workflow used by the system."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <h3 className="text-base font-semibold text-slate-900">Promotion Risk Model</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                <li>Cognitive load score based on hours, meetings, team size, decision frequency, and support mitigation.</li>
                <li>Responsibility increase calculated by role-level jump (25% per level, max 100%).</li>
                <li>Benchmark gap measures deviation from role norms (meetings, team size, decision intensity).</li>
                <li>Final risk score = 60% cognitive load + 20% responsibility increase + 20% benchmark gap.</li>
                <li>Classification thresholds: Safe (0-40), Risky (41-70), Unsustainable (71-100).</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <h3 className="text-base font-semibold text-slate-900">Workforce Performance Model</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                <li>Employees submit daily logs (hours, meetings, tasks, deep work, quality, stress, blockers, outcomes).</li>
                <li>Daily performance score is computed from output, quality, decision impact, and workload balance.</li>
                <li>Manager analytics aggregates trend, consistency, readiness, stress, and productivity metrics.</li>
                <li>AI recommendation returns one action class: Promote, Exceeds Expectations, Meets Expectations, or Needs Support.</li>
                <li>All records are stored in a local database for historical performance review and leadership reporting.</li>
              </ul>
            </div>
          </div>
        </SectionCard>
      </motion.div>
    </PageShell>
  );
}
