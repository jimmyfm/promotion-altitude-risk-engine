'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import SectionCard from '@/components/ui/SectionCard';
import Button from '@/components/ui/Button';

interface Props {
  loading: boolean;
  error: string | null;
  response: string | null;
}

function parseSections(response: string) {
  const cleaned = response.replace(/\r/g, '').trim();

  const mitigationMatch = cleaned.match(/Mitigation:\s*([\s\S]*)$/i);
  const mitigation = mitigationMatch?.[1]?.trim();
  const beforeMitigation = mitigationMatch ? cleaned.slice(0, mitigationMatch.index).trim() : cleaned;

  const failMatch = beforeMitigation.match(/(?:fails first|first constraint|first\s+risk|at this altitude)[:\s-]*([\s\S]*)/i);

  if (failMatch) {
    const why = beforeMitigation.slice(0, failMatch.index).trim();
    const whatFails = failMatch[1].trim();
    return {
      why: why || beforeMitigation,
      whatFails: whatFails || 'Execution bandwidth is typically the first pressure point.',
      mitigation: mitigation || 'Introduce a staged transition plan with explicit support mechanisms.',
    };
  }

  const parts = beforeMitigation.split(/\n\n+/).filter(Boolean);
  return {
    why: parts[0] || beforeMitigation,
    whatFails: parts[1] || 'Execution bandwidth is typically the first pressure point.',
    mitigation: mitigation || parts[2] || 'Introduce a staged transition plan with explicit support mechanisms.',
  };
}

function LoadingSkeleton() {
  return (
    <SectionCard title="Executive Summary">
      <div className="space-y-3 animate-pulse">
        <div className="h-4 w-1/3 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-11/12 rounded bg-slate-200" />
        <div className="h-3 w-10/12 rounded bg-slate-200" />
      </div>
    </SectionCard>
  );
}

export default function AIExplanation({ loading, error, response }: Props) {
  const [open, setOpen] = useState(true);
  const reduceMotion = useReducedMotion();

  const sections = useMemo(() => {
    if (!response) return null;
    return parseSections(response);
  }, [response]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <SectionCard title="Executive Summary">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      </SectionCard>
    );
  }

  if (!response || !sections) return null;

  return (
    <SectionCard
      title="Executive Summary"
      description="AI-generated narrative guidance for leadership review."
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            type="button"
            onClick={() => navigator.clipboard?.writeText(response)}
          >
            Copy to Clipboard
          </Button>
          <Button variant="secondary" type="button" onClick={() => setOpen((prev) => !prev)}>
            {open ? 'Hide Details' : 'Show Details'}
          </Button>
        </div>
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
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-6 text-slate-700">
              <div>
                <h4 className="mb-1 text-sm font-semibold text-slate-900">Why</h4>
                <p>{sections.why}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-slate-900">What fails first</h4>
                <p>{sections.whatFails}</p>
              </div>
              <div>
                <h4 className="mb-1 text-sm font-semibold text-slate-900">Mitigation</h4>
                <p>{sections.mitigation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionCard>
  );
}
