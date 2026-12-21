import { METHODS } from './presets';
import {
  AudienceId,
  MethodFitResult,
  MethodId,
  TopicCategory,
} from '../types/explainer';

const AUDIENCE_WEIGHTS: Record<AudienceId, Record<MethodId, number>> = {
  beginner: {
    analogy: 96,
    'problem-solution': 84,
    walkthrough: 78,
    socratic: 80,
    'compare-contrast': 72,
    'first-principles': 48,
  },
  general: {
    analogy: 88,
    'problem-solution': 94,
    walkthrough: 82,
    socratic: 86,
    'compare-contrast': 82,
    'first-principles': 62,
  },
  student: {
    analogy: 74,
    'problem-solution': 82,
    walkthrough: 96,
    socratic: 76,
    'compare-contrast': 80,
    'first-principles': 88,
  },
  executive: {
    analogy: 78,
    'problem-solution': 90,
    walkthrough: 68,
    socratic: 74,
    'compare-contrast': 96,
    'first-principles': 58,
  },
  engineer: {
    analogy: 54,
    'problem-solution': 80,
    walkthrough: 88,
    socratic: 72,
    'compare-contrast': 86,
    'first-principles': 96,
  },
};

const CATEGORY_WEIGHTS: Record<TopicCategory, Record<MethodId, number>> = {
  architecture: {
    analogy: 88,
    'first-principles': 94,
    'problem-solution': 78,
    walkthrough: 90,
    socratic: 68,
    'compare-contrast': 70,
  },
  workflow: {
    analogy: 80,
    'first-principles': 78,
    'problem-solution': 94,
    walkthrough: 95,
    socratic: 70,
    'compare-contrast': 82,
  },
  training: {
    analogy: 84,
    'first-principles': 92,
    'problem-solution': 80,
    walkthrough: 88,
    socratic: 74,
    'compare-contrast': 72,
  },
  safety: {
    analogy: 74,
    'first-principles': 78,
    'problem-solution': 86,
    walkthrough: 74,
    socratic: 96,
    'compare-contrast': 78,
  },
  product: {
    analogy: 76,
    'first-principles': 68,
    'problem-solution': 90,
    walkthrough: 72,
    socratic: 76,
    'compare-contrast': 96,
  },
  theory: {
    analogy: 92,
    'first-principles': 92,
    'problem-solution': 74,
    walkthrough: 88,
    socratic: 80,
    'compare-contrast': 78,
  },
};

export function evaluateMethodFit(
  audience: AudienceId,
  category: TopicCategory,
  durationSec: number,
  depthLevel: number
): MethodFitResult[] {
  return METHODS.map((method) => {
    const audienceFit = AUDIENCE_WEIGHTS[audience][method.id];
    const categoryFit = CATEGORY_WEIGHTS[category][method.id];

    // Pacing fit based on duration budget
    let pacingFit = 82;
    if (durationSec <= 45) {
      pacingFit =
        method.id === 'analogy'
          ? 96
          : method.id === 'socratic'
          ? 90
          : method.id === 'first-principles'
          ? 52
          : method.id === 'walkthrough'
          ? 64
          : 78;
    } else if (durationSec <= 90) {
      pacingFit =
        method.id === 'problem-solution' || method.id === 'compare-contrast'
          ? 94
          : method.id === 'analogy' || method.id === 'walkthrough'
          ? 90
          : method.id === 'socratic'
          ? 86
          : 76;
    } else {
      pacingFit =
        method.id === 'first-principles' || method.id === 'walkthrough'
          ? 96
          : method.id === 'problem-solution'
          ? 90
          : method.id === 'compare-contrast'
          ? 84
          : 74;
    }

    // Depth fit
    let depthFit = 80;
    if (depthLevel <= 2) {
      depthFit =
        method.id === 'analogy' || method.id === 'socratic'
          ? 94
          : method.id === 'first-principles'
          ? 50
          : 78;
    } else if (depthLevel === 3) {
      depthFit = 88;
    } else {
      depthFit =
        method.id === 'first-principles' || method.id === 'walkthrough'
          ? 96
          : method.id === 'analogy'
          ? 58
          : 82;
    }

    const score = Math.round(
      audienceFit * 0.35 + categoryFit * 0.3 + pacingFit * 0.2 + depthFit * 0.15
    );

    const label: MethodFitResult['label'] =
      score >= 87 ? 'Ideal Fit' : score >= 78 ? 'Strong Fit' : score >= 68 ? 'Workable' : 'Weak Fit';

    const reasons: string[] = [];
    if (audienceFit >= 86) reasons.push(`Matches ${audience} mental models & vocabulary`);
    if (categoryFit >= 88) reasons.push(`Proven structure for ${category} topics`);
    if (pacingFit >= 88) reasons.push(`Fits tightly inside a ${durationSec}s video budget`);
    if (depthFit >= 88) reasons.push(`Balances depth level ${depthLevel}/5 cleanly`);
    if (reasons.length === 0) reasons.push(`Usable with careful editing and clear signposting`);

    let caution: string | undefined;
    if (method.id === 'first-principles' && durationSec <= 60) {
      caution = 'First-principles scripts risk rushing prerequisites under 60 seconds.';
    } else if (method.id === 'analogy' && audience === 'engineer') {
      caution = 'Engineers prefer explicit mechanics; pair any analogy with the technical limit.';
    } else if (method.id === 'first-principles' && audience === 'beginner') {
      caution = 'High abstraction load for beginners—consider Analogy-First instead.';
    } else if (method.id === 'walkthrough' && durationSec <= 30) {
      caution = '30s is tight for a multi-step walkthrough; trim to 2 steps max.';
    }

    return {
      method,
      score,
      label,
      audienceFit,
      categoryFit,
      pacingFit,
      depthFit,
      reasons,
      caution,
    };
  }).sort((a, b) => b.score - a.score);
}
