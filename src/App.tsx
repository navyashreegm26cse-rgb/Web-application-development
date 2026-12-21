import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Compass,
  ShieldCheck,
  Share2,
  Clock,
  BookOpen,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Header } from './components/Header';
import { TopicSidebar } from './components/TopicSidebar';
import { CorePrincipleCard } from './components/CorePrincipleCard';
import { ScriptBuilder } from './components/ScriptBuilder';
import { MethodFitPanel } from './components/MethodFitPanel';
import { SourceFactPanel } from './components/SourceFactPanel';
import { FormatAccessibilityPanel } from './components/FormatAccessibilityPanel';
import { VideoPreviewModal } from './components/VideoPreviewModal';
import { Toast, ToastMessage } from './components/Toast';
import { evaluateMethodFit } from './data/methodFit';
import { AUDIENCES, METHODS } from './data/presets';
import {
  AccessibilitySettings,
  AudienceId,
  CorePrinciple,
  ExplainerProject,
  MethodId,
  ScriptBeat,
  SourceItem,
  TopicCategory,
  WorkflowState,
  WorkspaceTab,
} from './types/explainer';
import {
  beatTargetWords,
  computeMetrics,
  computeReadiness,
  createStarterProject,
  generateExplainerProject,
  hasLiveApiConfig,
  tightenBeatText,
} from './utils/engine';
import {
  loadAccessibility,
  loadActiveProjectId,
  loadProjects,
  saveAccessibility,
  saveActiveProjectId,
  saveProjects,
} from './utils/storage';

const TABS: { id: WorkspaceTab; label: string; Icon: typeof FileText }[] = [
  { id: 'script', label: 'Tight Script & Video', Icon: FileText },
  { id: 'method', label: 'Method Fit', Icon: Compass },
  { id: 'sources', label: 'Sources & Facts', Icon: ShieldCheck },
  { id: 'export', label: 'Format & Accessibility', Icon: Share2 },
];

export default function App() {
  const [projects, setProjects] = useState<ExplainerProject[]>(() => {
    const loaded = loadProjects();
    return loaded.length > 0 ? loaded : [createStarterProject()];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const saved = loadActiveProjectId();
    const initial = loadProjects();
    if (saved && initial.some((p) => p.id === saved)) return saved;
    return initial[0]?.id || '';
  });

  const [a11y, setA11y] = useState<AccessibilitySettings>(() => loadAccessibility());
  const [tab, setTab] = useState<WorkspaceTab>('script');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const liveApiEnabled = useMemo(() => hasLiveApiConfig(), []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeId) ?? projects[0],
    [projects, activeId]
  );

  // Persist projects & active ID
  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    if (activeProject?.id) saveActiveProjectId(activeProject.id);
  }, [activeProject?.id]);

  // Apply Accessibility & Theme classes onto <html>
  useEffect(() => {
    saveAccessibility(a11y);
    const root = document.documentElement;
    root.classList.toggle('dark', a11y.darkMode);
    root.classList.toggle('high-contrast', a11y.highContrast);
    root.classList.toggle('dyslexia-mode', a11y.dyslexiaFriendly);
    root.classList.toggle('reduced-motion', a11y.reducedMotion);
    root.classList.remove('font-sm', 'font-md', 'font-lg', 'font-xl');
    root.classList.add(`font-${a11y.fontScale}`);
  }, [a11y]);

  const notify = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: Date.now().toString(), type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.text === text ? null : curr));
    }, 3200);
  }, []);

  const updateProject = useCallback(
    (updater: (prev: ExplainerProject) => ExplainerProject) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id
            ? { ...updater(p), updatedAt: new Date().toISOString() }
            : p
        )
      );
    },
    [activeProject.id]
  );

  const metrics = useMemo(() => computeMetrics(activeProject), [activeProject]);
  const checks = useMemo(
    () => computeReadiness(activeProject, metrics),
    [activeProject, metrics]
  );
  const passedCount = checks.filter((c) => c.passed).length;
  const readinessPct = Math.round((passedCount / Math.max(1, checks.length)) * 100);

  const methodFitResults = useMemo(
    () =>
      evaluateMethodFit(
        activeProject.audience,
        activeProject.scope.category,
        activeProject.scope.durationSec,
        activeProject.scope.depthLevel
      ),
    [
      activeProject.audience,
      activeProject.scope.category,
      activeProject.scope.durationSec,
      activeProject.scope.depthLevel,
    ]
  );

  const handleGenerateTopic = async (topic: string, category: TopicCategory) => {
    setIsGenerating(true);
    try {
      const next = await generateExplainerProject({
        topic,
        audience: activeProject.audience,
        method: activeProject.method,
        category,
        durationSec: activeProject.scope.durationSec,
        tone: activeProject.scope.tone,
        referenceNotes: '',
      });
      setProjects((prev) => [next, ...prev]);
      setActiveId(next.id);
      setTab('script');
      setMobileSidebarOpen(false);
      notify(
        next.generationSource === 'live-api'
          ? `Generated live AI explainer for “${next.topic}”.`
          : next.generationSource === 'curated'
          ? `Loaded curated explainer for “${next.topic}”.`
          : `Drafted structured explainer for “${next.topic}” — review & attach sources.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewBlank = () => {
    const fresh = createStarterProject();
    setProjects((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setTab('script');
    notify('Created a fresh explainer draft.', 'info');
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== id);
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
    notify('Deleted draft.', 'info');
  };

  const handleUpdateAudience = (audience: AudienceId) => {
    const aud = AUDIENCES.find((a) => a.id === audience)!;
    updateProject((p) => ({
      ...p,
      audience,
      scope: {
        ...p.scope,
        wpm: audience === 'beginner' ? 130 : audience === 'engineer' ? 150 : 140,
      },
    }));
    notify(`Audience set to ${aud.label}. Check Method Fit for recommendations.`, 'info');
  };

  const handleApplyMethod = async (method: MethodId, regenerateScript: boolean) => {
    const label = METHODS.find((m) => m.id === method)?.label ?? method;
    if (!regenerateScript) {
      updateProject((p) => ({ ...p, method }));
      notify(`Method switched to ${label}.`);
      return;
    }
    setIsGenerating(true);
    try {
      const rebuilt = await generateExplainerProject({
        topic: activeProject.topic,
        audience: activeProject.audience,
        method,
        category: activeProject.scope.category,
        durationSec: activeProject.scope.durationSec,
        tone: activeProject.scope.tone,
        referenceNotes: activeProject.scope.referenceNotes,
      });
      updateProject((p) => ({
        ...p,
        method,
        beats: rebuilt.beats,
        subtitle: rebuilt.subtitle,
      }));
      setTab('script');
      notify(`Script adapted to ${label}.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateBeat = (id: string, patch: Partial<ScriptBeat>) => {
    updateProject((p) => ({
      ...p,
      beats: p.beats.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const handleMoveBeat = (index: number, direction: -1 | 1) => {
    updateProject((p) => {
      const next = [...p.beats];
      const target = index + direction;
      if (target < 0 || target >= next.length) return p;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...p, beats: next };
    });
  };

  const handleTightenAll = () => {
    updateProject((p) => ({
      ...p,
      beats: p.beats.map((b) => ({
        ...b,
        narration: tightenBeatText(
          b.narration,
          beatTargetWords(b, p.scope.durationSec, p.scope.wpm)
        ),
      })),
    }));
    notify('Trimmed filler words across beats to fit your video runtime budget.');
  };

  const handleAddSource = (item: Omit<SourceItem, 'id'>) => {
    const newSource: SourceItem = {
      ...item,
      id: `src-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    };
    updateProject((p) => ({ ...p, sources: [...p.sources, newSource] }));
    notify(`Added source “${item.title}”.`);
  };

  const handleToggleVerify = (id: string) => {
    updateProject((p) => ({
      ...p,
      sources: p.sources.map((s) =>
        s.id === id ? { ...s, verified: !s.verified } : s
      ),
    }));
  };

  const handleDeleteSource = (id: string) => {
    updateProject((p) => ({
      ...p,
      sources: p.sources.filter((s) => s.id !== id),
      beats: p.beats.map((b) => ({
        ...b,
        sourceIds: b.sourceIds.filter((sid) => sid !== id),
      })),
    }));
    notify('Removed source and unlinked citations.', 'info');
  };

  const activeAudience = AUDIENCES.find((a) => a.id === activeProject.audience)!;
  const activeMethodFit = methodFitResults.find(
    (m) => m.method.id === activeProject.method
  )!;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a href="#main-workspace" className="sr-only sr-only-focusable">
        Skip to explainer workspace
      </a>

      <Header
        project={activeProject}
        readinessPct={readinessPct}
        passedCount={passedCount}
        totalChecks={checks.length}
        a11y={a11y}
        liveApiEnabled={liveApiEnabled}
        onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
        onOpenPreview={() => setPreviewOpen(true)}
        onOpenA11yTab={() => setTab('export')}
        onToggleDark={() => setA11y((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
        onChangeState={(state: WorkflowState) => updateProject((p) => ({ ...p, state }))}
        onNewProject={handleNewBlank}
      />

      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[330px_minmax(0,1fr)]">
        {/* Sidebar */}
        <div className={`${mobileSidebarOpen ? 'block' : 'hidden'} lg:block`}>
          <TopicSidebar
            project={activeProject}
            projects={projects}
            checks={checks}
            isGenerating={isGenerating}
            onGenerateTopic={handleGenerateTopic}
            onSelectProject={(id) => {
              setActiveId(id);
              setMobileSidebarOpen(false);
            }}
            onDeleteProject={handleDeleteProject}
            onUpdateAudience={handleUpdateAudience}
            onUpdateScope={(patch) =>
              updateProject((p) => ({ ...p, scope: { ...p.scope, ...patch } }))
            }
            onUpdateTopicMeta={(topic, subtitle) =>
              updateProject((p) => ({ ...p, topic, subtitle }))
            }
          />
        </div>

        {/* Main Workspace */}
        <main id="main-workspace" className="min-w-0 space-y-5">
          {/* Compact KPI Strip */}
          <section
            aria-label="Explainer summary metrics"
            className="grid grid-cols-2 gap-3 xl:grid-cols-4"
          >
            <div className="card flex items-center gap-3 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                <Clock className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="label-xs">Video Pace</p>
                <p className="truncate font-display text-sm font-extrabold">
                  {metrics.estimatedSeconds}s / {activeProject.scope.durationSec}s
                </p>
              </div>
            </div>

            <div className="card flex items-center gap-3 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="label-xs">Method Fit</p>
                <p className="truncate font-display text-sm font-extrabold">
                  {activeMethodFit.method.shortLabel} ({activeMethodFit.score}%)
                </p>
              </div>
            </div>

            <div className="card flex items-center gap-3 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <BookOpen className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="label-xs">Sources & Claims</p>
                <p className="truncate font-display text-sm font-extrabold">
                  {activeProject.sources.filter((s) => s.verified).length} ver. ·{' '}
                  {metrics.needsCheckCount} flag
                </p>
              </div>
            </div>

            <div className="card flex items-center gap-3 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="label-xs">Audience / A11y</p>
                <p className="truncate font-display text-sm font-extrabold">
                  {activeAudience.shortLabel} · Gr {metrics.readabilityGrade}
                </p>
              </div>
            </div>
          </section>

          {/* Core Principle always visible */}
          <CorePrincipleCard
            principle={activeProject.corePrinciple}
            onChange={(corePrinciple: CorePrinciple) =>
              updateProject((p) => ({ ...p, corePrinciple }))
            }
          />

          {/* Tab Navigation */}
          <nav
            role="tablist"
            aria-label="Workspace sections"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 hc-border"
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
                    active
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {id === 'sources' && metrics.needsCheckCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                      }`}
                    >
                      {metrics.needsCheckCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Tab Body */}
          {tab === 'script' && (
            <ScriptBuilder
              beats={activeProject.beats}
              sources={activeProject.sources}
              durationSec={activeProject.scope.durationSec}
              wpm={activeProject.scope.wpm}
              metrics={metrics}
              onUpdateBeat={handleUpdateBeat}
              onMoveBeat={handleMoveBeat}
              onTightenAll={handleTightenAll}
            />
          )}

          {tab === 'method' && (
            <MethodFitPanel
              selectedMethod={activeProject.method}
              results={methodFitResults}
              onApplyMethod={handleApplyMethod}
            />
          )}

          {tab === 'sources' && (
            <SourceFactPanel
              project={activeProject}
              onChangeStrictness={(strictness) =>
                updateProject((p) => ({ ...p, strictness }))
              }
              onAddSource={handleAddSource}
              onToggleVerify={handleToggleVerify}
              onDeleteSource={handleDeleteSource}
              onUpdateReferenceNotes={(referenceNotes) =>
                updateProject((p) => ({
                  ...p,
                  scope: { ...p.scope, referenceNotes },
                }))
              }
            />
          )}

          {tab === 'export' && (
            <FormatAccessibilityPanel
              project={activeProject}
              metrics={metrics}
              a11y={a11y}
              onUpdateA11y={(patch) => setA11y((prev) => ({ ...prev, ...patch }))}
              onNotify={(text) => notify(text)}
            />
          )}
        </main>
      </div>

      {previewOpen && (
        <VideoPreviewModal
          project={activeProject}
          alwaysShowCaptions={a11y.alwaysShowCaptions}
          onClose={() => setPreviewOpen(false)}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
