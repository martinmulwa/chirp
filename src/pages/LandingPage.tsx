// Developed by MULWA
import { ArrowRight, BookOpen, Compass, Moon, Music, Play, Sun, Trophy, Volume2, VolumeX } from 'lucide-react';
import { harmonicaSynth } from '../audio/harmonicaSynth';
import heroArt from '../assets/images/hero.webp';
import { COURSES } from '../data/harmonicaData';
import { CURRICULUM_LESSONS, getLessonsForCourse } from '../data/curriculum';
import { PRACTICE_DRILLS, PRACTICE_TIPS } from '../data/drills';
import { SONGS } from '../data/songs';
import type { BreathDirection, CourseId, LearnerProgress, NavDestination } from '../types';
import { BrandLogo } from '../components/common/BrandLogo';
import {
  KawaiiNoteBuddy,
  ScribbleHeart,
  ScribbleSparkle,
  ScribbleWaveUnderline,
} from '../components/common/KawaiiDoodles';

interface LandingPageProps {
  progress: LearnerProgress;
  isDark: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onStartOrResume: (lessonId?: string) => void;
  onOpenCourse: (courseId: CourseId) => void;
  onNavigate: (dest: NavDestination) => void;
}

const DEMO_NOTES: Array<{ hole: number; dir: BreathDirection; label: string; note: string; solfa: string }> = [
  { hole: 4, dir: 'blow', label: '+4', note: 'C', solfa: 'Do' },
  { hole: 4, dir: 'draw', label: '-4', note: 'D', solfa: 'Re' },
  { hole: 5, dir: 'blow', label: '+5', note: 'E', solfa: 'Mi' },
  { hole: 6, dir: 'blow', label: '+6', note: 'G', solfa: 'Sol' },
];

export function hasSavedSession(progress: LearnerProgress): boolean {
  return (
    progress.completedLessons.length > 0 ||
    progress.completedSongs.length > 0 ||
    progress.completedDrills.length > 0 ||
    progress.stars > 0 ||
    progress.xp >= 10
  );
}

export function LandingPage({
  progress,
  isDark,
  onToggleTheme,
  onToggleSound,
  onStartOrResume,
  onOpenCourse,
  onNavigate,
}: LandingPageProps) {
  const returning = hasSavedSession(progress);
  const nextLesson =
    CURRICULUM_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ??
    CURRICULUM_LESSONS[0];
  const completedCount = progress.completedLessons.length;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Minimal Sticky Top Bar */}
      <header
        className="sticky top-0 z-30 border-b border-[var(--hw-border)]"
        style={{ backgroundColor: 'var(--hw-surface)' }}
      >
        <div className="mx-auto flex h-[62px] max-w-[1140px] items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light day mode' : 'Switch to dark night mode'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] transition-colors hover:border-[var(--hw-pink)]"
            >
              {isDark ? (
                <Sun className="h-[18px] w-[18px] text-[var(--hw-sun)]" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px] text-[var(--hw-lav)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.settings.sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] transition-colors hover:border-[var(--hw-blow)]"
            >
              {progress.settings.sfxEnabled ? (
                <Volume2 className="h-[18px] w-[18px] text-[var(--hw-blow)]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-[18px] w-[18px] text-[var(--hw-draw)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onStartOrResume()}
              className="hidden cursor-pointer whitespace-nowrap px-2.5 font-display text-sm font-semibold text-[var(--hw-ink-muted)] transition-colors hover:text-[var(--hw-ink)] sm:inline-flex"
            >
              Dashboard
            </button>

            <button
              type="button"
              onClick={() => onStartOrResume(returning ? nextLesson.id : undefined)}
              className="hw-btn hw-btn-primary hidden min-h-[38px] px-4 text-sm sm:inline-flex"
            >
              <span>{returning ? 'Resume' : 'Start'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="hw-header-ribbon" aria-hidden="true" />
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1140px] flex-1 flex-col gap-12 px-4 py-10 sm:gap-16 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="inline-flex flex-col">
              <h1 className="font-display text-4xl font-bold leading-[1.08] text-[var(--hw-ink)] sm:text-5xl lg:text-[56px]">
                Learn harmonica.
                <br />
                <span className="text-[var(--hw-draw)]">Love music theory.</span>
              </h1>
              <ScribbleWaveUnderline width={180} color="#ffb703" className="mt-2" />
            </div>

            <p className="max-w-lg text-base leading-relaxed text-[var(--hw-ink-muted)] sm:text-lg">
              Interactive lessons, ear games, and classic songs across 4 courses — from your very first note to expressive improvisation.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartOrResume(returning ? nextLesson.id : undefined)}
                className="hw-btn hw-btn-primary min-h-[50px] px-6 text-base"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>
                  {returning ? 'Resume Learning' : 'Start Learning'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onStartOrResume();
                  onNavigate('play');
                }}
                className="hw-btn hw-btn-surface min-h-[50px] px-5 text-base"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Sound Studio</span>
              </button>
            </div>

            <p className="flex max-w-lg items-start gap-2 text-sm leading-snug text-[var(--hw-ink-muted)]">
              <Music className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-blow)]" aria-hidden="true" />
              <span>
                Bring your own <strong className="font-semibold text-[var(--hw-ink)]">10-hole C diatonic harmonica</strong> to best follow along — or tap the built-in keys anytime.
              </span>
            </p>

            {returning && (
              <div className="inline-flex flex-wrap items-center gap-3 rounded-[14px] border border-[var(--hw-border)] bg-[var(--hw-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--hw-ink)]">
                <span className="font-mono-num text-[var(--hw-blow-ink)]">
                  {completedCount}/{CURRICULUM_LESSONS.length} lessons
                </span>
                <span className="text-[var(--hw-border-lip)]" aria-hidden="true">·</span>
                <span className="font-mono-num text-[var(--hw-sun-ink)]">
                  {progress.stars} {progress.stars === 1 ? 'star' : 'stars'}
                </span>
                <span className="text-[var(--hw-border-lip)]" aria-hidden="true">·</span>
                <span className="font-mono-num text-[var(--hw-green-ink)]">
                  {progress.xp} XP
                </span>
              </div>
            )}
          </div>

          {/* Chirp Bird Mascot + Interactive 4-Note Demo Card */}
          <div className="relative rounded-[24px] border-[1.5px] border-[var(--hw-border)] bg-[var(--hw-surface)] p-6 sm:p-7">
            <ScribbleSparkle size={22} color="#ffb703" className="absolute right-6 top-6 z-10" />
            <ScribbleHeart size={18} color="#ff6fa3" className="absolute left-6 top-8 z-10 -rotate-12" />
            <KawaiiNoteBuddy size={30} color="#2f80ed" className="absolute right-8 top-[102px] z-10 hidden rotate-6 sm:block" />

            <div className="flex flex-col items-center text-center">
              <div className="flex h-[186px] w-[186px] items-center justify-center overflow-hidden rounded-[22px] bg-[#fdf9ed] ring-1 ring-[var(--hw-border)]">
                <img
                  src={heroArt}
                  alt="Minimalist kawaii chibi Chirp yellow songbird waving with a pocket harmonica"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain p-1"
                  decoding="async"
                />
              </div>
              <div className="mt-4 w-full rounded-[16px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] p-3.5">
                <div className="mb-2.5 text-xs font-bold text-[var(--hw-ink-muted)]">
                  Tap to hear a note
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {DEMO_NOTES.map((n) => {
                    const isBlow = n.dir === 'blow';
                    return (
                      <button
                        key={n.label}
                        type="button"
                        onClick={() => harmonicaSynth.playNote(n.hole, n.dir, 0.56)}
                        className="flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-[12px] border-[1.5px] px-1 py-2 transition-transform active:scale-95"
                        style={{
                          backgroundColor: isBlow ? 'var(--hw-blow-soft)' : 'var(--hw-draw-soft)',
                          borderColor: isBlow ? 'var(--hw-blow)' : 'var(--hw-draw)',
                          color: isBlow ? 'var(--hw-blow-ink)' : 'var(--hw-draw-ink)',
                        }}
                      >
                        <span className="font-mono-num text-sm font-bold">{n.label}</span>
                        <span className="text-xs font-semibold">{n.solfa}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Courses Overview */}
        <section className="space-y-4" aria-labelledby="landing-courses-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="landing-courses-heading" className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
              Four Courses
            </h2>
            <button
              type="button"
              onClick={() => onStartOrResume()}
              className="inline-flex cursor-pointer items-center gap-1.5 font-display text-sm font-semibold text-[var(--hw-blow-ink)] hover:underline"
            >
              <span>Browse curriculum</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {COURSES.map((course) => {
              const count = getLessonsForCourse(course.id).length;
              const done = getLessonsForCourse(course.id).filter((l) =>
                progress.completedLessons.includes(l.id),
              ).length;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onOpenCourse(course.id)}
                  className="flex h-full cursor-pointer flex-col items-start rounded-[18px] border-[1.5px] p-4 text-left transition-colors hover:brightness-[0.98]"
                  style={{
                    backgroundColor: course.softBg,
                    borderColor: course.accent,
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs font-bold">
                    <span style={{ color: course.inkColor }}>{course.tier}</span>
                    <span className="font-mono-num text-[var(--hw-ink-muted)]">
                      {done}/{count}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-lg font-bold text-[var(--hw-ink)]">
                    {course.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-[var(--hw-ink)]/85">
                    {course.theoryFocus}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Compact Highlights */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3" aria-label="What is inside">
          <div className="flex items-center gap-4 rounded-[18px] border border-[var(--hw-border)] bg-[var(--hw-surface)] p-5">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"
              style={{ backgroundColor: 'var(--hw-pink-soft)', color: 'var(--hw-draw-ink)' }}
            >
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-xl font-bold text-[var(--hw-ink)]">
                {CURRICULUM_LESSONS.length} Lessons
              </div>
              <div className="text-sm text-[var(--hw-ink-muted)]">Theory woven inside</div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-[18px] border border-[var(--hw-border)] bg-[var(--hw-surface)] p-5">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"
              style={{ backgroundColor: 'var(--hw-sun-soft)', color: 'var(--hw-sun-ink)' }}
            >
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-xl font-bold text-[var(--hw-ink)]">
                {PRACTICE_DRILLS.length} Drills · {PRACTICE_TIPS.length} Tricks
              </div>
              <div className="text-sm text-[var(--hw-ink-muted)]">Practice &amp; ear games</div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-[18px] border border-[var(--hw-border)] bg-[var(--hw-surface)] p-5">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"
              style={{ backgroundColor: 'var(--hw-blow-soft)', color: 'var(--hw-blow-ink)' }}
            >
              <Music className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-xl font-bold text-[var(--hw-ink)]">
                {SONGS.length} Classic Songs
              </div>
              <div className="text-sm text-[var(--hw-ink-muted)]">Tab, staff &amp; tempo</div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[var(--hw-border)] py-5 text-center text-xs font-medium text-[var(--hw-ink-muted)]">
        Chirp · Developed by <span className="font-bold text-[var(--hw-ink)]">MULWA</span>
      </footer>
    </div>
  );
}
