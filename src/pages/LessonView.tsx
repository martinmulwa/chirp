import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { harmonicaSynth } from '../audio/harmonicaSynth';
import { getLessonById } from '../data/curriculum';
import { COURSES, getNoteDetails } from '../data/harmonicaData';
import type {
  BreathDirection,
  HarmonicaVisualMode,
  LearnerProgress,
  NoteEvent,
} from '../types';
import { pluralize } from '../utils/format';
import { computeAccuracyPct, computeMasteryStars, isNoteMatch } from '../utils/progressStore';
import { HarmonicaStage } from '../components/harmonica/HarmonicaStage';
import { MusicalStaff } from '../components/music/MusicalStaff';
import { ChibiMochiBuddy, ScribbleSparkle } from '../components/common/KawaiiDoodles';

interface LessonViewProps {
  lessonId: string;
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
  onRecordAttempt: (correct: boolean) => void;
  onCompleteLesson: (lessonId: string, starsReward: number, masteryStars?: 1 | 2 | 3) => void;
  onBackToMap: () => void;
}

/**
 * Fullscreen Distraction-Free Duolingo × Brilliant Interactive Lesson Player.
 * - Thick rounded progress bar at top with `×` close button.
 * - Single crisp focused interactive prompt + live 2D Harmonica (`5+5` on mobile, Inside Cutaway on demand).
 * - Signature docked bottom feedback banner with tactile Continue button.
 * Credit: Developed by MULWA.
 */
export function LessonView({
  lessonId,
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
  onRecordAttempt,
  onCompleteLesson,
  onBackToMap,
}: LessonViewProps) {
  const lesson = getLessonById(lessonId);
  const [stepIdx, setStepIdx] = useState(0);
  const [taskDone, setTaskDone] = useState(false);
  const [seqProgress, setSeqProgress] = useState(0);
  const [noteCount, setNoteCount] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [earnedMastery, setEarnedMastery] = useState<1 | 2 | 3>(3);

  const step = lesson?.steps[stepIdx];

  useEffect(() => {
    setTaskDone(false);
    setSeqProgress(0);
    setNoteCount(0);
    setPickedOption(null);
    setFeedback(null);
    if (step?.task?.type === 'explore-exploded') {
      onExplodedChange(0.12);
    } else if (step?.explodedHint !== undefined) {
      onExplodedChange(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, stepIdx]);

  useEffect(() => {
    setStepIdx(0);
    setFinished(false);
    setCorrectCount(0);
    setAttemptCount(0);
  }, [lessonId]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [lessonId, stepIdx, finished]);

  useEffect(() => {
    if (!step?.task || !activeNote || taskDone || lastNoteSeq === 0) return;

    if (step.task.type === 'play-note-count') {
      const ok = isNoteMatch(activeNote, step.task.target);
      setAttemptCount((c) => c + 1);
      onRecordAttempt(ok);
      if (ok) {
        setCorrectCount((c) => c + 1);
        const nextCount = noteCount + 1;
        setNoteCount(nextCount);
        if (nextCount >= step.task.count) {
          setTaskDone(true);
          harmonicaSynth.playSuccess();
          setFeedback({ ok: true, msg: 'Clean, steady tone! Ready for the next step.' });
        } else {
          setFeedback({
            ok: true,
            msg: `Great! ${step.task.count - nextCount} more time${step.task.count - nextCount === 1 ? '' : 's'}.`,
          });
        }
      } else {
        const t = getNoteDetails(step.task.target.hole, step.task.target.direction);
        setFeedback({
          ok: false,
          msg: `Close! Tap Hole ${t.hole} ${t.direction === 'blow' ? 'Blow (↑)' : 'Draw (↓)'}.`,
        });
      }
    } else if (step.task.type === 'play-sequence') {
      const expected = step.task.sequence[seqProgress];
      if (expected) {
        const ok = isNoteMatch(activeNote, expected);
        setAttemptCount((c) => c + 1);
        onRecordAttempt(ok);
        if (ok) {
          setCorrectCount((c) => c + 1);
          const nextPos = seqProgress + 1;
          setSeqProgress(nextPos);
          if (nextPos >= step.task.sequence.length) {
            setTaskDone(true);
            harmonicaSynth.playSuccess();
            setFeedback({ ok: true, msg: 'You played the entire pattern!' });
          } else {
            setFeedback({ ok: true, msg: 'Nice! Keep going to the highlighted hole.' });
          }
        } else {
          const t = getNoteDetails(expected.hole, expected.direction);
          setFeedback({
            ok: false,
            msg: `Almost! Next note is Hole ${t.hole} ${t.direction === 'blow' ? 'Blow (↑)' : 'Draw (↓)'}.`,
          });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastNoteSeq]);

  useEffect(() => {
    if (step?.task?.type === 'explore-exploded' && !taskDone) {
      if (exploded >= step.task.minExplode) {
        setTaskDone(true);
        harmonicaSynth.playSuccess();
        setFeedback({
          ok: true,
          msg: 'Awesome! Notice the brass Blow and Draw reed plates on each side of the comb.',
        });
      }
    }
  }, [exploded, step, taskDone]);

  const highlightNotes = useMemo<NoteEvent[]>(() => {
    if (!step) return [];
    if (step.task?.type === 'play-note-count') return [step.task.target];
    if (step.task?.type === 'play-sequence') {
      const current = step.task.sequence[seqProgress];
      return current ? [current] : [];
    }
    return step.highlightNotes ?? [];
  }, [step, seqProgress]);

  if (!lesson || !step) {
    return (
      <div className="hw-panel mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-extrabold">Lesson not found</h1>
        <button type="button" onClick={onBackToMap} className="hw-btn hw-btn-green mt-5 px-6 py-3">
          Back to Path
        </button>
      </div>
    );
  }

  const progressPct = Math.round(
    ((stepIdx + (taskDone ? 1 : 0)) / Math.max(1, lesson.steps.length)) * 100,
  );

  const handleOptionPick = (idx: number) => {
    if (step.task?.type !== 'pick-answer') return;
    setPickedOption(idx);
    if (idx === step.task.correctIndex) {
      setTaskDone(true);
      harmonicaSynth.playSuccess();
      setFeedback({ ok: true, msg: step.task.explanation });
    } else {
      harmonicaSynth.playTryAgain();
      setFeedback({ ok: false, msg: 'Good guess! Try another choice.' });
    }
  };

  const handleCompareAnswer = (choice: 'higher' | 'lower') => {
    if (step.task?.type !== 'compare-pitch') return;
    if (choice === step.task.answer) {
      setTaskDone(true);
      harmonicaSynth.playSuccess();
      setFeedback({ ok: true, msg: `Correct! The second note is ${step.task.answer}.` });
    } else {
      harmonicaSynth.playTryAgain();
      setFeedback({ ok: false, msg: 'Listen once more and compare the pitch.' });
    }
  };

  const playPitchPair = () => {
    if (step.task?.type !== 'compare-pitch') return;
    const { first, second } = step.task;
    harmonicaSynth.playNote(first.hole, first.direction, 0.6);
    window.setTimeout(() => {
      harmonicaSynth.playNote(second.hole, second.direction, 0.65);
    }, 780);
  };

  const handleNext = () => {
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      const acc = attemptCount > 0 ? computeAccuracyPct(correctCount, attemptCount) : 100;
      const mastery = computeMasteryStars(acc);
      setEarnedMastery(mastery);
      onCompleteLesson(lesson.id, lesson.starsReward, mastery);
      harmonicaSynth.playSuccess();
      setFinished(true);
    }
  };

  if (finished) {
    const acc = attemptCount > 0 ? computeAccuracyPct(correctCount, attemptCount) : 100;
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-8 text-center animate-hw-pop">
        <div className="flex items-center gap-2">
          <ScribbleSparkle size={20} color="#ffb703" />
          <ChibiMochiBuddy size={74} className="animate-hw-float" />
          <ScribbleSparkle size={20} color="#2f80ed" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[var(--hw-ink)] sm:text-4xl">
          Lesson Complete!
        </h1>
        <p className="mt-2 text-base text-[var(--hw-ink-muted)]">
          You finished <strong className="text-[var(--hw-ink)]">{lesson.title}</strong>
        </p>

        <div className="mt-6 grid w-full grid-cols-3 gap-3">
          <div className="hw-panel p-4">
            <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Stars</div>
            <div className="mt-1 font-mono-num text-2xl font-extrabold text-[var(--hw-sun-ink)] dark:text-[var(--hw-sun)]">
              +{lesson.starsReward}
            </div>
          </div>
          <div className="hw-panel p-4">
            <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Accuracy</div>
            <div className="mt-1 font-mono-num text-2xl font-extrabold text-[var(--hw-green-ink)]">
              {acc}%
            </div>
          </div>
          <div className="hw-panel p-4">
            <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Mastery</div>
            <div className="mt-1 flex items-center justify-center gap-0.5">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`h-5 w-5 ${
                    idx <= earnedMastery
                      ? 'fill-[var(--hw-sun)] text-[var(--hw-sun-lip)]'
                      : 'text-[var(--hw-border)]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        </div>

        {lesson.theorySpotlight && (
          <div
            className="mt-5 w-full rounded-[16px] border-[1.5px] px-4 py-3 text-left text-sm text-[var(--hw-ink)]"
            style={{ backgroundColor: 'var(--hw-lav-soft)', borderColor: 'var(--hw-lav)' }}
          >
            <div className="font-display text-xs font-bold text-[var(--hw-lav-ink)]">
              Theory Takeaway
            </div>
            <p className="mt-0.5 leading-snug">{lesson.theorySpotlight}</p>
          </div>
        )}

        {lesson.challengePrompt && (
          <p className="mt-4 text-sm font-semibold text-[var(--hw-ink-muted)]">
            Bonus try: {lesson.challengePrompt}
          </p>
        )}

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button type="button" onClick={onBackToMap} className="hw-btn hw-btn-primary min-h-[46px] px-7 text-sm sm:text-base">
            <span>Continue to Path</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setFinished(false);
            }}
            className="hw-btn hw-btn-surface min-h-[48px] px-6 text-base"
          >
            Replay +{pluralize(lesson.starsReward, 'star')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5 pb-28 sm:pb-6">
      {/* Clean Top Progress Bar */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onBackToMap}
          aria-label="Close lesson and return to path"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[var(--hw-ink-muted)] transition-colors hover:bg-[var(--hw-surface-alt)] hover:text-[var(--hw-ink)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--hw-border)]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Lesson progress ${progressPct}%`}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.max(8, progressPct)}%`,
              background: 'linear-gradient(90deg, #ff6fa3 0%, #ffb703 55%, #10b981 100%)',
            }}
          />
        </div>

        <span className="shrink-0 font-mono-num text-xs font-semibold text-[var(--hw-ink-muted)]">
          {stepIdx + 1}/{lesson.steps.length}
        </span>
      </div>

      {/* Centered Focused Lesson Workspace */}
      <div className="flex flex-1 flex-col gap-5">
        <div className="space-y-3">
          {(() => {
            const course = COURSES.find((c) => c.id === lesson.courseId);
            return (
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--hw-ink-muted)]">
                {course && (
                  <>
                    <span className="font-bold" style={{ color: course.inkColor }}>
                      {course.title}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>Unit {lesson.level}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.title}</span>
                {lesson.teachingMethod && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.teachingMethod}</span>
                  </>
                )}
                {step.stageTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--hw-blow-ink)]">{step.stageTag}</span>
                  </>
                )}
              </div>
            );
          })()}

          <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
            {step.title}
          </h1>

          <div
            className="rounded-[16px] border-[1.5px] border-[var(--hw-border)] px-4 py-3.5 text-sm leading-relaxed text-[var(--hw-ink)] sm:text-base"
            style={{ backgroundColor: 'var(--hw-surface)' }}
          >
            <p>{step.instruction}</p>
            {lesson.proTip && stepIdx === 0 && (
              <p className="mt-2 text-sm font-semibold text-[var(--hw-blow-ink)]">
                Tip: {lesson.proTip}
              </p>
            )}
          </div>

          {stepIdx === 0 && (lesson.theorySpotlight || lesson.funFact) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {lesson.theorySpotlight && (
                <div
                  className="flex gap-2.5 rounded-[16px] border-[1.5px] px-4 py-3 text-sm"
                  style={{
                    backgroundColor: 'var(--hw-lav-soft)',
                    borderColor: 'var(--hw-lav)',
                  }}
                >
                  <BookOpen
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-lav-ink)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-[var(--hw-lav-ink)]">
                      Theory Spotlight
                    </div>
                    <p className="mt-0.5 leading-snug text-[var(--hw-ink)]">
                      {lesson.theorySpotlight}
                    </p>
                  </div>
                </div>
              )}

              {lesson.funFact && (
                <div
                  className="flex gap-2.5 rounded-[16px] border-[1.5px] px-4 py-3 text-sm"
                  style={{
                    backgroundColor: 'var(--hw-sun-soft)',
                    borderColor: 'var(--hw-sun)',
                  }}
                >
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-sun-ink)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-[var(--hw-sun-ink)]">
                      Fun Fact
                    </div>
                    <p className="mt-0.5 leading-snug text-[var(--hw-ink)]">
                      {lesson.funFact}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Prompt Card */}
        {step.task && (
          <div className="hw-panel-ink space-y-4 p-4 sm:p-5">
            {step.task.type === 'play-note-count' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-base font-extrabold text-[var(--hw-ink)] sm:text-lg">
                    {step.task.prompt}
                  </p>
                  <span className="font-mono-num text-sm font-extrabold text-[var(--hw-blow-ink)]">
                    {noteCount} / {step.task.count}
                  </span>
                </div>
                <MusicalStaff
                  notes={[step.task.target]}
                  activeIndex={0}
                  compact
                  showSolfa
                  onNoteClick={(hole, direction) => onPlayNote(hole, direction)}
                  title="Target note on musical staff"
                />
              </div>
            )}

            {step.task.type === 'play-sequence' && (
              <div className="space-y-3">
                <p className="font-display text-base font-extrabold text-[var(--hw-ink)] sm:text-lg">
                  {step.task.prompt}
                </p>
                <MusicalStaff
                  notes={step.task.sequence}
                  activeIndex={taskDone ? -1 : seqProgress}
                  compact
                  showSolfa
                  onNoteClick={(hole, direction) => onPlayNote(hole, direction)}
                  title="Lesson pattern on musical staff"
                />
                <div className="flex flex-wrap gap-2">
                  {step.task.sequence.map((note, idx) => {
                    const info = getNoteDetails(note.hole, note.direction);
                    const completed = idx < seqProgress;
                    const current = idx === seqProgress && !taskDone;
                    return (
                      <div
                        key={`${idx}-${note.hole}-${note.direction}`}
                        className={`flex flex-col items-center rounded-[12px] border-2 px-3 py-1.5 font-mono-num text-sm font-extrabold ${
                          current ? 'border-[var(--hw-sun-lip)] ring-2 ring-[var(--hw-sun)]' : 'border-[var(--hw-border)]'
                        }`}
                        style={{
                          backgroundColor: completed
                            ? 'var(--hw-green)'
                            : note.direction === 'blow'
                              ? 'var(--hw-blow-soft)'
                              : 'var(--hw-draw-soft)',
                          color: completed
                            ? '#ffffff'
                            : note.direction === 'blow'
                              ? 'var(--hw-blow-ink)'
                              : 'var(--hw-draw-ink)',
                        }}
                      >
                        <span>
                          {note.hole}
                          {info.symbol}
                        </span>
                        <span className="text-xs opacity-90">{info.label} · {info.solfa}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {step.task.type === 'explore-exploded' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-base font-extrabold text-[var(--hw-ink)] sm:text-lg">
                  {step.task.prompt}
                </p>
                <span className="font-mono-num text-sm font-extrabold text-[var(--hw-green-ink)]">
                  {Math.round(exploded * 100)}% open
                </span>
              </div>
            )}

            {step.task.type === 'pick-answer' && (
              <div className="space-y-3">
                <p className="font-display text-base font-extrabold text-[var(--hw-ink)] sm:text-lg">
                  {step.task.question}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {(() => {
                    const correctIndex = step.task.correctIndex;
                    return step.task.options.map((opt, idx) => {
                      const picked = pickedOption === idx;
                      const isRight = idx === correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleOptionPick(idx)}
                          className={`hw-btn min-h-[52px] justify-start whitespace-normal px-4 py-3 text-left text-sm ${
                            picked && isRight
                              ? 'hw-btn-green'
                              : picked
                                ? 'hw-btn-draw'
                                : 'hw-btn-surface'
                          }`}
                        >
                          <span className="font-mono-num opacity-70">{idx + 1}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {step.task.type === 'compare-pitch' && (
              <div className="space-y-3">
                <p className="font-display text-base font-extrabold text-[var(--hw-ink)] sm:text-lg">
                  {step.task.prompt}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={playPitchPair} className="hw-btn hw-btn-lav min-h-[46px] px-5 text-sm">
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Listen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCompareAnswer('higher')}
                    className="hw-btn hw-btn-blow min-h-[46px] px-6 text-sm"
                  >
                    Higher ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCompareAnswer('lower')}
                    className="hw-btn hw-btn-draw min-h-[46px] px-6 text-sm"
                  >
                    Lower ↓
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Always-Ready Minimalist Note Matrix (automatic 5+5 mobile, 10 desktop, zero layers/controls) */}
        <HarmonicaStage
          finishId={progress.selectedFinish}
          activeNote={activeNote}
          highlightNotes={highlightNotes}
          exploded={exploded}
          onExplodedChange={onExplodedChange}
          visualMode={visualMode}
          onVisualModeChange={onVisualModeChange}
          selectedDirection={selectedDirection}
          onDirectionChange={onDirectionChange}
          onPlayNote={onPlayNote}
        />
      </div>

      {/* Docked Bottom Feedback & Continue Bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-20 border-t px-4 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] transition-colors sm:static sm:mt-2 sm:rounded-[12px] sm:border sm:px-5 sm:py-4"
        style={{
          backgroundColor: feedback
            ? feedback.ok
              ? 'var(--hw-green-soft)'
              : 'var(--hw-draw-soft)'
            : 'var(--hw-surface)',
          borderColor: feedback
            ? feedback.ok
              ? 'var(--hw-green)'
              : 'var(--hw-draw)'
            : 'var(--hw-border)',
        }}
      >
        <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {feedback ? (
              <div className="flex items-start gap-2.5">
                {feedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--hw-green)]" aria-hidden="true" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--hw-draw)]" aria-hidden="true" />
                )}
                <div>
                  <div
                    className="font-display text-sm font-bold"
                    style={{ color: feedback.ok ? 'var(--hw-green-ink)' : 'var(--hw-draw-ink)' }}
                  >
                    {feedback.ok ? 'Spot on!' : 'Try again'}
                  </div>
                  <div className="text-sm text-[var(--hw-ink)]">{feedback.msg}</div>
                </div>
              </div>
            ) : stepIdx > 0 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="hw-btn hw-btn-surface min-h-[42px] px-4 text-sm"
              >
                Previous
              </button>
            ) : (
              <span className="text-xs font-medium text-[var(--hw-ink-muted)]">
                Select notes on the grid above to complete this step.
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className={`hw-btn min-h-[44px] px-6 text-sm ${
              taskDone || !step.task ? 'hw-btn-primary' : 'hw-btn-surface'
            }`}
          >
            <span>
              {stepIdx === lesson.steps.length - 1
                ? 'Finish'
                : taskDone || !step.task
                  ? 'Continue'
                  : 'Skip'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
