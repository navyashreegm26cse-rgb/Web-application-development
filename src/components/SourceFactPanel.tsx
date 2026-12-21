import { FormEvent, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import {
  ExplainerProject,
  SourceItem,
  SourceTier,
  StrictnessMode,
} from '../types/explainer';

interface SourceFactPanelProps {
  project: ExplainerProject;
  onChangeStrictness: (mode: StrictnessMode) => void;
  onAddSource: (item: Omit<SourceItem, 'id'>) => void;
  onToggleVerify: (id: string) => void;
  onDeleteSource: (id: string) => void;
  onUpdateReferenceNotes: (notes: string) => void;
}

const STRICTNESS_OPTIONS: { id: StrictnessMode; label: string; desc: string }[] = [
  {
    id: 'strict',
    label: 'Strict Grounding',
    desc: 'Requires ≥1 verified source and zero “Needs Check” beats before publishing.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    desc: 'Allows analogies & illustrative examples while flagging technical claims.',
  },
  {
    id: 'exploratory',
    label: 'Exploratory Draft',
    desc: 'Brainstorming mode for early scripts; warnings only, no hard blocks.',
  },
];

const TIER_LABELS: Record<SourceTier, string> = {
  primary: 'Primary Paper',
  docs: 'Official Docs',
  'peer-reviewed': 'Peer-Reviewed',
  secondary: 'Secondary Explainer',
  note: 'Internal Note',
};

export function SourceFactPanel({
  project,
  onChangeStrictness,
  onAddSource,
  onToggleVerify,
  onDeleteSource,
  onUpdateReferenceNotes,
}: SourceFactPanelProps) {
  const [title, setTitle] = useState('');
  const [authorOrOrg, setAuthorOrOrg] = useState('');
  const [url, setUrl] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [tier, setTier] = useState<SourceTier>('docs');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setFormError('Please provide a source title.');
      return;
    }
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
      setFormError('URL must start with http:// or https:// (or leave blank).');
      return;
    }
    setFormError('');
    onAddSource({
      title: title.trim(),
      authorOrOrg: authorOrOrg.trim() || 'Unspecified',
      url: url.trim(),
      year: year.trim() || 'n.d.',
      tier,
      verified: false,
      notes: notes.trim(),
    });
    setTitle('');
    setAuthorOrOrg('');
    setUrl('');
    setNotes('');
  };

  const verifiedSources = project.sources.filter((s) => s.verified).length;
  const counts = project.beats.reduce(
    (acc, b) => {
      acc[b.claimStatus] = (acc[b.claimStatus] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="space-y-4">
      {/* Strictness control */}
      <section className="card p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <div>
            <h3 className="font-display text-base font-bold">
              Source & Fact Controls
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set verification strictness and attach citations directly to script beats.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {STRICTNESS_OPTIONS.map((opt) => {
            const active = project.strictness === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeStrictness(opt.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30 dark:bg-brand-950/40'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {opt.label}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Claim summary strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="card-muted p-3">
            <p className="label-xs">Verified Sources</p>
            <p className="mt-1 font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {verifiedSources} / {project.sources.length}
            </p>
          </div>
          <div className="card-muted p-3">
            <p className="label-xs">Verified Beats</p>
            <p className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
              {counts.verified || 0}
            </p>
          </div>
          <div className="card-muted p-3">
            <p className="label-xs">Analogies / Examples</p>
            <p className="mt-1 font-display text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {(counts.analogy || 0) + (counts.assumption || 0)}
            </p>
          </div>
          <div className="card-muted p-3">
            <p className="label-xs">Needs Fact-Check</p>
            <p
              className={`mt-1 font-display text-xl font-extrabold ${
                (counts['needs-check'] || 0) > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {counts['needs-check'] || 0}
            </p>
          </div>
        </div>
      </section>

      {/* Sources list */}
      <section className="card p-5">
        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
          Citation Library
        </h4>
        <div className="mt-3 space-y-2.5">
          {project.sources.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No sources attached yet. Add a primary paper, official documentation, or verified note below.
            </p>
          ) : (
            project.sources.map((src, idx) => (
              <div
                key={src.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      S{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {src.title}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {TIER_LABELS[src.tier]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {src.authorOrOrg} · {src.year}
                    {src.notes ? ` — ${src.notes}` : ''}
                  </p>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:underline dark:text-brand-400"
                    >
                      {src.url}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleVerify(src.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      src.verified
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {src.verified ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" /> Mark Verified
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSource(src.id)}
                    aria-label={`Remove source ${src.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add source form */}
        <form onSubmit={handleAdd} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50" noValidate>
          <p className="label-xs">Add Grounding Source</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Attention Is All You Need)"
              className="input-base !text-xs"
            />
            <input
              type="text"
              value={authorOrOrg}
              onChange={(e) => setAuthorOrOrg(e.target.value)}
              placeholder="Author / Organization"
              className="input-base !text-xs"
            />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://arxiv.org/abs/..."
              className="input-base !text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as SourceTier)}
                className="input-base !text-xs"
              >
                {Object.entries(TIER_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className="input-base !text-xs"
              />
            </div>
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Brief claim note (what fact does this source verify?)"
            className="input-base !text-xs"
          />
          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
          <button type="submit" className="btn-primary !py-1.5 !text-xs">
            <Plus className="h-3.5 w-3.5" />
            Add Source
          </button>
        </form>
      </section>

      {/* Reference notes grounding box */}
      <section className="card p-5">
        <div className="mb-2 flex items-center gap-2">
          <FileText className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h4 className="font-display text-sm font-bold">
            Reference Notes & Fact-Check Scratchpad
          </h4>
        </div>
        <textarea
          rows={4}
          value={project.scope.referenceNotes}
          onChange={(e) => onUpdateReferenceNotes(e.target.value)}
          placeholder="Paste verified excerpts, product docs, or benchmark numbers here to ground live AI generation and manual review..."
          className="input-base text-xs leading-relaxed"
        />
      </section>
    </div>
  );
}
