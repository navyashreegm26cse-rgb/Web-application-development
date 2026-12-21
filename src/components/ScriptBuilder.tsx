import { useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Scissors,
  Volume2,
  VolumeX,
  Eye,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import {
  ClaimStatus,
  ScriptBeat,
  ScriptMetrics,
  SourceItem,
} from '../types/explainer';
import {
  beatTargetWords,
  countWords,
  estimateBeatSeconds,
  tightenBeatText,
} from '../utils/engine';

interface ScriptBuilderProps {
  beats: ScriptBeat[];
  sources: SourceItem[];
  durationSec: number;
  wpm: number;
  metrics: ScriptMetrics;
  onUpdateBeat: (id: string, patch: Partial<ScriptBeat>) => void;
  onMoveBeat: (index: number, direction: -1 | 1) => void;
  onTightenAll: () => void;
}

const CLAIM_META: Record<
  ClaimStatus,
  { label: string; badgeClass: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: 'Verified',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    Icon: CheckCircle2,
  },
  analogy: {
    label: 'Analogy',
    badgeClass:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    Icon: Sparkles,
  },
  assumption: {
    label: 'Example / Assumption',
    badgeClass:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    Icon: HelpCircle,
  },
  'needs-check': {
    label: 'Needs Check',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    Icon: AlertCircle,
  },
};

export function ScriptBuilder({
  beats,
  sources,
  durationSec,
  wpm,
  metrics,
  onUpdateBeat,
  onMoveBeat,
  onTightenAll,
}: ScriptBuilderProps) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [expandedVisuals, setExpandedVisuals] = useState<Record<string, boolean>>({});

  const toggleSpeak = (beat: ScriptBeat) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === beat.id) {
      setSpeakingId(null);
      return;
    }
    const utter = new SpeechSynthesisUtterance(beat.narration);
    utter.rate = Math.max(0.85, Math.min(1.25, wpm / 145));
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(beat.id);
    window.speechSynthesis.speak(utter);
  };

  const toggleSourceOnBeat = (beat: ScriptBeat, srcId: string) => {
    const exists = beat.sourceIds.includes(srcId);
    const next = exists
      ? beat.sourceIds.filter((id) => id !== srcId)
      : [...beat.sourceIds, srcId];
    onUpdateBeat(beat.id, { sourceIds: next });
  };

  const pacingColor =
    metrics.pacingStatus === 'tight'
      ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300'
      : metrics.pacingStatus === 'over'
      ? 'text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300'
      : 'text-amber-800 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300';

  const progressWidth = Math.min(
    100,
    Math.round((metrics.totalWords / Math.max(1, metrics.targetWords)) * 100)
  );

  return (
    <div className="space-y-4">
      {/* Global Pacing Bar */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Tight 6-Beat Video Script Structure
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Budgeted at {durationSec}s · {wpm} WPM ({metrics.targetWords} target words)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pacingColor}`}>
              {metrics.pacingStatus === 'tight'
                ? 'Tight & On Budget'
                : metrics.pacingStatus === 'over'
                ? `Over Budget (+${metrics.variancePct}%)`
                : `Under Budget (${metrics.variancePct}%)`}
            </span>
            {metrics.pacingStatus === 'over' && (
              <button
                type="button"
                onClick={onTightenAll}
                className="btn-secondary !px-3 !py-1.5 !text-xs"
              >
                <Scissors className="h-3.5 w-3.5" />
                Auto-Tighten All
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                metrics.pacingStatus === 'over'
                  ? 'bg-rose-500'
                  : metrics.pacingStatus === 'under'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>
          <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                {metrics.totalWords}
              </strong>{' '}
              / {metrics.targetWords} words
            </span>
            <span>
              Est. runtime:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {metrics.estimatedSeconds}s
              </strong>{' '}
              · Reading Grade{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {metrics.readabilityGrade}
              </strong>{' '}
              ({metrics.readingLevelLabel})
            </span>
          </div>
        </div>
      </div>

      {/* Beats */}
      <div className="space-y-3">
        {beats.map((beat, index) => {
          const words = countWords(beat.narration);
          const target = beatTargetWords(beat, durationSec, wpm);
          const sec = estimateBeatSeconds(beat.narration, wpm);
          const over = words > Math.round(target * 1.25);
          const pct = Math.min(100, Math.round((words / Math.max(1, target)) * 100));
          const claimInfo = CLAIM_META[beat.claimStatus];
          const showVisuals = expandedVisuals[beat.id] ?? true;

          return (
            <article key={beat.id} className="card overflow-hidden">
              {/* Beat header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {beat.label}
                    </h4>
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                      {beat.targetPct}% · ~{sec}s
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        over
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {words}/{target}w
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {beat.purpose}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="sr-only" htmlFor={`claim-${beat.id}`}>
                    Claim status for {beat.label}
                  </label>
                  <select
                    id={`claim-${beat.id}`}
                    value={beat.claimStatus}
                    onChange={(e) =>
                      onUpdateBeat(beat.id, {
                        claimStatus: e.target.value as ClaimStatus,
                      })
                    }
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${claimInfo.badgeClass}`}
                  >
                    <option value="verified">Verified Fact</option>
                    <option value="analogy">Analogy / Framing</option>
                    <option value="assumption">Example / Assumption</option>
                    <option value="needs-check">Needs Check</option>
                  </select>

                  {over && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBeat(beat.id, {
                          narration: tightenBeatText(beat.narration, target),
                        })
                      }
                      title="Tighten this beat to target word count"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                    >
                      <Scissors className="h-3 w-3" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleSpeak(beat)}
                    aria-label={
                      speakingId === beat.id
                        ? `Stop reading ${beat.label}`
                        : `Read ${beat.label} aloud`
                    }
                    title="Read aloud"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {speakingId === beat.id ? (
                      <VolumeX className="h-3.5 w-3.5 text-brand-600" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onMoveBeat(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${beat.label} up`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveBeat(index, 1)}
                    disabled={index === beats.length - 1}
                    aria-label={`Move ${beat.label} down`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Tiny word meter */}
              <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full transition-all ${
                    over ? 'bg-rose-500' : 'bg-brand-500/80'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="space-y-3 p-4">
                <label className="block">
                  <span className="label-xs mb-1 block">Spoken Narration</span>
                  <textarea
                    rows={3}
                    value={beat.narration}
                    onChange={(e) =>
                      onUpdateBeat(beat.id, { narration: e.target.value })
                    }
                    placeholder="Write tight, natural spoken lines..."
                    className="input-base leading-relaxed"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedVisuals((prev) => ({
                        ...prev,
                        [beat.id]: !showVisuals,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {showVisuals ? 'Hide Storyboard & A11y' : 'Show Storyboard & A11y'}
                  </button>

                  {sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      {sources.map((src, sIdx) => {
                        const linked = beat.sourceIds.includes(src.id);
                        return (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() => toggleSourceOnBeat(beat, src.id)}
                            title={src.title}
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition ${
                              linked
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            [S{sIdx + 1}]
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {showVisuals && (
                  <div className="grid gap-2.5 rounded-xl bg-slate-50/80 p-3 dark:bg-slate-950/50 md:grid-cols-3">
                    <label className="block">
                      <span className="label-xs mb-1 block">On-Screen Headline</span>
                      <input
                        type="text"
                        value={beat.onScreenText}
                        onChange={(e) =>
                          onUpdateBeat(beat.id, { onScreenText: e.target.value })
                        }
                        placeholder="Short visual punchline"
                        className="input-base !py-1.5 !text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="label-xs mb-1 block">Video Visual Cue</span>
                      <input
                        type="text"
                        value={beat.visualCue}
                        onChange={(e) =>
                          onUpdateBeat(beat.id, { visualCue: e.target.value })
                        }
                        placeholder="Describe animation/shot..."
                        className="input-base !py-1.5 !text-xs"
                      />
                    </label>
                    <label className="block">
                      <span className="label-xs mb-1 block">
                        Alt-Text (Accessibility)
                      </span>
                      <input
                        type="text"
                        value={beat.altText}
                        onChange={(e) =>
                          onUpdateBeat(beat.id, { altText: e.target.value })
                        }
                        placeholder="Screen-reader description..."
                        className="input-base !py-1.5 !text-xs"
                      />
                    </label>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
