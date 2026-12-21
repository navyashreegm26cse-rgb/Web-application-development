import {
  AUDIENCES,
  BEAT_BLUEPRINT,
  CURATED_TOPICS,
  CuratedTopic,
  METHODS,
} from '../data/presets';
import {
  AudienceId,
  BeatKey,
  ClaimStatus,
  ExplainerProject,
  MethodId,
  ReadinessCheck,
  ScriptBeat,
  ScriptMetrics,
  SourceItem,
  ToneId,
  TopicCategory,
} from '../types/explainer';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

export function calculateReadabilityGrade(text: string): number {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 10) return 6;
  const sentences = Math.max(1, text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
  const grade = 0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59;
  return Math.max(3, Math.min(18, Math.round(grade * 10) / 10));
}

export function getReadingLevelLabel(grade: number): string {
  if (grade <= 6.5) return 'Very Accessible (Elem)';
  if (grade <= 9.0) return 'Plain Language (Ideal)';
  if (grade <= 11.5) return 'Standard Explainer';
  if (grade <= 13.5) return 'College / Technical';
  return 'Dense — Simplify';
}

export function beatTargetWords(beat: Pick<ScriptBeat, 'targetPct'>, durationSec: number, wpm: number): number {
  const totalTarget = Math.round((durationSec / 60) * wpm);
  return Math.max(8, Math.round((beat.targetPct / 100) * totalTarget));
}

export function estimateBeatSeconds(narration: string, wpm: number): number {
  const words = countWords(narration);
  if (words === 0) return 0;
  return Math.max(2, Math.round((words / Math.max(80, wpm)) * 60));
}

export function computeMetrics(project: ExplainerProject): ScriptMetrics {
  const fullText = project.beats.map((b) => b.narration).join(' ');
  const totalWords = countWords(fullText);
  const targetWords = Math.round((project.scope.durationSec / 60) * project.scope.wpm);
  const estimatedSeconds = Math.round((totalWords / Math.max(80, project.scope.wpm)) * 60);
  const variancePct =
    targetWords > 0 ? Math.round(((totalWords - targetWords) / targetWords) * 100) : 0;

  let pacingStatus: ScriptMetrics['pacingStatus'] = 'tight';
  if (variancePct > 12) pacingStatus = 'over';
  else if (variancePct < -18) pacingStatus = 'under';

  const readabilityGrade = calculateReadabilityGrade(fullText);
  const readingLevelLabel = getReadingLevelLabel(readabilityGrade);

  const beatsWithAlt = project.beats.filter((b) => b.altText.trim().length >= 8).length;
  const altTextCoveragePct = Math.round((beatsWithAlt / Math.max(1, project.beats.length)) * 100);

  const sourcedBeats = project.beats.filter((b) => b.sourceIds.length > 0).length;
  const sourcedBeatPct = Math.round((sourcedBeats / Math.max(1, project.beats.length)) * 100);

  const verifiedBeatCount = project.beats.filter(
    (b) => b.claimStatus === 'verified' || b.claimStatus === 'analogy'
  ).length;
  const needsCheckCount = project.beats.filter((b) => b.claimStatus === 'needs-check').length;

  return {
    totalWords,
    targetWords,
    estimatedSeconds,
    variancePct,
    pacingStatus,
    readabilityGrade,
    readingLevelLabel,
    altTextCoveragePct,
    sourcedBeatPct,
    verifiedBeatCount,
    needsCheckCount,
  };
}

export function computeReadiness(project: ExplainerProject, metrics: ScriptMetrics): ReadinessCheck[] {
  const verifiedSources = project.sources.filter((s) => s.verified).length;
  const strict = project.strictness === 'strict';
  const checks: ReadinessCheck[] = [
    {
      id: 'core-truth',
      label: 'One-sentence core principle defined',
      category: 'scope',
      passed: project.corePrinciple.oneSentenceTruth.trim().length >= 20,
      detail: 'Keeps every scene anchored to one memorable truth.',
      severity: 'error',
    },
    {
      id: 'scope-bounds',
      label: 'In-scope & out-of-scope boundaries set',
      category: 'scope',
      passed: project.scope.inScope.length >= 1 && project.scope.outOfScope.length >= 1,
      detail: 'Prevents script creep and sets viewer expectations.',
      severity: 'warn',
    },
    {
      id: 'pacing-tight',
      label: `Runtime tight to ${project.scope.durationSec}s budget (±12%)`,
      category: 'script',
      passed: metrics.pacingStatus === 'tight',
      detail: `Currently ${metrics.totalWords} / ${metrics.targetWords} words (${metrics.estimatedSeconds}s).`,
      severity: 'warn',
    },
    {
      id: 'all-beats',
      label: 'All 6 script beats populated',
      category: 'script',
      passed: project.beats.every((b) => countWords(b.narration) >= 6),
      detail: 'Every beat needs narration for a complete narrative arc.',
      severity: 'error',
    },
    {
      id: 'sources-present',
      label: strict ? 'At least 1 verified source attached' : 'Reference source logged',
      category: 'facts',
      passed: strict ? verifiedSources >= 1 : project.sources.length >= 1,
      detail: strict
        ? `Strict mode requires verified citations (${verifiedSources} verified).`
        : `${project.sources.length} source(s) attached to project.`,
      severity: strict ? 'error' : 'warn',
    },
    {
      id: 'claims-checked',
      label: 'No unresolved “Needs Check” claims',
      category: 'facts',
      passed: metrics.needsCheckCount === 0,
      detail:
        metrics.needsCheckCount === 0
          ? 'All claims reviewed.'
          : `${metrics.needsCheckCount} beat(s) still flagged for verification.`,
      severity: strict ? 'error' : 'warn',
    },
    {
      id: 'alt-text',
      label: 'Visual alt-text coverage ≥ 80%',
      category: 'accessibility',
      passed: metrics.altTextCoveragePct >= 80,
      detail: `${metrics.altTextCoveragePct}% of beats include descriptive alt-text.`,
      severity: 'warn',
    },
    {
      id: 'readability',
      label: 'Readability fits target audience',
      category: 'accessibility',
      passed:
        project.audience === 'engineer'
          ? metrics.readabilityGrade <= 15
          : project.audience === 'beginner'
          ? metrics.readabilityGrade <= 9.5
          : metrics.readabilityGrade <= 12,
      detail: `Current Flesch-Kincaid grade: ${metrics.readabilityGrade}.`,
      severity: 'warn',
    },
  ];
  return checks;
}

function adaptForAudienceAndMethod(
  text: string,
  audience: AudienceId,
  tone: ToneId,
  plainLanguage: boolean
): string {
  let out = text;
  if (plainLanguage || audience === 'beginner') {
    out = out
      .replace(/Retrieval-Augmented Generation/g, 'open-book AI lookup (RAG)')
      .replace(/parametric \+ non-parametric/g, 'built-in memory and outside notes')
      .replace(/high-dimensional space/g, 'giant meaning map')
      .replace(/meaning-vectors/g, 'number coordinates')
      .replace(/representation/g, 'picture')
      .replace(/synthesizes/g, 'combines')
      .replace(/fabricate[sd]?/g, 'made up')
      .replace(/plausible/g, 'believable')
      .replace(/quadruples/g, 'jumps four times higher');
  }
  if (tone === 'energetic' && !out.startsWith('Stop')) {
    out = out.replace(/^Ever asked/, 'Quick test: ever asked');
  }
  return out;
}

function buildCuratedProject(
  curated: CuratedTopic,
  audience: AudienceId,
  method: MethodId,
  durationSec: number,
  tone: ToneId
): ExplainerProject {
  const now = new Date().toISOString();
  const sources: SourceItem[] = curated.sources.map((s) => ({
    ...s,
    id: uid('src'),
  }));
  const firstSrcId = sources[0]?.id;

  const audienceMeta = AUDIENCES.find((a) => a.id === audience)!;
  const plain = audience === 'beginner';

  const rawByKey: Record<BeatKey, string> = {
    hook: curated.hook,
    core: curated.core,
    mechanism: curated.mechanism,
    example: curated.example,
    limit: curated.limit,
    takeaway: curated.takeaway,
  };

  // Add subtle method-flavor framing on beat 2 or 3 when user switches away from default
  if (method !== curated.recommendedMethod) {
    const methodObj = METHODS.find((m) => m.id === method)!;
    if (method === 'socratic') {
      rawByKey.hook = `Wait—why should anyone care about ${curated.topic}? Let’s ask the blunt question first. ${curated.hook}`;
    } else if (method === 'compare-contrast') {
      rawByKey.core = `Compare it to the closest alternative: ${curated.mentalModel}. ${curated.core}`;
    } else if (method === 'first-principles') {
      rawByKey.core = `Strip away the hype down to first principles: ${curated.oneSentenceTruth}`;
    } else if (method === 'walkthrough') {
      rawByKey.mechanism = `Trace one input step-by-step: ${curated.mechanism}`;
    } else if (method === 'analogy') {
      rawByKey.core = `Picture ${curated.visualMetaphor.toLowerCase()} ${curated.core}`;
    } else {
      rawByKey.core = `[${methodObj.shortLabel}] ${curated.core}`;
    }
  }

  // Add brief audience tailoring line for engineer/executive on takeaway
  if (audience === 'executive') {
    rawByKey.takeaway = `${curated.takeaway} For product teams, judge it by accuracy, update speed, and total cost—not demo hype.`;
  } else if (audience === 'engineer') {
    rawByKey.limit = `${curated.limit} In production, measure retrieval recall, latency budget, and silent regression evals before scaling.`;
  }

  const beats: ScriptBeat[] = BEAT_BLUEPRINT.map((bp) => {
    const claimStatus: ClaimStatus =
      bp.key === 'hook' || bp.key === 'core'
        ? 'analogy'
        : bp.key === 'mechanism' || bp.key === 'limit'
        ? 'verified'
        : bp.key === 'example'
        ? 'assumption'
        : 'verified';

    return {
      id: uid('beat'),
      key: bp.key,
      label: bp.label,
      purpose: bp.purpose,
      targetPct: bp.targetPct,
      narration: adaptForAudienceAndMethod(rawByKey[bp.key], audience, tone, plain),
      visualCue: curated.visuals[bp.key].visualCue,
      altText: curated.visuals[bp.key].altText,
      onScreenText: curated.visuals[bp.key].onScreenText,
      claimStatus,
      sourceIds:
        firstSrcId && (bp.key === 'mechanism' || bp.key === 'limit') ? [firstSrcId] : [],
    };
  });

  return {
    id: uid('proj'),
    topic: curated.topic,
    subtitle: `${audienceMeta.shortLabel} explainer · ${curated.subtitle}`,
    audience,
    method,
    state: 'fact-check',
    strictness: 'balanced',
    corePrinciple: {
      oneSentenceTruth: curated.oneSentenceTruth,
      mentalModel: curated.mentalModel,
      visualMetaphor: curated.visualMetaphor,
      rememberThis: curated.rememberThis,
      avoidThinking: curated.avoidThinking,
    },
    scope: {
      category: curated.category,
      depthLevel:
        audience === 'beginner'
          ? 2
          : audience === 'engineer'
          ? 5
          : audience === 'student'
          ? 4
          : 3,
      tone,
      durationSec,
      wpm: audience === 'beginner' ? 130 : audience === 'engineer' ? 150 : 140,
      inScope: [...curated.inScope],
      outOfScope: [...curated.outOfScope],
      prerequisites: [...curated.prerequisites],
      referenceNotes: `Auto-seeded reference notes for ${curated.topic}. Replace or append your own verified docs here.`,
    },
    beats,
    sources,
    createdAt: now,
    updatedAt: now,
    generationSource: 'curated',
  };
}

function buildSynthesizedProject(
  topic: string,
  audience: AudienceId,
  method: MethodId,
  category: TopicCategory,
  durationSec: number,
  tone: ToneId,
  referenceNotes: string
): ExplainerProject {
  const now = new Date().toISOString();
  const cleanTopic = topic.trim() || 'AI Topic';
  const audienceMeta = AUDIENCES.find((a) => a.id === audience)!;
  const methodMeta = METHODS.find((m) => m.id === method)!;

  const hookByMethod: Record<MethodId, string> = {
    analogy: `Most people hear “${cleanTopic}” and picture sci-fi magic—when it works a lot more like an everyday system you already use.`,
    'first-principles': `Strip away the buzzwords around ${cleanTopic}. What single constraint forced engineers to invent it in the first place?`,
    'problem-solution': `Before ${cleanTopic}, AI hit a frustrating wall: it struggled with speed, accuracy, or scale. Here is the clever workaround.`,
    walkthrough: `Watch what happens when one simple input flows through ${cleanTopic} from start to finish in three clean steps.`,
    socratic: `Ask the skeptical question out loud: do we actually need ${cleanTopic}, or is it just clever branding over old math?`,
    'compare-contrast': `People confuse ${cleanTopic} with basic automation all the time—yet knowing the difference changes when you should use it.`,
  };

  const beats: ScriptBeat[] = BEAT_BLUEPRINT.map((bp) => {
    let narration = '';
    let visualCue = '';
    let altText = '';
    let onScreenText = '';
    let claimStatus: ClaimStatus = 'needs-check';

    switch (bp.key) {
      case 'hook':
        narration = hookByMethod[method];
        visualCue = `Bold title card “${cleanTopic}” zooms out as a common myth gets struck through in coral red.`;
        altText = `Title card introducing ${cleanTopic} with a crossed-out misconception label.`;
        onScreenText = `${cleanTopic}: The Real Idea`;
        claimStatus = 'analogy';
        break;
      case 'core':
        narration = `Here is the core principle in one sentence: ${cleanTopic} solves a specific bottleneck by structuring how information is represented, evaluated, or transformed for ${audienceMeta.label.toLowerCase()} needs.`;
        visualCue = `One crisp highlighted card centers on screen displaying the single-sentence mental model for ${cleanTopic}.`;
        altText = `Highlighted summary card presenting the one-sentence mental model of ${cleanTopic}.`;
        onScreenText = `Core Principle First`;
        claimStatus = 'analogy';
        break;
      case 'mechanism':
        narration = `In practice, ${cleanTopic} runs in three steps: first, it takes raw inputs and formats them cleanly. Second, it applies its core rule or learned model to narrow options. Third, it outputs a result you can inspect, measure, or feed into the next step.`;
        visualCue = `Animated 3-box diagram: Input → Core Transform (${cleanTopic}) → Checked Output.`;
        altText = `Three-stage process diagram showing Input, Core Transform for ${cleanTopic}, and Checked Output.`;
        onScreenText = `Input → Transform → Output`;
        claimStatus = 'needs-check';
        break;
      case 'example':
        narration = `Imagine a tiny concrete case for a ${audienceMeta.shortLabel.toLowerCase()}: feed one real prompt or dataset into ${cleanTopic}, watch how the intermediate signal changes, and compare the final output to a naive baseline.`;
        visualCue = `Side-by-side comparison window contrasting Baseline Output vs ${cleanTopic} Output.`;
        altText = `Side-by-side comparison showing a naive baseline beside a result produced using ${cleanTopic}.`;
        onScreenText = `Baseline vs ${cleanTopic}`;
        claimStatus = 'assumption';
        break;
      case 'limit':
        narration = `Where does ${cleanTopic} break down? Like every AI technique, it carries trade-offs—typically extra complexity, data sensitivity, or silent failure modes if inputs fall outside expectations.`;
        visualCue = `Amber caution strip highlights three watch-outs: Data Quality · Cost/Latency · Edge Cases.`;
        altText = `Warning strip listing data quality, cost and latency, and edge cases as key trade-offs.`;
        onScreenText = `Know the Limits`;
        claimStatus = 'needs-check';
        break;
      case 'takeaway':
        narration = `So remember this rule of thumb: use ${cleanTopic} when the core problem matches its strengths—and always validate the result with real evidence before trusting it blindly.`;
        visualCue = `Minimal end card with the one-line takeaway and a clean checklist icon.`;
        altText = `Closing takeaway card reminding viewers to match ${cleanTopic} to the problem and verify results.`;
        onScreenText = `Match Problem → Verify Output`;
        claimStatus = 'verified';
        break;
    }

    return {
      id: uid('beat'),
      key: bp.key,
      label: bp.label,
      purpose: bp.purpose,
      targetPct: bp.targetPct,
      narration,
      visualCue,
      altText,
      onScreenText,
      claimStatus,
      sourceIds: [],
    };
  });

  return {
    id: uid('proj'),
    topic: cleanTopic,
    subtitle: `${methodMeta.shortLabel} draft for ${audienceMeta.label} · Add sources to verify`,
    audience,
    method,
    state: 'draft',
    strictness: 'strict',
    corePrinciple: {
      oneSentenceTruth: `${cleanTopic} turns a messy AI problem into a repeatable, understandable step by focusing on the core bottleneck.`,
      mentalModel: `Input Constraint → ${cleanTopic} Mechanism → Measurable Outcome`,
      visualMetaphor: `Think of a specialized tool in a workshop—built for one job, not everything at once.`,
      rememberThis: `Define the bottleneck first, then verify how ${cleanTopic} improves over the baseline.`,
      avoidThinking: `Avoid framing ${cleanTopic} as magic or a guaranteed drop-in fix for every scenario.`,
    },
    scope: {
      category,
      depthLevel: audience === 'beginner' ? 2 : audience === 'engineer' ? 4 : 3,
      tone,
      durationSec,
      wpm: 140,
      inScope: ['Core intuition', '3-step workflow', 'Key limitation / trade-off'],
      outOfScope: ['Low-level implementation math', 'Vendor pricing comparisons'],
      prerequisites: ['General curiosity about modern AI tools'],
      referenceNotes: referenceNotes.trim(),
    },
    beats,
    sources: [],
    createdAt: now,
    updatedAt: now,
    generationSource: 'synthesized',
  };
}

export function findCuratedTopic(query: string): CuratedTopic | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return CURATED_TOPICS.find(
    (t) =>
      t.slug === q ||
      t.topic.toLowerCase().includes(q) ||
      q.includes(t.slug.replace(/-/g, ' '))
  );
}

export function createStarterProject(): ExplainerProject {
  return buildCuratedProject(CURATED_TOPICS[0], 'general', 'problem-solution', 60, 'clear');
}

export function hasLiveApiConfig(): boolean {
  const url = import.meta.env.VITE_AI_API_URL as string | undefined;
  const key = import.meta.env.VITE_AI_API_KEY as string | undefined;
  return Boolean(url && url.trim().length > 0 && key && key.trim().length > 0);
}

export interface GenerateOptions {
  topic: string;
  audience: AudienceId;
  method: MethodId;
  category: TopicCategory;
  durationSec: number;
  tone: ToneId;
  referenceNotes?: string;
}

export async function generateExplainerProject(opts: GenerateOptions): Promise<ExplainerProject> {
  const curated = findCuratedTopic(opts.topic);
  if (curated && !hasLiveApiConfig()) {
    return buildCuratedProject(
      curated,
      opts.audience,
      opts.method,
      opts.durationSec,
      opts.tone
    );
  }

  // Optional live OpenAI-compatible API call when user configures .env
  if (hasLiveApiConfig()) {
    const apiUrl = (import.meta.env.VITE_AI_API_URL as string).trim();
    const apiKey = (import.meta.env.VITE_AI_API_KEY as string).trim();
    const model = ((import.meta.env.VITE_AI_MODEL as string) || 'gemini-2.0-flash').trim();
    try {
      const targetWords = Math.round((opts.durationSec / 60) * 140);
      const sys = `You are ClarityAI Studio, an expert AI video explainer scriptwriter.
Return ONLY valid JSON with keys:
subtitle, corePrinciple{oneSentenceTruth,mentalModel,visualMetaphor,rememberThis,avoidThinking},
inScope[], outOfScope[], prerequisites[],
beats:[{key:"hook"|"core"|"mechanism"|"example"|"limit"|"takeaway", narration, visualCue, altText, onScreenText}]
Target ~${targetWords} total narration words across the 6 beats. Audience: ${opts.audience}. Method: ${opts.method}. Tone: ${opts.tone}.`;

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: sys },
            {
              role: 'user',
              content: `Topic: ${opts.topic}\nCategory: ${opts.category}\nReference notes: ${
                opts.referenceNotes || 'None provided — flag claims as needs-check.'
              }`,
            },
          ],
          temperature: 0.4,
        }),
      });
      if (!res.ok) throw new Error(`API HTTP ${res.status}`);
      const json = await res.json();
      const rawText: string =
        json?.choices?.[0]?.message?.content ??
        json?.candidates?.[0]?.content?.parts?.[0]?.text ??
        '';
      const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      const now = new Date().toISOString();
      const beats: ScriptBeat[] = BEAT_BLUEPRINT.map((bp) => {
        const match = Array.isArray(parsed.beats)
          ? parsed.beats.find((b: { key?: string }) => b.key === bp.key)
          : null;
        return {
          id: uid('beat'),
          key: bp.key,
          label: bp.label,
          purpose: bp.purpose,
          targetPct: bp.targetPct,
          narration: match?.narration || '',
          visualCue: match?.visualCue || '',
          altText: match?.altText || '',
          onScreenText: match?.onScreenText || '',
          claimStatus: bp.key === 'hook' || bp.key === 'core' ? 'analogy' : 'needs-check',
          sourceIds: [],
        };
      });

      return {
        id: uid('proj'),
        topic: opts.topic.trim(),
        subtitle: parsed.subtitle || `${opts.audience} video explainer`,
        audience: opts.audience,
        method: opts.method,
        state: 'fact-check',
        strictness: 'balanced',
        corePrinciple: {
          oneSentenceTruth: parsed.corePrinciple?.oneSentenceTruth || '',
          mentalModel: parsed.corePrinciple?.mentalModel || '',
          visualMetaphor: parsed.corePrinciple?.visualMetaphor || '',
          rememberThis: parsed.corePrinciple?.rememberThis || '',
          avoidThinking: parsed.corePrinciple?.avoidThinking || '',
        },
        scope: {
          category: opts.category,
          depthLevel: opts.audience === 'beginner' ? 2 : opts.audience === 'engineer' ? 4 : 3,
          tone: opts.tone,
          durationSec: opts.durationSec,
          wpm: 140,
          inScope: Array.isArray(parsed.inScope) ? parsed.inScope : [],
          outOfScope: Array.isArray(parsed.outOfScope) ? parsed.outOfScope : [],
          prerequisites: Array.isArray(parsed.prerequisites) ? parsed.prerequisites : [],
          referenceNotes: opts.referenceNotes || '',
        },
        beats,
        sources: [],
        createdAt: now,
        updatedAt: now,
        generationSource: 'live-api',
      };
    } catch {
      // Graceful fallback to offline engine if API fails or is unreachable
      return curated
        ? buildCuratedProject(curated, opts.audience, opts.method, opts.durationSec, opts.tone)
        : buildSynthesizedProject(
            opts.topic,
            opts.audience,
            opts.method,
            opts.category,
            opts.durationSec,
            opts.tone,
            opts.referenceNotes || ''
          );
    }
  }

  return buildSynthesizedProject(
    opts.topic,
    opts.audience,
    opts.method,
    opts.category,
    opts.durationSec,
    opts.tone,
    opts.referenceNotes || ''
  );
}

export function tightenBeatText(text: string, targetWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= targetWords) return text;
  const filler = new Set([
    'actually',
    'really',
    'very',
    'basically',
    'literally',
    'simply',
    'just',
    'quite',
    'pretty',
    'somewhat',
    'totally',
    'completely',
    'obviously',
  ]);
  const pruned = words.filter((w) => !filler.has(w.toLowerCase().replace(/[^a-z]/g, '')));
  if (pruned.length <= targetWords) return pruned.join(' ');
  const sliced = pruned.slice(0, targetWords).join(' ').replace(/[,;:\-–—]+$/, '');
  return /[.!?]$/.test(sliced) ? sliced : `${sliced}.`;
}
