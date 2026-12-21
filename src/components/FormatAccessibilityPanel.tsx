import { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Accessibility,
  FileCode2,
  Captions,
  Presentation,
  MessageSquareText,
  Mic,
  FileJson,
} from 'lucide-react';
import {
  AccessibilitySettings,
  ExplainerProject,
  OutputFormat,
  ScriptMetrics,
} from '../types/explainer';
import { downloadTextFile, formatOutput } from '../utils/exporters';

interface FormatAccessibilityPanelProps {
  project: ExplainerProject;
  metrics: ScriptMetrics;
  a11y: AccessibilitySettings;
  onUpdateA11y: (patch: Partial<AccessibilitySettings>) => void;
  onNotify: (text: string) => void;
}

const FORMATS: {
  id: OutputFormat;
  label: string;
  ext: string;
  mime: string;
  Icon: typeof FileCode2;
}[] = [
  { id: 'storyboard', label: 'Video Storyboard (MD)', ext: 'md', mime: 'text/markdown', Icon: FileCode2 },
  { id: 'slides', label: 'Slide Deck Outline', ext: 'txt', mime: 'text/plain', Icon: Presentation },
  { id: 'thread', label: 'Short Thread', ext: 'txt', mime: 'text/plain', Icon: MessageSquareText },
  { id: 'voiceover', label: 'Voiceover Script', ext: 'txt', mime: 'text/plain', Icon: Mic },
  { id: 'srt', label: 'SRT Captions', ext: 'srt', mime: 'application/x-subrip', Icon: Captions },
  { id: 'json', label: 'Project JSON', ext: 'json', mime: 'application/json', Icon: FileJson },
];

export function FormatAccessibilityPanel({
  project,
  metrics,
  a11y,
  onUpdateA11y,
  onNotify,
}: FormatAccessibilityPanelProps) {
  const [format, setFormat] = useState<OutputFormat>('storyboard');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => formatOutput(project, format), [project, format]);
  const activeMeta = FORMATS.find((f) => f.id === format)!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      onNotify(`Copied ${activeMeta.label} to clipboard.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Clipboard unavailable — select text to copy manually.');
    }
  };

  const handleDownload = () => {
    const slug = project.topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'explainer';
    downloadTextFile(`${slug}-${format}.${activeMeta.ext}`, output, activeMeta.mime);
    onNotify(`Downloaded ${slug}-${format}.${activeMeta.ext}`);
  };

  return (
    <div className="space-y-4">
      {/* Accessibility Controls */}
      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Accessibility className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <div>
              <h3 className="font-display text-base font-bold">
                Format & Accessibility Controls
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize viewing comfort, inclusive captioning, and reading clarity across the entire studio.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Alt-Text: {metrics.altTextCoveragePct}%
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              Grade {metrics.readabilityGrade}
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              key: 'highContrast' as const,
              title: 'High-Contrast Mode',
              desc: 'Stronger borders, pure contrast polarity, bold focus rings.',
              checked: a11y.highContrast,
            },
            {
              key: 'dyslexiaFriendly' as const,
              title: 'Wide Reading Spacing',
              desc: 'Extra letter, word, and line spacing for easier scanning.',
              checked: a11y.dyslexiaFriendly,
            },
            {
              key: 'reducedMotion' as const,
              title: 'Reduced Motion',
              desc: 'Disables non-essential animations across previews and UI.',
              checked: a11y.reducedMotion,
            },
            {
              key: 'alwaysShowCaptions' as const,
              title: 'Always Show Captions',
              desc: 'Pins high-legibility subtitles inside the Video Player.',
              checked: a11y.alwaysShowCaptions,
            },
            {
              key: 'plainLanguage' as const,
              title: 'Plain Language Hint',
              desc: 'Simplifies jargon automatically on new script generation.',
              checked: a11y.plainLanguage,
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
            >
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => onUpdateA11y({ [item.key]: e.target.checked })}
                className="mt-1 h-4 w-4 rounded accent-brand-600"
              />
            </label>
          ))}

          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Interface Font Scale
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Scales every label, script beat, and caption.
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1">
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateA11y({ fontScale: sz })}
                  className={`rounded-lg border py-1 text-xs font-semibold uppercase transition ${
                    a11y.fontScale === sz
                      ? 'border-brand-500 bg-brand-600 text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Format Exporter */}
      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Multi-Format Output Export
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              One tight script compiled into video, slides, social thread, voiceover, captions, or JSON.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={handleCopy} className="btn-secondary !py-1.5 !text-xs">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" onClick={handleDownload} className="btn-primary !py-1.5 !text-xs">
              <Download className="h-3.5 w-3.5" />
              Download .{activeMeta.ext}
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Export format">
          {FORMATS.map(({ id, label, Icon }) => {
            const active = format === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFormat(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-brand-500 bg-brand-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        <pre className="max-h-[420px] overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800">
          {output}
        </pre>
      </section>
    </div>
  );
}
