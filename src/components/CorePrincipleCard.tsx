import { useState } from 'react';
import { Lightbulb, Edit3, Check, Compass, ShieldAlert } from 'lucide-react';
import { CorePrinciple } from '../types/explainer';

interface CorePrincipleCardProps {
  principle: CorePrinciple;
  onChange: (next: CorePrinciple) => void;
}

export function CorePrincipleCard({ principle, onChange }: CorePrincipleCardProps) {
  const [editing, setEditing] = useState(false);

  return (
    <section
      aria-label="Core Principle"
      className="relative overflow-hidden rounded-2xl border border-brand-200/80 bg-gradient-to-br from-brand-50 via-white to-violet-50/70 p-5 shadow-sm dark:border-brand-900/60 dark:from-brand-950/40 dark:via-slate-900 dark:to-violet-950/30 hc-border"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <p className="label-xs !text-brand-700 dark:!text-brand-300">Core Principle Anchor</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Every beat must reinforce this single mental model
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="btn-secondary !px-3 !py-1.5 !text-xs"
        >
          {editing ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" /> Done
            </>
          ) : (
            <>
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </>
          )}
        </button>
      </div>

      {editing ? (
        <div className="space-y-3">
          <label className="block">
            <span className="label-xs mb-1 block">One-Sentence Truth</span>
            <textarea
              rows={2}
              value={principle.oneSentenceTruth}
              onChange={(e) => onChange({ ...principle, oneSentenceTruth: e.target.value })}
              className="input-base font-medium"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label-xs mb-1 block">Mental Model Equation</span>
              <input
                type="text"
                value={principle.mentalModel}
                onChange={(e) => onChange({ ...principle, mentalModel: e.target.value })}
                className="input-base !text-xs"
              />
            </label>
            <label className="block">
              <span className="label-xs mb-1 block">Visual Metaphor</span>
              <input
                type="text"
                value={principle.visualMetaphor}
                onChange={(e) => onChange({ ...principle, visualMetaphor: e.target.value })}
                className="input-base !text-xs"
              />
            </label>
            <label className="block">
              <span className="label-xs mb-1 block">Remember This</span>
              <input
                type="text"
                value={principle.rememberThis}
                onChange={(e) => onChange({ ...principle, rememberThis: e.target.value })}
                className="input-base !text-xs"
              />
            </label>
            <label className="block">
              <span className="label-xs mb-1 block">Avoid Thinking</span>
              <input
                type="text"
                value={principle.avoidThinking}
                onChange={(e) => onChange({ ...principle, avoidThinking: e.target.value })}
                className="input-base !text-xs"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="font-display text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
            “{principle.oneSentenceTruth}”
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-white/80 bg-white/75 p-2.5 dark:border-slate-800 dark:bg-slate-950/60 hc-border">
              <p className="label-xs mb-0.5 flex items-center gap-1">
                <Compass className="h-3 w-3 text-brand-500" /> Mental Model
              </p>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {principle.mentalModel}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/40 hc-border">
              <p className="label-xs mb-0.5 !text-emerald-700 dark:!text-emerald-300">
                Remember This
              </p>
              <p className="text-xs font-medium text-emerald-950 dark:text-emerald-100">
                {principle.rememberThis}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200/70 bg-rose-50/70 p-2.5 dark:border-rose-900/60 dark:bg-rose-950/40 sm:col-span-2 lg:col-span-1 hc-border">
              <p className="label-xs mb-0.5 flex items-center gap-1 !text-rose-700 dark:!text-rose-300">
                <ShieldAlert className="h-3 w-3" /> Avoid Thinking
              </p>
              <p className="text-xs font-medium text-rose-950 dark:text-rose-100">
                {principle.avoidThinking}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
