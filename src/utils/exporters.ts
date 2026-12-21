import { AUDIENCES, METHODS } from '../data/presets';
import { ExplainerProject, OutputFormat } from '../types/explainer';
import { computeMetrics, estimateBeatSeconds } from './engine';

function formatSrtTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},000`;
}

export function formatOutput(project: ExplainerProject, format: OutputFormat): string {
  const audience = AUDIENCES.find((a) => a.id === project.audience)?.label ?? project.audience;
  const method = METHODS.find((m) => m.id === project.method)?.label ?? project.method;
  const metrics = computeMetrics(project);

  switch (format) {
    case 'storyboard': {
      const header = [
        `# ${project.topic}`,
        `> ${project.corePrinciple.oneSentenceTruth}`,
        '',
        `- **Audience:** ${audience}`,
        `- **Method:** ${method}`,
        `- **Target / Estimated:** ${project.scope.durationSec}s / ${metrics.estimatedSeconds}s (${metrics.totalWords} words @ ${project.scope.wpm} WPM)`,
        `- **State:** ${project.state.toUpperCase()} | **Fact Mode:** ${project.strictness}`,
        `- **Mental Model:** ${project.corePrinciple.mentalModel}`,
        `- **In Scope:** ${project.scope.inScope.join(', ') || '—'}`,
        `- **Out of Scope:** ${project.scope.outOfScope.join(', ') || '—'}`,
        '',
        '## Video Storyboard Script',
      ];
      let cursor = 0;
      const body = project.beats.map((b) => {
        const dur = estimateBeatSeconds(b.narration, project.scope.wpm);
        const start = cursor;
        cursor += dur;
        const srcTag =
          b.sourceIds.length > 0
            ? ` | Sources: ${b.sourceIds
                .map((id) => project.sources.find((s) => s.id === id)?.title ?? 'Source')
                .join('; ')}`
            : '';
        return [
          `### ${b.label} (${start}s–${cursor}s · ${b.claimStatus.toUpperCase()}${srcTag})`,
          `**On-Screen Text:** ${b.onScreenText || '—'}`,
          `**Narration:** ${b.narration}`,
          `**Visual Cue:** ${b.visualCue || '—'}`,
          `**Alt Text (A11y):** ${b.altText || '—'}`,
          '',
        ].join('\n');
      });
      const sources = [
        '## Sources & Grounding',
        ...(project.sources.length
          ? project.sources.map(
              (s, i) =>
                `${i + 1}. [${s.verified ? 'VERIFIED' : 'UNVERIFIED'}] **${s.title}** — ${s.authorOrOrg} (${s.year}) ${s.url}`
            )
          : ['_No sources attached yet._']),
      ];
      return [...header, ...body, ...sources].join('\n');
    }

    case 'slides': {
      const slides = [
        `SLIDE 1 — TITLE\nTitle: ${project.topic}\nSubtitle: ${project.corePrinciple.oneSentenceTruth}\nVisual: Clean hero diagram of "${project.corePrinciple.visualMetaphor}"`,
      ];
      project.beats.forEach((b, idx) => {
        slides.push(
          [
            `SLIDE ${idx + 2} — ${b.label.replace(/^\d+\.\s*/, '').toUpperCase()}`,
            `Headline: ${b.onScreenText || b.label}`,
            `Speaker Notes: ${b.narration}`,
            `Graphic: ${b.visualCue}`,
            `Alt Text: ${b.altText}`,
          ].join('\n')
        );
      });
      slides.push(
        `SLIDE ${project.beats.length + 2} — SCOPE & SOURCES\nIn Scope: ${project.scope.inScope.join(' · ')}\nOut of Scope: ${project.scope.outOfScope.join(' · ')}\nSources: ${
          project.sources.map((s) => `${s.title} (${s.year})`).join(' | ') || 'Add citations'
        }`
      );
      return slides.join('\n\n---\n\n');
    }

    case 'thread': {
      const posts = [
        `1/${project.beats.length + 1} ${project.topic} — explained cleanly for ${audience} in under a minute:\n\n${project.corePrinciple.oneSentenceTruth}`,
      ];
      project.beats.forEach((b, idx) => {
        posts.push(`${idx + 2}/${project.beats.length + 1} ${b.narration}`);
      });
      return posts.join('\n\n');
    }

    case 'voiceover': {
      return [
        `VOICEOVER SCRIPT — ${project.topic}`,
        `PACE: ${project.scope.wpm} WPM | EST: ${metrics.estimatedSeconds}s`,
        '',
        ...project.beats.map((b) => `[${b.label.toUpperCase()}]\n${b.narration}\n`),
      ].join('\n');
    }

    case 'srt': {
      let cursor = 0;
      const blocks: string[] = [];
      let cueIndex = 1;
      project.beats.forEach((b) => {
        const sentences = b.narration
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);
        sentences.forEach((sentence) => {
          const dur = Math.max(2, estimateBeatSeconds(sentence, project.scope.wpm));
          blocks.push(
            `${cueIndex}\n${formatSrtTime(cursor)} --> ${formatSrtTime(cursor + dur)}\n${sentence}`
          );
          cursor += dur;
          cueIndex += 1;
        });
      });
      return blocks.join('\n\n');
    }

    case 'json':
      return JSON.stringify(project, null, 2);
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
