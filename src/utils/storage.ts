import { AccessibilitySettings, ExplainerProject } from '../types/explainer';

const PROJECTS_KEY = 'clarityai_projects_v1';
const ACTIVE_ID_KEY = 'clarityai_active_project_v1';
const A11Y_KEY = 'clarityai_accessibility_v1';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  highContrast: false,
  dyslexiaFriendly: false,
  reducedMotion: false,
  plainLanguage: false,
  alwaysShowCaptions: true,
  fontScale: 'md',
  darkMode: false,
};

export function loadProjects(): ExplainerProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: ExplainerProject[]): void {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function loadActiveProjectId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProjectId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function loadAccessibility(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(A11Y_KEY);
    if (!raw) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return {
        ...DEFAULT_ACCESSIBILITY,
        reducedMotion: Boolean(prefersReduced),
        darkMode: Boolean(prefersDark),
      };
    }
    return { ...DEFAULT_ACCESSIBILITY, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_ACCESSIBILITY;
  }
}

export function saveAccessibility(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(A11Y_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}
