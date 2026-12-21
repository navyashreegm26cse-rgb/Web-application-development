import { Award, AlertTriangle, RefreshCw, Check } from 'lucide-react';
import { MethodFitResult, MethodId } from '../types/explainer';

interface MethodFitPanelProps {
  selectedMethod: MethodId;
  results: MethodFitResult[];
  onApplyMethod: (method: MethodId, regenerateScript: boolean) => void;
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color =
    value >= 86
      ? 'bg-emerald-500'
      : value >= 72
      ? 'bg-brand-500'
      : 'bg-amber-500';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">{label}</span>
        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
          {value}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function MethodFitPanel({
  selectedMethod,
  results,
  onApplyMethod,
}: MethodFitPanelProps) {
  const top = results[0];
  const current = results.find((r) => r.method.id === selectedMethod) ?? top;

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              <h3 className="font-display text-base font-bold">
                Method Fit Matrix
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Scores every explanation method against your current Audience, Topic Category, Video Duration, and Technical Depth.
            </p>
          </div>
          {top.method.id !== selectedMethod && (
            <button
              type="button"
              onClick={() => onApplyMethod(top.method.id, true)}
              className="btn-primary !text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Switch to {top.method.shortLabel} ({top.score}%)
            </button>
          )}
        </div>

        {/* Active Method Summary */}
        <div className="card-muted mt-4 grid gap-4 p-4 md:grid-cols-2">
          <div>
            <span className="label-xs">Active Method</span>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              {current.method.label}{' '}
              <span className="ml-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                {current.score}/100 · {current.label}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {current.method.tagline}
            </p>
            <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {current.method.structureHint}
            </p>
            {current.caution && (
              <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {current.caution}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 content-center gap-3">
            <ScoreBar label="Audience Fit (35%)" value={current.audienceFit} />
            <ScoreBar label="Category Fit (30%)" value={current.categoryFit} />
            <ScoreBar label="Video Pacing (20%)" value={current.pacingFit} />
            <ScoreBar label="Depth Match (15%)" value={current.depthFit} />
          </div>
        </div>
      </div>

      {/* All Method Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {results.map((item, idx) => {
          const isSelected = item.method.id === selectedMethod;
          const isRecommended = idx === 0;
          return (
            <div
              key={item.method.id}
              className={`card flex flex-col justify-between p-4 transition ${
                isSelected ? 'ring-2 ring-brand-500/70' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {item.method.label}
                      </h4>
                      {isRecommended && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                          Best Fit
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.method.bestFor}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-xl font-extrabold text-brand-600 dark:text-brand-400">
                      {item.score}
                    </span>
                    <p className="text-[10px] font-semibold text-slate-400">{item.label}</p>
                  </div>
                </div>

                <ul className="mt-3 space-y-1">
                  {item.reasons.slice(0, 2).map((r) => (
                    <li
                      key={r}
                      className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      {r}
                    </li>
                  ))}
                </ul>

                <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-700 dark:text-slate-200">Watch out:</strong>{' '}
                  {item.method.watchOut}
                </p>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onApplyMethod(item.method.id, false)}
                  disabled={isSelected}
                  className="btn-secondary flex-1 !py-1.5 !text-xs"
                >
                  {isSelected ? 'Selected' : 'Select Only'}
                </button>
                <button
                  type="button"
                  onClick={() => onApplyMethod(item.method.id, true)}
                  className="btn-primary flex-1 !py-1.5 !text-xs"
                >
                  <RefreshCw className="h-3 w-3" />
                  Adapt Script
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
