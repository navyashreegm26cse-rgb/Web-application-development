import { FormEvent, useState } from 'react';
import {
  Sparkles,
  Plus,
  X,
  Trash2,
  FolderOpen,
  Clock,
  SlidersHorizontal,
  Users,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  AUDIENCES,
  CATEGORIES,
  CURATED_TOPICS,
  DURATION_OPTIONS,
  TONES,
} from '../data/presets';
import {
  AudienceId,
  ExplainerProject,
  ReadinessCheck,
  ToneId,
  TopicCategory,
} from '../types/explainer';

interface TopicSidebarProps {
  project: ExplainerProject;
  projects: ExplainerProject[];
  checks: ReadinessCheck[];
  isGenerating: boolean;
  onGenerateTopic: (topic: string, category: TopicCategory) => void;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onUpdateAudience: (audience: AudienceId) => void;
  onUpdateScope: (patch: Partial<ExplainerProject['scope']>) => void;
  onUpdateTopicMeta: (topic: string, subtitle: string) => void;
}

function TagEditor({
  label,
  tags,
  placeholder,
  tone,
  onChange,
}: {
  label: string;
  tags: string[];
  placeholder: string;
  tone: 'emerald' | 'rose' | 'slate';
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const val = draft.trim();
    if (!val || tags.includes(val)) return;
    onChange([...tags, val]);
    setDraft('');
  };

  const pillClass =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
      : tone === 'rose'
      ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
      : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="label-xs">{label}</span>
        <span className="text-[10px] text-slate-400">{tags.length}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-medium ${pillClass}`}
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              aria-label={`Remove ${tag}`}
              className="opacity-65 hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="input-base !py-1.5 !text-xs"
        />
        <button
          type="button"
          onClick={add}
          aria-label={`Add ${label}`}
          className="btn-secondary !px-2.5 !py-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function TopicSidebar({
  project,
  projects,
  checks,
  isGenerating,
  onGenerateTopic,
  onSelectProject,
  onDeleteProject,
  onUpdateAudience,
  onUpdateScope,
  onUpdateTopicMeta,
}: TopicSidebarProps) {
  const [topicInput, setTopicInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = topicInput.trim();
    if (cleaned.length < 3) {
      setError('Enter an AI topic (at least 3 characters).');
      return;
    }
    setError('');
    onGenerateTopic(cleaned, project.scope.category);
    setTopicInput('');
  };

  return (
    <aside className="flex flex-col gap-4" aria-label="Topic, audience, and scope controls">
      {/* Generate new explainer */}
      <section className="card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h2 className="font-display text-sm font-bold">Generate Explainer</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <label className="block">
            <span className="sr-only">AI topic to explain</span>
            <input
              type="text"
              value={topicInput}
              onChange={(e) => {
                setTopicInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Diffusion Models, LoRA, AI Agents..."
              className="input-base"
              aria-invalid={Boolean(error)}
            />
          </label>
          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isGenerating}
            className="btn-primary w-full"
          >
            <Sparkles className="h-4 w-4" />
            {isGenerating ? 'Building Script...' : 'Build Tight Explainer'}
          </button>
        </form>

        <div className="mt-3">
          <p className="label-xs mb-1.5">Curated AI Library</p>
          <div className="flex flex-wrap gap-1.5">
            {CURATED_TOPICS.map((t) => {
              const active = project.topic === t.topic;
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => onGenerateTopic(t.topic, t.category)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {t.topic.split(' (')[0].split(' & ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Audience & Video Budget */}
      <section className="card space-y-3 p-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h2 className="font-display text-sm font-bold">Audience & Video Pace</h2>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {AUDIENCES.map((aud) => {
            const selected = project.audience === aud.id;
            return (
              <button
                key={aud.id}
                type="button"
                onClick={() => onUpdateAudience(aud.id)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30 dark:bg-brand-950/40'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {aud.label}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {aud.recommendedDurationSec}s rec.
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {aud.vocabularyLevel}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <label className="block">
            <span className="label-xs mb-1 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Duration
            </span>
            <select
              value={project.scope.durationSec}
              onChange={(e) =>
                onUpdateScope({ durationSec: Number(e.target.value) })
              }
              className="input-base !py-1.5 !text-xs"
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="label-xs mb-1 block">Tone</span>
            <select
              value={project.scope.tone}
              onChange={(e) =>
                onUpdateScope({ tone: e.target.value as ToneId })
              }
              className="input-base !py-1.5 !text-xs"
            >
              {TONES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="label-xs">Speaking Rate</span>
            <span className="font-mono text-[11px] font-semibold text-brand-600 dark:text-brand-400">
              {project.scope.wpm} WPM
            </span>
          </div>
          <input
            type="range"
            min={110}
            max={175}
            step={5}
            value={project.scope.wpm}
            onChange={(e) => onUpdateScope({ wpm: Number(e.target.value) })}
            aria-label="Speaking rate in words per minute"
            className="w-full accent-brand-600"
          />
        </div>
      </section>

      {/* Scope & State Inputs */}
      <section className="card space-y-3 p-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h2 className="font-display text-sm font-bold">Scope & State Inputs</h2>
        </div>

        <label className="block">
          <span className="label-xs mb-1 block">Topic Title</span>
          <input
            type="text"
            value={project.topic}
            onChange={(e) => onUpdateTopicMeta(e.target.value, project.subtitle)}
            className="input-base !py-1.5 !text-xs"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="label-xs mb-1 block">Category</span>
            <select
              value={project.scope.category}
              onChange={(e) =>
                onUpdateScope({ category: e.target.value as TopicCategory })
              }
              className="input-base !py-1.5 !text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex items-center justify-between">
              <span className="label-xs">Depth</span>
              <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {project.scope.depthLevel}/5
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={project.scope.depthLevel}
              onChange={(e) =>
                onUpdateScope({ depthLevel: Number(e.target.value) })
              }
              aria-label="Technical depth level from 1 to 5"
              className="mt-2 w-full accent-brand-600"
            />
          </div>
        </div>

        <TagEditor
          label="In Scope"
          tags={project.scope.inScope}
          placeholder="Add covered concept..."
          tone="emerald"
          onChange={(inScope) => onUpdateScope({ inScope })}
        />

        <TagEditor
          label="Out of Scope"
          tags={project.scope.outOfScope}
          placeholder="Add excluded tangent..."
          tone="rose"
          onChange={(outOfScope) => onUpdateScope({ outOfScope })}
        />

        <TagEditor
          label="Prerequisites"
          tags={project.scope.prerequisites}
          placeholder="Add assumed knowledge..."
          tone="slate"
          onChange={(prerequisites) => onUpdateScope({ prerequisites })}
        />
      </section>

      {/* Live Readiness Checklist */}
      <section className="card space-y-2 p-4">
        <h2 className="font-display text-sm font-bold">Readiness Gate</h2>
        <ul className="space-y-1.5">
          {checks.map((c) => (
            <li
              key={c.id}
              className="flex items-start gap-2 rounded-lg px-1.5 py-1 text-xs"
            >
              {c.passed ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
              ) : (
                <AlertTriangle
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    c.severity === 'error' ? 'text-rose-500' : 'text-amber-500'
                  }`}
                />
              )}
              <div>
                <p
                  className={
                    c.passed
                      ? 'font-medium text-slate-700 dark:text-slate-200'
                      : 'font-semibold text-slate-900 dark:text-white'
                  }
                >
                  {c.label}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {c.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Saved Projects */}
      <section className="card space-y-2 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <FolderOpen className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h2 className="font-display text-sm font-bold">Saved Drafts</h2>
          </div>
          <span className="text-[11px] text-slate-400">{projects.length}</span>
        </div>
        <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
          {projects.map((p) => {
            const active = p.id === project.id;
            return (
              <div
                key={p.id}
                className={`group flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
                  active
                    ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/40'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(p.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {p.topic}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {p.state} · {p.scope.durationSec}s · {p.audience}
                  </p>
                </button>
                {projects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteProject(p.id)}
                    aria-label={`Delete ${p.topic}`}
                    className="rounded-lg p-1 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
