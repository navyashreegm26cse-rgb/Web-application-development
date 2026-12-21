import {
  Play,
  Sun,
  Moon,
  Sparkles,
  PanelLeft,
  Accessibility,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AccessibilitySettings, ExplainerProject, WorkflowState } from '../types/explainer';
import { WORKFLOW_STATES } from '../data/presets';

interface HeaderProps {
  project: ExplainerProject;
  readinessPct: number;
  passedCount: number;
  totalChecks: number;
  a11y: AccessibilitySettings;
  liveApiEnabled: boolean;
  onToggleSidebar: () => void;
  onOpenPreview: () => void;
  onOpenA11yTab: () => void;
  onToggleDark: () => void;
  onChangeState: (state: WorkflowState) => void;
  onNewProject: () => void;
}

export function Header({
  project,
  readinessPct,
  passedCount,
  totalChecks,
  a11y,
  liveApiEnabled,
  onToggleSidebar,
  onOpenPreview,
  onOpenA11yTab,
  onToggleDark,
  onChangeState,
  onNewProject,
}: HeaderProps) {
  const ready = readinessPct >= 85;
  const appName = (import.meta.env.VITE_APP_NAME as string) || 'ClarityAI Studio';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85 hc-border">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle scope and projects sidebar"
            className="btn-secondary !p-2 lg:hidden"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white shadow-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base">
                {appName}
              </h1>
              <span
                className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 sm:inline-flex"
                title={
                  liveApiEnabled
                    ? 'Connected to live AI endpoint configured via .env'
                    : 'Running built-in offline Explainer Engine (no API key needed)'
                }
              >
                {liveApiEnabled ? 'Live AI Mode' : 'Local Engine'}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {project.topic}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Workflow state selector */}
          <label className="hidden items-center gap-1.5 sm:flex">
            <span className="sr-only">Project workflow state</span>
            <select
              value={project.state}
              onChange={(e) => onChangeState(e.target.value as WorkflowState)}
              aria-label="Project workflow state"
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 hc-border"
            >
              {WORKFLOW_STATES.map((st) => (
                <option key={st.id} value={st.id}>
                  State: {st.label}
                </option>
              ))}
            </select>
          </label>

          {/* Readiness pill */}
          <div
            className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold md:flex ${
              ready
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
            title={`${passedCount} of ${totalChecks} quality checks passed`}
          >
            {ready ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5" />
            )}
            <span>{readinessPct}% Ready</span>
          </div>

          <button
            type="button"
            onClick={onNewProject}
            className="btn-secondary hidden !px-3 !py-1.5 !text-xs sm:inline-flex"
            title="Start a fresh blank explainer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New
          </button>

          <button
            type="button"
            onClick={onOpenA11yTab}
            aria-label="Accessibility and format controls"
            className="btn-secondary !p-2"
            title="Accessibility & Formats"
          >
            <Accessibility className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={a11y.darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            className="btn-secondary !p-2"
            title={a11y.darkMode ? 'Light mode' : 'Dark mode'}
          >
            {a11y.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenPreview}
            className="btn-primary !px-3.5 !py-2 !text-xs sm:!text-sm"
            title="Launch interactive Video Explainer Preview (Space / Ctrl+P)"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Play Explainer</span>
          </button>
        </div>
      </div>
    </header>
  );
}
