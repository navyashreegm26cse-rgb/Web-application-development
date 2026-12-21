export type AudienceId = 'beginner' | 'general' | 'student' | 'executive' | 'engineer';

export type MethodId =
  | 'analogy'
  | 'first-principles'
  | 'problem-solution'
  | 'walkthrough'
  | 'socratic'
  | 'compare-contrast';

export type TopicCategory =
  | 'architecture'
  | 'workflow'
  | 'training'
  | 'safety'
  | 'product'
  | 'theory';

export type WorkflowState = 'draft' | 'fact-check' | 'ready' | 'published';

export type StrictnessMode = 'strict' | 'balanced' | 'exploratory';

export type ClaimStatus = 'verified' | 'needs-check' | 'analogy' | 'assumption';

export type SourceTier = 'primary' | 'docs' | 'peer-reviewed' | 'secondary' | 'note';

export type ToneId = 'clear' | 'conversational' | 'energetic' | 'analytical' | 'storytelling';

export type OutputFormat =
  | 'storyboard'
  | 'slides'
  | 'thread'
  | 'voiceover'
  | 'srt'
  | 'json';

export type WorkspaceTab = 'script' | 'method' | 'sources' | 'export';

export type BeatKey =
  | 'hook'
  | 'core'
  | 'mechanism'
  | 'example'
  | 'limit'
  | 'takeaway';

export interface AudienceProfile {
  id: AudienceId;
  label: string;
  shortLabel: string;
  description: string;
  vocabularyLevel: string;
  recommendedDurationSec: number;
  maxJargonDensity: number;
  defaultMethod: MethodId;
  accent: string;
}

export interface ExplanationMethod {
  id: MethodId;
  label: string;
  shortLabel: string;
  tagline: string;
  bestFor: string;
  strengths: string[];
  watchOut: string;
  structureHint: string;
}

export interface ScriptBeat {
  id: string;
  key: BeatKey;
  label: string;
  purpose: string;
  targetPct: number;
  narration: string;
  visualCue: string;
  altText: string;
  onScreenText: string;
  claimStatus: ClaimStatus;
  sourceIds: string[];
  durationOverrideSec?: number;
}

export interface SourceItem {
  id: string;
  title: string;
  url: string;
  authorOrOrg: string;
  year: string;
  tier: SourceTier;
  verified: boolean;
  notes: string;
}

export interface CorePrinciple {
  oneSentenceTruth: string;
  mentalModel: string;
  visualMetaphor: string;
  rememberThis: string;
  avoidThinking: string;
}

export interface ScopeConfig {
  category: TopicCategory;
  depthLevel: number; // 1-5
  tone: ToneId;
  durationSec: number; // 30, 60, 90, 120, 180
  wpm: number; // 110-170
  inScope: string[];
  outOfScope: string[];
  prerequisites: string[];
  referenceNotes: string;
}

export interface AccessibilitySettings {
  highContrast: boolean;
  dyslexiaFriendly: boolean;
  reducedMotion: boolean;
  plainLanguage: boolean;
  alwaysShowCaptions: boolean;
  fontScale: 'sm' | 'md' | 'lg' | 'xl';
  darkMode: boolean;
}

export interface ExplainerProject {
  id: string;
  topic: string;
  subtitle: string;
  audience: AudienceId;
  method: MethodId;
  state: WorkflowState;
  strictness: StrictnessMode;
  corePrinciple: CorePrinciple;
  scope: ScopeConfig;
  beats: ScriptBeat[];
  sources: SourceItem[];
  updatedAt: string;
  createdAt: string;
  generationSource: 'curated' | 'synthesized' | 'live-api';
}

export interface MethodFitResult {
  method: ExplanationMethod;
  score: number; // 0-100
  label: 'Ideal Fit' | 'Strong Fit' | 'Workable' | 'Weak Fit';
  audienceFit: number;
  categoryFit: number;
  pacingFit: number;
  depthFit: number;
  reasons: string[];
  caution?: string;
}

export interface ReadinessCheck {
  id: string;
  label: string;
  category: 'script' | 'facts' | 'accessibility' | 'scope';
  passed: boolean;
  detail: string;
  severity: 'error' | 'warn';
}

export interface ScriptMetrics {
  totalWords: number;
  targetWords: number;
  estimatedSeconds: number;
  variancePct: number;
  pacingStatus: 'tight' | 'under' | 'over';
  readabilityGrade: number;
  readingLevelLabel: string;
  altTextCoveragePct: number;
  sourcedBeatPct: number;
  verifiedBeatCount: number;
  needsCheckCount: number;
}
