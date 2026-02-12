import React from 'react';
import { SimulationInput, RoleName } from '@/types';
import SectionCard from '@/components/ui/SectionCard';
import Button from '@/components/ui/Button';
import Slider from '@/components/ui/Slider';

interface Props {
  input: SimulationInput;
  onChange: (changes: Partial<SimulationInput>) => void;
  onSubmit: () => void;
  loading: boolean;
  compareSupport: boolean;
  onCompareSupportChange: (enabled: boolean) => void;
}

const roleOptions: RoleName[] = [
  'Individual Contributor',
  'Senior IC',
  'Team Lead',
  'Manager',
  'Director',
  'VP',
];

const decisionOptions: Array<SimulationInput['decisionFrequency']> = ['Low', 'Medium', 'High'];
const supportOptions: Array<SimulationInput['supportLevel']> = [
  'Strong Mentorship',
  'Moderate Support',
  'Minimal Support',
];

function FieldHint({ text }: { text: string }) {
  return (
    <span
      className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-slate-50 text-xs text-slate-500"
      title={text}
      aria-label={text}
    >
      i
    </span>
  );
}

export default function InputPanel({ input, onChange, onSubmit, loading, compareSupport, onCompareSupportChange }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Role Change" description="Define current position and target promotion level.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="currentRole">
                Current Role
              </label>
              <select
                id="currentRole"
                value={input.currentRole}
                onChange={(e) => onChange({ currentRole: e.target.value as RoleName })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/50"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="targetRole">
                Target Role
              </label>
              <select
                id="targetRole"
                value={input.targetRole}
                onChange={(e) => onChange({ targetRole: e.target.value as RoleName })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/50"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Workload" description="Estimate expected working intensity for the target role.">
          <div className="space-y-4">
            <Slider
              label="Weekly Work Hours"
              value={input.workHours}
              min={30}
              max={80}
              step={1}
              onChange={(value) => onChange({ workHours: value })}
            />
            <Slider
              label="Meetings per Week"
              value={input.meetingsPerWeek}
              min={0}
              max={40}
              step={1}
              onChange={(value) => onChange({ meetingsPerWeek: value })}
            />
            <Slider
              label="Team Size"
              value={input.teamSize}
              min={0}
              max={50}
              step={1}
              onChange={(value) => onChange({ teamSize: value })}
            />
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Decision & Support" description="Control strategic load and support assumptions.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center text-sm font-medium text-slate-700" htmlFor="decisionFrequency">
                Decision Frequency
                <FieldHint text="How often the promoted person is expected to make high-impact decisions." />
              </label>
              <select
                id="decisionFrequency"
                value={input.decisionFrequency}
                onChange={(e) => onChange({ decisionFrequency: e.target.value as SimulationInput['decisionFrequency'] })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/50"
              >
                {decisionOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 flex items-center text-sm font-medium text-slate-700" htmlFor="supportLevel">
                Support Level
                <FieldHint text="Projected strength of mentorship, onboarding, and leadership guidance." />
              </label>
              <select
                id="supportLevel"
                value={input.supportLevel}
                onChange={(e) => onChange({ supportLevel: e.target.value as SimulationInput['supportLevel'] })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/50"
              >
                {supportOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={compareSupport}
              onChange={(e) => onCompareSupportChange(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Simulate With Increased Support
          </label>
        </SectionCard>

        <SectionCard title="Additional Context" description="Optional notes that influence qualitative explanation output.">
          <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="context">
            Company Context
          </label>
          <textarea
            id="context"
            value={input.context ?? ''}
            onChange={(e) => onChange({ context: e.target.value })}
            rows={6}
            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/50"
            placeholder="Document constraints, change-management concerns, or known organization factors..."
          />
        </SectionCard>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={loading} loadingLabel="Running...">
          Simulate Promotion
        </Button>
      </div>
    </form>
  );
}
