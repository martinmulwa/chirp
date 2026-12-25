import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { harmonicaSynth } from '../../audio/harmonicaSynth';
import { getNoteDetails } from '../../data/harmonicaData';
import type {
  BreathDirection,
  DrillDef,
  HarmonicaVisualMode,
  LearnerProgress,
  NoteEvent,
} from '../../types';
import { pluralize } from '../../utils/format';
import { isNoteMatch } from '../../utils/progressStore';
import { HarmonicaStage } from '../harmonica/HarmonicaStage';
import { MusicalStaff } from './MusicalStaff';

/**
 * Interactive guided runner for every structured harmonica, theory, ear, and rhythm drill.
 * Credit: Developed by MULWA.
 */
interface DrillRunnerProps {
  drill: DrillDef;
  progress: LearnerProgress;
  activeNote: NoteEvent | null;
  lastNoteSeq: number;
  exploded: number;
  onExplodedChange: (val: number) => void;
  visualMode: HarmonicaVisualMode;
  onVisualModeChange: (mode: HarmonicaVisualMode) => void;
  selectedDirection: BreathDirection;
  onDirectionChange: (dir: BreathDirection) => void;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onCompleteDrill: (drillId: string, starsReward: number) => void;
  onBack: () => void;
}

export function DrillRunner({
  drill,
  progress,
  activeNote,
  lastNoteSeq,
  exploded,
  onExplodedChange,
  visualMode,
  onVisualModeChange,
  selectedDirection,
  onDirectionChange,
  onPlayNote,
  onCompleteDrill,
  onBack,
}: DrillRunnerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [tempoScale, setTempoScale] = useState<number>(1);
  const [playingDemo, setPlayingDemo] = useState(false);
  const [demoIdx, setDemoIdx] = useState(-1);

  const alreadyCompleted = progress.completedDrills.includes(drill.id);

  useEffect(() => {
    setStepIdx(0);
    setDone(false);
  }, [drill.id]);

  useEffect(() => {
    if (!activeNote || done || playingDemo || lastNoteSeq === 0) return;
    const expected = drill.sequence[stepIdx];
    if (expected && isNoteMatch(activeNote, expected)) {
      if (stepIdx + 1 >= drill.sequence.length) {
        setDone(true);
        onCompleteDrill(drill.id, drill.starsReward);
        harmonicaSynth.playSuccess();
      } else {
        setStepIdx((s) => s + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNoteSeq]);

  const playDemo = () => {
    if (playingDemo) return;
    setPlayingDemo(true);
    const beatMs = Math.round((60000 / drill.recommendedBpm) / tempoScale);
    drill.sequence.forEach((n, idx) => {
      window.setTimeout(() => {
        setDemoIdx(idx);
        harmonicaSynth.playNote(n.hole, n.direction, Math.max(0.28, beatMs / 1000 * 0.85));
        if (idx === drill.sequence.length - 1) {
          window.setTimeout(() => {
            setDemoIdx(-1);
            setPlayingDemo(false);
          }, beatMs);
        }
      }, idx * beatMs);
    });
  };

  const currentTarget = done ? null : drill.sequence[stepIdx] ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="hw-btn hw-btn-surface min-h-[44px] px-4 text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Drills</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="border-2 border-[var(--hw-ink-outline)] px-2.5 py-1 text-xs font-bold text-white"
            style={{ backgroundColor: drill.color, borderRadius: '10px' }}
          >
            {drill.methodTag} · {drill.difficulty}
          </span>
          <span className="font-mono-num text-sm font-bold text-[var(--hw-ink-muted)]">
            {pluralize(drill.starsReward, 'star')}
          </span>
        </div>
      </div>

      {/* Header + Staff preview */}
      <div className="hw-panel-ink space-y-4 p-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
            {drill.title}
          </h2>
          <p className="text-base text-[var(--hw-ink-muted)]">{drill.goal}</p>
          <p className="text-sm font-medium text-[var(--hw-blow-ink)]">
            Tip: {drill.tip}
          </p>
        </div>

        {/* Synchronized Musical Staff */}
        <div
          className="border-2 border-[var(--hw-border)] p-3"
          style={{ borderRadius: '12px', backgroundColor: 'var(--hw-surface-alt)' }}
        >
          <MusicalStaff
            notes={drill.sequence}
            activeIndex={playingDemo ? demoIdx : done ? -1 : stepIdx}
            onNoteClick={onPlayNote}
            title={`Drill staff for ${drill.title}`}
            compact
          />
        </div>

        {/* Sequence Pill Chips + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {drill.sequence.map((n, idx) => {
              const info = getNoteDetails(n.hole, n.direction);
              const isDone = done || idx < stepIdx;
              const isCurrent = !done && (playingDemo ? demoIdx === idx : idx === stepIdx);
              return (
                <button
                  key={`${idx}-${n.hole}-${n.direction}`}
                  type="button"
                  onClick={() => onPlayNote(n.hole, n.direction)}
                  className={`flex min-h-[48px] min-w-[54px] flex-col items-center justify-center border-2 px-2.5 py-1 font-mono-num text-xs font-bold ${
                    isCurrent
                      ? 'border-[var(--hw-ink-outline)] ring-2 ring-[var(--hw-sun)]'
                      : 'border-[var(--hw-border)]'
                  }`}
                  style={{
                    borderRadius: '10px',
                    backgroundColor: isDone
                      ? 'var(--hw-mint)'
                      : n.direction === 'blow'
                        ? 'var(--hw-blow-soft)'
                        : 'var(--hw-draw-soft)',
                    color: isDone
                      ? '#ffffff'
                      : n.direction === 'blow'
                        ? 'var(--hw-blow-ink)'
                        : 'var(--hw-draw-ink)',
                  }}
                >
                  <span>
                    {n.hole}
                    {info.symbol}
                  </span>
                  <span>{info.solfa}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[var(--hw-ink-muted)]">
              <span>Speed:</span>
              <select
                value={tempoScale}
                onChange={(e) => setTempoScale(Number(e.target.value))}
                className="min-h-[40px] border-2 border-[var(--hw-ink-outline)] bg-[var(--hw-surface)] px-2 font-mono-num text-xs font-bold text-[var(--hw-ink)]"
                style={{ borderRadius: '10px' }}
                aria-label="Drill demo speed"
              >
                <option value={0.65}>Slow (65%)</option>
                <option value={1}>Normal (100%)</option>
                <option value={1.2}>Brisk (120%)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={playDemo}
              disabled={playingDemo}
              className="hw-btn hw-btn-lav min-h-[44px] px-4 text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>Listen First</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                setDone(false);
              }}
              className="hw-btn hw-btn-surface min-h-[44px] px-3 text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restart</span>
            </button>
          </div>
        </div>

        {done && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--hw-mint)] p-4 animate-hw-pop"
            style={{ borderRadius: '12px', backgroundColor: 'var(--hw-mint-soft)' }}
          >
            <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--hw-ink)]">
              <CheckCircle2 className="h-6 w-6 text-[var(--hw-mint)]" aria-hidden="true" />
              {alreadyCompleted
                ? 'Smooth repeat! Practice makes every note sparkle.'
                : `Drill complete! You earned ${pluralize(drill.starsReward, 'star')}.`}
            </span>
            <button
              type="button"
              onClick={onBack}
              className="hw-btn hw-btn-sun min-h-[44px] px-4 text-sm"
            >
              Pick Next Drill
            </button>
          </div>
        )}
      </div>

      {/* Live interactive 3D + 2D Harmonica Stage */}
      <HarmonicaStage
        finishId={progress.selectedFinish}
        worldId={progress.selectedWorld}
        darkMode={progress.settings.theme === 'dark'}
        simple2DMode={progress.settings.simple2DMode}
        reducedMotion={progress.settings.reducedMotion}
        activeNote={activeNote}
        highlightNotes={currentTarget ? [currentTarget] : []}
        exploded={exploded}
        onExplodedChange={onExplodedChange}
        visualMode={visualMode}
        onVisualModeChange={onVisualModeChange}
        selectedDirection={selectedDirection}
        onDirectionChange={onDirectionChange}
        onPlayNote={onPlayNote}
        heightClass="h-[260px] sm:h-[310px]"
      />
    </div>
  );
}
