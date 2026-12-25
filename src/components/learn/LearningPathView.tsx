// Developed by MULWA
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Flame,
  Gamepad2,
  Lock,
  Music,
  Play,
  RotateCcw,
  Star,
  Zap,
} from 'lucide-react';
import { getLessonNumber, getLessonsForCourse, getLessonsForLevel } from '../../data/curriculum';
import { PRACTICE_DRILLS } from '../../data/drills';
import { COURSES, LEVEL_INFOS } from '../../data/harmonicaData';
import { SONGS } from '../../data/songs';
import type { BreathDirection, CourseId, LearnerProgress, NavDestination, NoteEvent } from '../../types';
import { pluralize } from '../../utils/format';
import {
  canExpandUnit,
  getUnitCompletionPct,
  getUnitStatuses,
  isUnitExpandedByDefault,
} from '../../utils/pathLayout';
import { getLearnerRank } from '../../utils/progressStore';
import { Harmonica2D } from '../harmonica/Harmonica2D';
import {
  ChibiMochiBuddy,
  ScribbleSparkle,
  ScribbleWaveUnderline,
} from '../common/KawaiiDoodles';

interface LearningPathViewProps {
  progress: LearnerProgress;
  activeNote: NoteEvent | null;
  onPlayNote: (hole: number, direction: BreathDirection) => void;
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (dest: NavDestination) => void;
  onOpenSong?: (songId: string) => void;
  onResetUnit?: (unitLessonIds: string[]) => void;
  onResetCourse?: (courseLessonIds: string[]) => void;
  initialCourseId?: CourseId | null;
  showRightRail?: boolean;
}

/**
 * 4-Course Editorial Learning Hub styled in a minimalist Japanese chibi sketchbook theme.
 * - All 4 course tabs (Beginner → Expert) are freely clickable so learners can jump to their level.
 * - Within the selected course, completed units start collapsed (expandable), active unit starts
 *   expanded with a clean 2-column lesson card grid, and locked units stay collapsed and disabled.
 * - Includes inline two-step Reset unit and Reset course controls.
 */
export function LearningPathView({
  progress,
  activeNote,
  onPlayNote,
  onOpenLesson,
  onNavigate,
  onOpenSong,
  onResetUnit,
  onResetCourse,
  initialCourseId = null,
  showRightRail = true,
}: LearningPathViewProps) {
  const [activeCourseId, setActiveCourseId] = useState<CourseId>(() => {
    if (initialCourseId) return initialCourseId;
    const firstIncomplete = COURSES.flatMap((c) => getLessonsForCourse(c.id)).find(
      (l) => !progress.completedLessons.includes(l.id),
    );
    return firstIncomplete?.courseId ?? 'first-breaths';
  });
  const [expandedOverrides, setExpandedOverrides] = useState<Record<number, boolean>>({});
  const [confirmResetUnit, setConfirmResetUnit] = useState<number | null>(null);
  const [confirmResetCourse, setConfirmResetCourse] = useState(false);

  useEffect(() => {
    if (initialCourseId) {
      setActiveCourseId(initialCourseId);
      setConfirmResetUnit(null);
      setConfirmResetCourse(false);
    }
  }, [initialCourseId]);

  const activeCourse = COURSES.find((c) => c.id === activeCourseId) ?? COURSES[0];
  const courseUnits = LEVEL_INFOS.filter((lv) => lv.courseId === activeCourse.id);
  const courseLessons = getLessonsForCourse(activeCourse.id);
  const courseLessonIds = courseLessons.map((l) => l.id);
  const courseDoneCount = courseLessons.filter((l) =>
    progress.completedLessons.includes(l.id),
  ).length;
  const coursePct = getUnitCompletionPct(courseDoneCount, courseLessons.length);

  const unitSummaries = courseUnits.map((lv) => ({
    level: lv.level,
    lessonIds: getLessonsForLevel(lv.level).map((l) => l.id),
  }));
  const unitStatuses = getUnitStatuses(unitSummaries, progress.completedLessons);

  const orderedLessons = courseUnits.flatMap((lv) => getLessonsForLevel(lv.level));
  const nextLesson =
    orderedLessons.find((l) => !progress.completedLessons.includes(l.id)) ??
    orderedLessons[0];
  const rank = getLearnerRank(progress.xp);
  const dailyGoalTarget = 5;
  const dailyDone = Math.min(progress.dailyActions, dailyGoalTarget);
  const dailyPct = Math.round((dailyDone / dailyGoalTarget) * 100);
  const xpIntoRank = rank.next ? progress.xp - rank.current.minXp : 100;
  const xpSpan = rank.next ? Math.max(1, rank.next.minXp - rank.current.minXp) : 100;
  const xpPct = Math.min(100, Math.round((xpIntoRank / xpSpan) * 100));

  const toggleUnit = (level: number) => {
    const status = unitStatuses[level];
    if (!canExpandUnit(status)) return;
    setExpandedOverrides((prev) => {
      const currentlyOpen = prev[level] ?? isUnitExpandedByDefault(status);
      return { ...prev, [level]: !currentlyOpen };
    });
  };

  const selectCourse = (courseId: CourseId) => {
    setActiveCourseId(courseId);
    setConfirmResetUnit(null);
    setConfirmResetCourse(false);
  };

  return (
    <div
      className={
        showRightRail
          ? 'mx-auto grid w-full max-w-[1060px] items-start gap-8 pb-12 lg:grid-cols-[minmax(0,1fr)_340px]'
          : 'mx-auto w-full max-w-[700px] pb-12'
      }
    >
      {/* CENTER: Duolingo-Structured Sequential Unit Path */}
      <div className="min-w-0 space-y-5">
        {/* Minimal Clean Header with Cute Bear Buddy */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[var(--hw-border-lip)] pb-4">
          <div className="flex items-center gap-3">
            <ChibiMochiBuddy size={50} className="hidden sm:block" />
            <div className="inline-flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                  Learn
                </h1>
                <ScribbleSparkle size={18} color="#ffb703" className="hidden sm:block" />
              </div>
              <ScribbleWaveUnderline width={64} color="#ff6fa3" className="mt-0.5" />
            </div>
          </div>
          <a
            href={`/l/${getLessonNumber(nextLesson.id)}`}
            onClick={(e) => {
              e.preventDefault();
              onOpenLesson(nextLesson.id);
            }}
            className="hw-btn hw-btn-primary min-h-[42px] px-5 text-sm"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>{courseDoneCount === 0 ? `Start Course ${activeCourse.order}` : 'Continue'}</span>
          </a>
        </div>

        {/* 4 Clickable Course Selector Tabs (Beginner → Expert) */}
        <div
          role="tablist"
          aria-label="Chirp courses"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          {COURSES.map((course) => {
            const lessons = getLessonsForCourse(course.id);
            const done = lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const selected = course.id === activeCourse.id;
            return (
              <button
                key={course.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectCourse(course.id)}
                className="flex min-w-0 cursor-pointer flex-col items-start rounded-[16px] border-[1.5px] px-2.5 py-2.5 text-left transition-colors sm:px-3.5 sm:py-3"
                style={{
                  backgroundColor: selected ? course.softBg : 'var(--hw-surface)',
                  borderColor: selected ? course.accent : 'var(--hw-border)',
                }}
              >
                <div className="flex w-full items-center justify-between gap-1 text-xs font-bold">
                  <span className="truncate" style={{ color: selected ? course.inkColor : 'var(--hw-ink-muted)' }}>
                    {course.tier}
                  </span>
                  <span className="shrink-0 font-mono-num text-[var(--hw-ink-muted)]">
                    {done}/{lessons.length}
                  </span>
                </div>
                <span className="mt-1 w-full font-display text-[13px] font-bold leading-snug text-[var(--hw-ink)] sm:truncate sm:text-[15px]">
                  {course.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Course Summary Card & Reset Control */}
        <div
          className="rounded-[18px] border-[1.5px] p-4 sm:p-5"
          style={{
            backgroundColor: activeCourse.softBg,
            borderColor: activeCourse.accent,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold text-[var(--hw-ink)] sm:text-2xl">
                {activeCourse.title}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[var(--hw-ink)]/80">
                {activeCourse.theoryFocus}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 font-mono-num text-sm font-bold text-[var(--hw-ink)]">
              <span>{coursePct}%</span>
              <span className="text-xs font-medium text-[var(--hw-ink-muted)]">
                ({courseDoneCount}/{courseLessons.length})
              </span>
            </div>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--hw-surface)]/80"
            role="progressbar"
            aria-valuenow={coursePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${activeCourse.title} completion ${coursePct}%`}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${coursePct}%`, backgroundColor: activeCourse.accent }}
            />
          </div>

          {onResetCourse && courseDoneCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              {!confirmResetCourse ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetCourse(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--hw-border-lip)] bg-[var(--hw-surface)] px-3 py-1.5 text-xs font-bold text-[var(--hw-ink-muted)] transition-colors hover:border-[var(--hw-draw)] hover:text-[var(--hw-draw-ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset course</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--hw-draw)] bg-[var(--hw-surface)] px-3 py-1.5 text-xs font-bold text-[var(--hw-ink)]">
                  <span>Reset all {courseDoneCount} completed lessons in {activeCourse.title}?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetCourse(courseLessonIds);
                      setConfirmResetCourse(false);
                      setExpandedOverrides({});
                    }}
                    className="hw-btn hw-btn-draw min-h-[30px] px-2.5 text-xs"
                  >
                    Yes, reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetCourse(false)}
                    className="hw-btn hw-btn-surface min-h-[30px] px-2.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Compact Mobile Daily Strip */}
        <div className="hw-panel flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
          <div className="flex items-center gap-3">
            <Flame className="h-5 w-5 shrink-0 text-[var(--hw-peach)]" aria-hidden="true" />
            <div>
              <div className="font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                {pluralize(progress.streakDays, 'day')} streak
              </div>
              <div className="text-xs text-[var(--hw-ink-muted)]">
                {rank.current.title} · {progress.xp} XP
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono-num text-sm font-bold text-[var(--hw-ink)]">
              {dailyDone}/{dailyGoalTarget}
            </div>
            <div className="text-xs text-[var(--hw-ink-muted)]">Today</div>
          </div>
        </div>

        {/* 4 Sequential Units inside Selected Course (Active expanded, Completed collapsed+expandable, Locked collapsed+disabled) */}
        <div className="space-y-4">
          {courseUnits.map((lv) => {
            const status = unitStatuses[lv.level];
            const isLocked = status === 'locked';
            const isCompleted = status === 'completed';
            const isActive = status === 'active';
            const expandable = canExpandUnit(status);
            const isExpanded = isLocked
              ? false
              : (expandedOverrides[lv.level] ?? isUnitExpandedByDefault(status));

            const lessons = getLessonsForLevel(lv.level);
            const doneCount = lessons.filter((l) =>
              progress.completedLessons.includes(l.id),
            ).length;
            const pct = getUnitCompletionPct(doneCount, lessons.length);
            const unitAccents = [
              { main: '#ff6fa3', soft: 'var(--hw-pink-soft)', ink: 'var(--hw-draw-ink)' },
              { main: '#2f80ed', soft: 'var(--hw-blow-soft)', ink: 'var(--hw-blow-ink)' },
              { main: '#ffb703', soft: 'var(--hw-sun-soft)', ink: 'var(--hw-sun-ink)' },
              { main: '#10b981', soft: 'var(--hw-mint-soft)', ink: 'var(--hw-green-ink)' },
              { main: '#8b5cf6', soft: 'var(--hw-lav-soft)', ink: 'var(--hw-lav-ink)' },
              { main: '#ff8a4c', soft: 'var(--hw-peach-soft)', ink: 'var(--hw-sun-ink)' },
            ];
            const accent = unitAccents[(lv.level - 1) % unitAccents.length];

            return (
              <section
                key={lv.level}
                aria-labelledby={`unit-${lv.level}-heading`}
                data-unit-level={lv.level}
                data-unit-status={status}
                className="overflow-hidden rounded-[22px] border-[1.5px] transition-colors"
                style={{
                  backgroundColor: isLocked ? 'var(--hw-surface-alt)' : 'var(--hw-surface)',
                  borderColor: isActive ? accent.main : 'var(--hw-border)',
                  opacity: isLocked ? 0.8 : 1,
                }}
              >
                {/* Unit Header (interactive toggle ONLY for active/completed; disabled for locked) */}
                <div className="flex items-stretch justify-between gap-2">
                  <button
                    type="button"
                    disabled={!expandable}
                    aria-disabled={!expandable}
                    aria-expanded={isExpanded}
                    onClick={() => toggleUnit(lv.level)}
                    className={`flex min-w-0 flex-1 items-center justify-between gap-3 px-5 py-4 text-left transition-colors ${
                      expandable
                        ? 'cursor-pointer hover:bg-[var(--hw-surface-alt)]/60'
                        : 'cursor-not-allowed'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {/* Refined status glyph */}
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-[1.5px] font-mono-num text-sm font-bold"
                        style={
                          isCompleted
                            ? {
                                backgroundColor: 'var(--hw-green-soft)',
                                borderColor: 'var(--hw-green)',
                                color: 'var(--hw-green-ink)',
                              }
                            : isActive
                              ? {
                                  backgroundColor: accent.soft,
                                  borderColor: accent.main,
                                  color: accent.ink,
                                }
                              : {
                                  backgroundColor: 'var(--hw-surface)',
                                  borderColor: 'var(--hw-border)',
                                  color: 'var(--hw-ink-muted)',
                                }
                        }
                        aria-hidden="true"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : isLocked ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          `0${lv.level}`
                        )}
                      </span>

                      <div className="min-w-0">
                        <h2
                          id={`unit-${lv.level}-heading`}
                          className="truncate font-display text-lg font-bold text-[var(--hw-ink)] sm:text-xl"
                        >
                          {lv.title}
                        </h2>
                        <div className="mt-0.5 text-xs font-semibold text-[var(--hw-ink-muted)]">
                          {isCompleted ? (
                            <span className="text-[var(--hw-green-ink)]">Completed</span>
                          ) : isLocked ? (
                            <span>Locked</span>
                          ) : (
                            <span className="font-mono-num text-[var(--hw-blow-ink)]">
                              {doneCount}/{lessons.length} lessons
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-[var(--hw-ink-muted)]">
                      {expandable ? (
                        isExpanded ? (
                          <ChevronUp className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-5 w-5" aria-hidden="true" />
                        )
                      ) : (
                        <Lock className="h-4 w-4 opacity-60 sm:hidden" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                </div>

                {/* Hairline Unit Progress Bar (visible for active and completed) */}
                {!isLocked && (
                  <div className="h-1.5 w-full bg-[var(--hw-surface-alt)]" aria-hidden="true">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isCompleted ? 'var(--hw-green)' : accent.main,
                      }}
                    />
                  </div>
                )}

                {/* Expanded Body: Clean Editorial 2-Column Lesson Card Grid (non-Duolingo!) */}
                {isExpanded && !isLocked && (
                  <div className="border-t border-[var(--hw-border)] p-4 sm:p-5">
                    {onResetUnit && doneCount > 0 && (
                      <div className="mb-3.5 flex justify-end">
                        {confirmResetUnit === lv.level ? (
                          <div className="flex flex-wrap items-center gap-1.5 rounded-[10px] border border-[var(--hw-draw)] bg-[var(--hw-surface)] px-2.5 py-1 text-xs font-bold text-[var(--hw-ink)]">
                            <span>Reset Unit {lv.level}?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onResetUnit(lessons.map((l) => l.id));
                                setConfirmResetUnit(null);
                              }}
                              className="hw-btn hw-btn-draw min-h-[28px] px-2 text-xs"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetUnit(null)}
                              className="hw-btn hw-btn-surface min-h-[28px] px-2 text-xs"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmResetUnit(lv.level)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-[10px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] px-2.5 py-1 text-xs font-bold text-[var(--hw-ink-muted)] transition-colors hover:border-[var(--hw-draw)] hover:text-[var(--hw-draw-ink)]"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>Reset unit</span>
                          </button>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {lessons.map((lesson) => {
                        const done = progress.completedLessons.includes(lesson.id);
                        const isCurrent = lesson.id === nextLesson.id && !done;
                        const mastery = progress.lessonStars[lesson.id] ?? 0;

                        return (
                          <a
                            key={lesson.id}
                            href={`/l/${getLessonNumber(lesson.id)}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onOpenLesson(lesson.id);
                            }}
                            aria-label={`Lesson ${lv.level}.${lesson.order}: ${lesson.title}${done ? `, completed (${mastery} of 3 stars)` : isCurrent ? ', start next' : ''}`}
                            className="group flex h-full flex-col justify-between rounded-[16px] border-[1.5px] p-4 transition-colors"
                            style={
                              done
                                ? {
                                    backgroundColor: 'var(--hw-green-soft)',
                                    borderColor: 'var(--hw-green)',
                                  }
                                : isCurrent
                                  ? {
                                      backgroundColor: accent.soft,
                                      borderColor: accent.main,
                                    }
                                  : {
                                      backgroundColor: 'var(--hw-surface-alt)',
                                      borderColor: 'var(--hw-border)',
                                    }
                            }
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className="inline-flex h-8 min-w-[34px] items-center justify-center rounded-[10px] px-2 font-mono-num text-xs font-bold"
                                style={{
                                  backgroundColor: done
                                    ? 'var(--hw-green)'
                                    : isCurrent
                                      ? accent.main
                                      : 'var(--hw-surface)',
                                  color: done || isCurrent ? '#ffffff' : 'var(--hw-ink-muted)',
                                }}
                              >
                                {done ? (
                                  <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                                ) : (
                                  `${lv.level}.${lesson.order}`
                                )}
                              </span>

                              <span className="font-mono-num text-xs font-semibold text-[var(--hw-ink-muted)]">
                                {lesson.durationMinutes} min
                              </span>
                            </div>

                            <div className="mt-3 font-display text-base font-bold leading-snug text-[var(--hw-ink)]">
                              {lesson.title}
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              {done && mastery > 0 ? (
                                <div className="flex items-center gap-0.5" aria-label={`${mastery} of 3 stars`}>
                                  {[1, 2, 3].map((s) => (
                                    <Star
                                      key={s}
                                      className={`h-3.5 w-3.5 ${
                                        s <= mastery
                                          ? 'fill-[var(--hw-sun)] text-[var(--hw-sun)]'
                                          : 'text-[var(--hw-border-lip)]'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  ))}
                                </div>
                              ) : (
                                <span
                                  className="text-xs font-bold"
                                  style={{ color: isCurrent ? accent.ink : 'var(--hw-ink-muted)' }}
                                >
                                  {isCurrent ? 'Up next' : lesson.teachingMethod}
                                </span>
                              )}

                              <span
                                className="inline-flex items-center gap-1 font-display text-xs font-bold transition-transform group-hover:translate-x-0.5"
                                style={{
                                  color: done
                                    ? 'var(--hw-green-ink)'
                                    : isCurrent
                                      ? accent.ink
                                      : 'var(--hw-ink)',
                                }}
                              >
                                <span>{done ? 'Review' : isCurrent ? 'Start' : 'Open'}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </div>
                          </a>
                        );
                      })}

                      {/* Balanced 6th Slot Summary Card */}
                      <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--hw-border-lip)] bg-[var(--hw-surface)] p-4 text-center">
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="h-6 w-6 text-[var(--hw-green)]" aria-hidden="true" />
                            <div className="mt-1.5 font-display text-sm font-bold text-[var(--hw-green-ink)]">
                              Unit Complete
                            </div>
                          </>
                        ) : (
                          <>
                            <Star className="h-6 w-6 text-[var(--hw-sun)]" aria-hidden="true" />
                            <div className="mt-1.5 font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                              {lessons.length - doneCount} left in Unit {lv.level}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* RIGHT STICKY RAIL: Progress Summary + Instant 5+5 Note Matrix */}
      {showRightRail && (
        <aside className="hidden space-y-4 lg:sticky lg:top-6 lg:block" aria-label="Daily progress and quick play">
          {/* Clean Hairline Stat Strip */}
          <div className="hw-panel grid grid-cols-3 divide-x divide-[var(--hw-border)] py-3 text-center">
            <div>
              <div className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                <Flame className="h-4 w-4 text-[var(--hw-peach)]" aria-hidden="true" />
                {progress.streakDays}
              </div>
              <div className="text-xs text-[var(--hw-ink-muted)]">Streak</div>
            </div>
            <div>
              <div className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                <Star className="h-4 w-4 fill-[var(--hw-sun)] text-[var(--hw-sun)]" aria-hidden="true" />
                {progress.stars}
              </div>
              <div className="text-xs text-[var(--hw-ink-muted)]">Stars</div>
            </div>
            <div>
              <div className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                <Zap className="h-4 w-4 text-[var(--hw-blow)]" aria-hidden="true" />
                {progress.xp}
              </div>
              <div className="text-xs text-[var(--hw-ink-muted)]">XP</div>
            </div>
          </div>

          {/* Rank & Daily Goal Card (pure typography, zero cartoon mascot) */}
          <div className="hw-panel space-y-4 p-5">
            <div>
              <div className="text-xs font-medium text-[var(--hw-ink-muted)]">Current rank</div>
              <div className="mt-0.5 font-display text-lg font-bold text-[var(--hw-ink)]">
                {rank.current.title}
              </div>
              <div className="text-xs text-[var(--hw-ink-muted)]">
                {rank.next
                  ? `${rank.next.minXp - progress.xp} XP to ${rank.next.title}`
                  : 'Highest rank reached'}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-[var(--hw-ink)]">Daily practice</span>
                <span className="font-mono-num text-[var(--hw-ink-muted)]">
                  {dailyDone} / {dailyGoalTarget}
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-[var(--hw-border)]"
                role="progressbar"
                aria-valuenow={dailyDone}
                aria-valuemin={0}
                aria-valuemax={dailyGoalTarget}
                aria-label="Daily warm-up goal"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${dailyPct}%`, backgroundColor: 'var(--hw-sun)' }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-[var(--hw-ink)]">Rank progress</span>
                <span className="font-mono-num text-[var(--hw-ink-muted)]">{xpPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--hw-border)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${xpPct}%`, backgroundColor: 'var(--hw-blow)' }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Mini 5+5 Note Matrix */}
          <div className="hw-panel space-y-2.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-[var(--hw-ink)]">
                Quick-Play (5+5)
              </span>
              <a
                href="/play"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('play');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--hw-blow-ink)] hover:underline"
              >
                <span>Studio</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <Harmonica2D
              visualMode="holes"
              finishId={progress.selectedFinish}
              activeNote={activeNote}
              onPlayNote={onPlayNote}
              compact
              showKeyboardHints={false}
              layoutMode="five-plus-five"
            />
          </div>

          {/* Clean Quick Jump Links */}
          <div className="hw-panel divide-y divide-[var(--hw-border)] overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--hw-ink)] hover:bg-[var(--hw-surface-alt)]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Gamepad2 className="h-4 w-4 text-[var(--hw-blow)]" aria-hidden="true" />
                <span>Drills &amp; Challenges</span>
              </span>
              <span className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                {progress.completedDrills.length}/{PRACTICE_DRILLS.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                progress.completedSongs.length === 0 && onOpenSong
                  ? onOpenSong(SONGS[0].id)
                  : onNavigate('songs')
              }
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--hw-ink)] hover:bg-[var(--hw-surface-alt)]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Music className="h-4 w-4 text-[var(--hw-draw)]" aria-hidden="true" />
                <span>Songbook</span>
              </span>
              <span className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                {progress.completedSongs.length}/{SONGS.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--hw-ink)] hover:bg-[var(--hw-surface-alt)]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-[var(--hw-ink-muted)]" aria-hidden="true" />
                <span>Sound Studio</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--hw-ink-muted)]" aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
