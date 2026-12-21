import { useEffect, useState } from 'react';
import {
  X,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Captions,
} from 'lucide-react';
import { ExplainerProject } from '../types/explainer';
import { estimateBeatSeconds } from '../utils/engine';

interface VideoPreviewModalProps {
  project: ExplainerProject;
  alwaysShowCaptions: boolean;
  onClose: () => void;
}

export function VideoPreviewModal({
  project,
  alwaysShowCaptions,
  onClose,
}: VideoPreviewModalProps) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(alwaysShowCaptions);
  const [elapsed, setElapsed] = useState(0);

  const beat = project.beats[idx];
  const beatDuration = Math.max(4, estimateBeatSeconds(beat.narration, project.scope.wpm));

  // Auto-advance timer
  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= beatDuration) {
          if (idx < project.beats.length - 1) {
            setIdx((i) => i + 1);
            return 0;
          }
          setPlaying(false);
          return beatDuration;
        }
        return prev + 0.1;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [playing, beatDuration, idx, project.beats.length]);

  // Speech synthesis synced to beat
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (!voiceOn || !playing) return;
    const utter = new SpeechSynthesisUtterance(beat.narration);
    utter.rate = Math.max(0.85, Math.min(1.25, project.scope.wpm / 145));
    window.speechSynthesis.speak(utter);
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [idx, voiceOn, playing, beat.narration, project.scope.wpm]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'ArrowRight' && idx < project.beats.length - 1) {
        setIdx((i) => i + 1);
        setElapsed(0);
      }
      if (e.key === 'ArrowLeft' && idx > 0) {
        setIdx((i) => i - 1);
        setElapsed(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, project.beats.length, onClose]);

  const jump = (nextIdx: number) => {
    setIdx(Math.max(0, Math.min(project.beats.length - 1, nextIdx)));
    setElapsed(0);
  };

  const progressPct = Math.min(100, (elapsed / beatDuration) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video explainer preview for ${project.topic}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-950 text-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-400">
              Interactive Video Storyboard Preview
            </p>
            <h2 className="truncate font-display text-sm font-bold">{project.topic}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              onClose();
            }}
            aria-label="Close preview"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Canvas Stage */}
        <div className="relative flex min-h-[340px] flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950/80 to-slate-950 p-6 sm:p-10">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold">
              {beat.label}
            </span>
            <span className="font-mono text-slate-300">
              Scene {idx + 1} / {project.beats.length} · ~{beatDuration}s
            </span>
          </div>

          <div className="my-6 text-center">
            <p className="mx-auto max-w-2xl font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {beat.onScreenText || beat.label}
            </p>
            <p className="mx-auto mt-4 max-w-xl rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-indigo-200 sm:text-sm">
              <strong className="text-white">Visual Direction:</strong> {beat.visualCue || 'Clean kinetic typography'}
            </p>
            <p className="sr-only">{beat.altText}</p>
          </div>

          {captionsOn && (
            <div
              aria-live="polite"
              className="mx-auto max-w-2xl rounded-xl bg-black/75 px-4 py-3 text-center text-sm leading-relaxed text-white shadow-lg ring-1 ring-white/10 sm:text-base"
            >
              {beat.narration}
            </div>
          )}
        </div>

        {/* Progress segmented bar */}
        <div className="grid grid-cols-6 gap-1 bg-slate-900 px-5 pt-3">
          {project.beats.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => jump(i)}
              aria-label={`Jump to ${b.label}`}
              className="h-1.5 overflow-hidden rounded-full bg-slate-700"
            >
              <div
                className="h-full bg-brand-400 transition-all"
                style={{
                  width: i < idx ? '100%' : i === idx ? `${progressPct}%` : '0%',
                }}
              />
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-5 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jump(idx - 1)}
              disabled={idx === 0}
              aria-label="Previous scene"
              className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="btn-primary !px-5 !py-2"
            >
              {playing ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> Play
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => jump(idx + 1)}
              disabled={idx === project.beats.length - 1}
              aria-label="Next scene"
              className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setCaptionsOn((c) => !c)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-semibold transition ${
                captionsOn
                  ? 'border-brand-500 bg-brand-600/20 text-brand-200'
                  : 'border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              <Captions className="h-4 w-4" /> CC
            </button>
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-semibold transition ${
                voiceOn
                  ? 'border-emerald-500 bg-emerald-600/20 text-emerald-200'
                  : 'border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              Voiceover
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
