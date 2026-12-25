// Developed by MULWA
import { useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Check,
  Compass,
  Drum,
  Flame,
  Globe,
  Headphones,
  Layers,
  Lock,
  Music,
  Printer,
  Settings,
  Share2,
  Star,
  Target,
  Trophy,
  Wind,
  Zap,
} from 'lucide-react';
import { CURRICULUM_LESSONS, getLessonsForCourse } from '../data/curriculum';
import { PRACTICE_DRILLS, SKILL_CHALLENGES } from '../data/drills';
import {
  ACHIEVEMENTS,
  COURSES,
  HARMONICA_FINISHES,
  HARMONICA_HOLES,
  MASCOT_OUTFITS,
  STICKER_ITEMS,
  WORLD_THEMES,
} from '../data/harmonicaData';
import { SONGS } from '../data/songs';
import type { FinishId, LearnerProgress, OutfitId, WorldId } from '../types';
import { pluralize } from '../utils/format';
import {
  computeAccuracyPct,
  getLearnerRank,
  isFinishUnlocked,
  isOutfitUnlocked,
  isWorldUnlocked,
} from '../utils/progressStore';
import { ScribbleSparkle, ScribbleWaveUnderline } from '../components/common/KawaiiDoodles';
import progressArt from '../assets/images/progress.webp';

interface ProgressViewProps {
  progress: LearnerProgress;
  onSelectFinish: (id: FinishId) => void;
  onSelectWorld: (id: WorldId) => void;
  onSelectOutfit: (id: OutfitId) => void;
  onOpenSettings?: () => void;
}

export function ProgressView({
  progress,
  onSelectFinish,
  onSelectWorld,
  onSelectOutfit,
  onOpenSettings,
}: ProgressViewProps) {
  const [subTab, setSubTab] = useState<'overview' | 'customise' | 'parent'>('overview');
  const [shared, setShared] = useState(false);

  const rank = getLearnerRank(progress.xp);
  const accuracyPct = computeAccuracyPct(progress.correctAttempts, progress.totalAttempts);

  const handleShareSummary = async () => {
    const text = `Chirp — ${rank.current.title} (${progress.xp} XP, ${pluralize(progress.stars, 'star')}, ${progress.completedLessons.length}/${CURRICULUM_LESSONS.length} lessons, ${progress.completedSongs.length}/${SONGS.length} songs)`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2200);
    } catch {
      setShared(false);
    }
  };

  const renderIcon = (icon: (typeof ACHIEVEMENTS)[number]['icon']) => {
    switch (icon) {
      case 'note':
        return <Music className="h-5 w-5" aria-hidden="true" />;
      case 'compass':
        return <Compass className="h-5 w-5" aria-hidden="true" />;
      case 'wind':
        return <Wind className="h-5 w-5" aria-hidden="true" />;
      case 'trophy':
        return <Trophy className="h-5 w-5" aria-hidden="true" />;
      case 'music':
        return <Music className="h-5 w-5" aria-hidden="true" />;
      case 'drum':
        return <Drum className="h-5 w-5" aria-hidden="true" />;
      case 'brain':
        return <Brain className="h-5 w-5" aria-hidden="true" />;
      case 'globe':
        return <Globe className="h-5 w-5" aria-hidden="true" />;
      case 'flame':
        return <Flame className="h-5 w-5" aria-hidden="true" />;
      case 'target':
        return <Target className="h-5 w-5" aria-hidden="true" />;
      case 'star':
        return <Star className="h-5 w-5" aria-hidden="true" />;
      case 'award':
        return <Award className="h-5 w-5" aria-hidden="true" />;
      case 'headphones':
        return <Headphones className="h-5 w-5" aria-hidden="true" />;
      case 'book':
        return <BookOpen className="h-5 w-5" aria-hidden="true" />;
      case 'layers':
        return <Layers className="h-5 w-5" aria-hidden="true" />;
      case 'zap':
        return <Zap className="h-5 w-5" aria-hidden="true" />;
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="hw-panel-ink overflow-hidden">
        <div className="grid items-center gap-5 p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="inline-flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--hw-ink)] sm:text-3xl">
                  Profile &amp; Progress
                </h1>
                <ScribbleSparkle size={18} color="#ff6fa3" />
              </div>
              <ScribbleWaveUnderline width={118} color="#ff8a4c" className="mt-0.5" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-lg font-bold text-[var(--hw-ink)]">
                  {rank.current.title}
                </span>
                <span className="font-mono-num text-sm font-semibold text-[var(--hw-ink-muted)]">
                  {rank.next ? `${progress.xp} / ${rank.next.minXp} XP` : `${progress.xp} XP · Max Rank`}
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--hw-border)]"
                role="progressbar"
                aria-valuenow={rank.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Rank XP progress"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${rank.progressPct}%`, backgroundColor: 'var(--hw-blow)' }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleShareSummary}
                className="hw-btn hw-btn-surface min-h-[40px] px-4 text-sm"
              >
                {shared ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--hw-green)]" aria-hidden="true" />
                    <span>Summary Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span>Share Progress</span>
                  </>
                )}
              </button>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="hw-btn hw-btn-surface min-h-[40px] px-3.5 text-sm sm:hidden"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  <span>Settings</span>
                </button>
              )}
            </div>
          </div>

          <div className="hw-art-frame aspect-[16/9] max-h-[200px] w-full">
            <img
              src={progressArt}
              alt="Minimalist kawaii chibi Chirp yellow songbird wearing a golden crown holding a trophy cup with pastel sparkles"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain p-1"
            />
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          aria-pressed={subTab === 'overview'}
          className={`hw-btn min-h-[44px] px-4 text-sm ${
            subTab === 'overview' ? 'hw-btn-sun' : 'hw-btn-surface'
          }`}
        >
          Achievements &amp; Stats
        </button>
        <button
          type="button"
          onClick={() => setSubTab('customise')}
          aria-pressed={subTab === 'customise'}
          className={`hw-btn min-h-[44px] px-4 text-sm ${
            subTab === 'customise' ? 'hw-btn-sun' : 'hw-btn-surface'
          }`}
        >
          Customise
        </button>
        <button
          type="button"
          onClick={() => setSubTab('parent')}
          aria-pressed={subTab === 'parent'}
          className={`hw-btn min-h-[44px] px-4 text-sm ${
            subTab === 'parent' ? 'hw-btn-sun' : 'hw-btn-surface'
          }`}
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print Sheet</span>
        </button>
      </div>

      {subTab === 'overview' ? (
        <>
          {/* Real Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Stars Earned</div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                <Star className="h-5 w-5 fill-[var(--hw-sun)] text-[var(--hw-ink-outline)]" aria-hidden="true" />
                {progress.stars}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Practice Streak</div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-mono-num text-2xl font-bold text-[var(--hw-draw-ink)]">
                <Flame className="h-5 w-5" aria-hidden="true" />
                {pluralize(progress.streakDays, 'day')}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Accuracy</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {progress.totalAttempts > 0 ? `${accuracyPct}%` : '—'}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Best Note Streak</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-mint)]">
                {progress.bestNoteStreak}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Lessons</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {progress.completedLessons.length}/{CURRICULUM_LESSONS.length}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Drills</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {progress.completedDrills.length}/{PRACTICE_DRILLS.length}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Songs</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {progress.completedSongs.length}/{SONGS.length}
              </div>
            </div>
            <div className="hw-panel p-4">
              <div className="text-xs font-bold text-[var(--hw-ink-muted)]">Challenges</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[var(--hw-ink)]">
                {progress.completedChallenges.length}/{SKILL_CHALLENGES.length}
              </div>
            </div>
          </div>

          {/* 4-Course Progress Breakdown */}
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              Courses Progress
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {COURSES.map((course) => {
                const courseLessons = getLessonsForCourse(course.id);
                const done = courseLessons.filter((l) =>
                  progress.completedLessons.includes(l.id),
                ).length;
                const pct = courseLessons.length > 0 ? Math.round((done / courseLessons.length) * 100) : 0;
                return (
                  <div key={course.id} className="hw-panel space-y-2 p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: course.inkColor }}>
                        {course.tier}
                      </span>
                      <span className="font-mono-num text-xs font-bold text-[var(--hw-ink-muted)]">
                        {done}/{courseLessons.length}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--hw-ink)]">
                      {course.title}
                    </h3>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--hw-surface-alt)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: course.accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 20 Achievements */}
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              {pluralize(progress.achievements.length, 'Trophy', 'Trophies')} Earned (of {ACHIEVEMENTS.length})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ACHIEVEMENTS.map((ach) => {
                const earned = progress.achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`hw-panel flex flex-col gap-2 p-4 ${
                      earned ? 'border-[var(--hw-ink-outline)]' : 'opacity-70'
                    }`}
                    style={{
                      backgroundColor: earned ? 'var(--hw-sun-soft)' : 'var(--hw-surface)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--hw-ink-outline)] text-white"
                        style={{
                          backgroundColor: earned ? ach.color : 'var(--hw-border)',
                          borderRadius: '10px',
                        }}
                      >
                        {renderIcon(ach.icon)}
                      </div>
                      {earned && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--hw-mint)]">
                          <Check className="h-4 w-4" aria-hidden="true" /> Earned
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--hw-ink)]">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-[var(--hw-ink-muted)]">{ach.description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 8 Stickers */}
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
              Sticker Board
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
              {STICKER_ITEMS.map((st) => {
                const unlocked = progress.stars >= st.unlockStars;
                return (
                  <div
                    key={st.id}
                    className="hw-panel flex flex-col items-center p-3.5 text-center"
                    style={{
                      backgroundColor: unlocked ? 'var(--hw-surface)' : 'var(--hw-surface-alt)',
                    }}
                  >
                    <div
                      className="flex h-11 w-11 items-center justify-center border-2 border-[var(--hw-ink-outline)] font-display text-lg font-bold text-white"
                      style={{
                        backgroundColor: unlocked ? st.color : 'var(--hw-border)',
                        borderRadius: '10px',
                      }}
                    >
                      {unlocked ? '♪' : <Lock className="h-4 w-4 text-[var(--hw-ink)]" aria-hidden="true" />}
                    </div>
                    <div className="mt-2 font-display text-xs font-bold text-[var(--hw-ink)]">
                      {st.name}
                    </div>
                    <div className="text-xs font-semibold text-[var(--hw-ink-muted)]">
                      {unlocked ? 'Collected' : `${st.unlockStars}★`}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : subTab === 'parent' ? (
        <div className="space-y-6">
          <div className="hw-panel-ink flex flex-wrap items-center justify-between gap-4 p-5 no-print">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
                Printable Practice Sheet
              </h2>
              <p className="mt-1 max-w-xl text-sm text-[var(--hw-ink-muted)]">
                Clean one-page C harmonica guide for the music stand. Zero data leaves this device.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="hw-btn hw-btn-sun min-h-[44px] px-5 text-sm"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Sheet</span>
            </button>
          </div>

          <section className="print-sheet hw-panel space-y-5 p-6">
            <div className="border-b-2 border-[var(--hw-ink-outline)] pb-3">
              <h2 className="font-display text-2xl font-bold text-[var(--hw-ink)]">
                Chirp — Daily Reference (Key of C)
              </h2>
              <p className="mt-1 text-sm text-[var(--hw-ink-muted)]">
                10-hole C diatonic Richter tuning · Keep sessions calm and joyful (5–10 minutes a day).
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                1. Standard 10-Hole C Harmonica Note Map
              </h3>
              <div className="mt-2 hidden sm:block">
                <table className="w-full border-collapse border-2 border-[var(--hw-ink-outline)] text-center text-sm">
                  <thead>
                    <tr className="bg-[var(--hw-surface-alt)]">
                      <th className="border border-[var(--hw-ink-outline)] p-2 font-bold">Hole</th>
                      {HARMONICA_HOLES.map((h) => (
                        <th key={h.hole} className="border border-[var(--hw-ink-outline)] p-2 font-mono-num font-bold">
                          {h.hole}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-[var(--hw-ink-outline)] p-2 font-bold text-[var(--hw-blow-ink)]">
                        Blow ↑
                      </td>
                      {HARMONICA_HOLES.map((h) => (
                        <td key={h.hole} className="border border-[var(--hw-ink-outline)] p-2 font-mono-num font-semibold">
                          {h.blowLabel}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="border border-[var(--hw-ink-outline)] p-2 font-bold text-[var(--hw-draw-ink)]">
                        Draw ↓
                      </td>
                      {HARMONICA_HOLES.map((h) => (
                        <td key={h.hole} className="border border-[var(--hw-ink-outline)] p-2 font-mono-num font-semibold">
                          {h.drawLabel}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5 sm:hidden">
                {HARMONICA_HOLES.map((h) => (
                  <div
                    key={h.hole}
                    className="border-2 border-[var(--hw-ink-outline)] p-1.5 text-center font-mono-num text-xs"
                    style={{ borderRadius: '10px', backgroundColor: 'var(--hw-surface)' }}
                  >
                    <div className="font-extrabold text-[var(--hw-ink)]">#{h.hole}</div>
                    <div className="font-bold text-[var(--hw-blow-ink)]">↑{h.blowLabel}</div>
                    <div className="font-bold text-[var(--hw-draw-ink)]">↓{h.drawLabel}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                  2. C Major Scale (Middle Octave)
                </h3>
                <p className="font-mono-num text-sm font-bold text-[var(--hw-ink)]">
                  4↑(Do) · 4↓(Re) · 5↑(Mi) · 5↓(Fa) · 6↑(Sol) · 6↓(La) · 7↓(Ti) · 7↑(Do)
                </p>
                <p className="text-sm text-[var(--hw-ink-muted)]">
                  Remember the <strong>Hole 7 swap</strong>: Draw (Ti) comes before Blow (Do).
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                  3. Gentle 5-Minute Routine
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--hw-ink)]">
                  <li>Sit tall, drop shoulders, breathe from the belly.</li>
                  <li>Play 4↑ Blow and 4↓ Draw gently like a soft sigh.</li>
                  <li>Listen once and hum a melody before playing.</li>
                  <li>Clap one rhythm card (Ta / Ti-Ti / Ta-a / Shh).</li>
                  <li>Celebrate one clear note — never rush.</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile Emblem Styles */}
          <section className="hw-panel space-y-4 p-5">
            <h2 className="font-display text-lg font-bold text-[var(--hw-ink)]">
              Milestone Emblems
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {MASCOT_OUTFITS.map((o, idx) => {
                const unlocked = isOutfitUnlocked(o.id, progress.stars);
                const active = progress.selectedOutfit === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectOutfit(o.id)}
                    className={`flex flex-col items-center rounded-[12px] border p-3.5 text-center transition-colors ${
                      active
                        ? 'border-[var(--hw-blow)] bg-[var(--hw-blow-soft)]'
                        : 'border-[var(--hw-border)] bg-[var(--hw-surface-alt)] hover:border-[var(--hw-border-lip)]'
                    } ${!unlocked ? 'opacity-55' : ''}`}
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full border font-mono-num text-sm font-bold"
                      style={{
                        borderColor: active ? 'var(--hw-blow)' : 'var(--hw-border-lip)',
                        color: active ? 'var(--hw-blow-ink)' : 'var(--hw-ink)',
                        backgroundColor: 'var(--hw-surface)',
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span className="mt-2 font-display text-xs font-semibold text-[var(--hw-ink)]">
                      {o.name}
                    </span>
                    <span className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                      {active ? 'Selected' : unlocked ? 'Select' : `${o.unlockStars}★`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Harmonica Finishes */}
          <section className="hw-panel space-y-4 p-5">
            <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
              Harmonica Designs
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HARMONICA_FINISHES.map((f) => {
                const unlocked = isFinishUnlocked(f.id, progress.stars);
                const active = progress.selectedFinish === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectFinish(f.id)}
                    className={`flex items-center gap-3 border-2 p-4 text-left ${
                      active
                        ? 'border-[var(--hw-ink-outline)] bg-[var(--hw-sun-soft)]'
                        : 'border-[var(--hw-border)] bg-[var(--hw-surface-alt)] hover:border-[var(--hw-ink-outline)]'
                    } ${!unlocked ? 'opacity-60' : ''}`}
                    style={{ borderRadius: '12px' }}
                  >
                    <div
                      className="h-10 w-12 shrink-0 border-2 border-[var(--hw-ink-outline)]"
                      style={{ backgroundColor: f.combColor, borderRadius: '12px' }}
                    />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[var(--hw-ink)]">
                        {f.name}
                      </div>
                      <div className="text-xs text-[var(--hw-ink-muted)]">
                        {active ? 'Equipped' : unlocked ? f.description : `Unlock at ${pluralize(f.unlockStars, 'star')}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Studio Themes */}
          <section className="hw-panel space-y-4 p-5">
            <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
              Studio Themes
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WORLD_THEMES.map((w) => {
                const unlocked = isWorldUnlocked(w.id, progress.stars);
                const active = progress.selectedWorld === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectWorld(w.id)}
                    className={`flex flex-col items-start border-2 p-4 text-left ${
                      active
                        ? 'border-[var(--hw-ink-outline)] bg-[var(--hw-sun-soft)]'
                        : 'border-[var(--hw-border)] bg-[var(--hw-surface-alt)] hover:border-[var(--hw-ink-outline)]'
                    } ${!unlocked ? 'opacity-60' : ''}`}
                    style={{ borderRadius: '12px' }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-display text-base font-bold text-[var(--hw-ink)]">
                        {w.name}
                      </span>
                      <span
                        className="h-4 w-4 border border-[var(--hw-ink-outline)]"
                        style={{ backgroundColor: w.accent, borderRadius: '12px' }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                      {unlocked ? w.shortDesc : `Unlock at ${pluralize(w.unlockStars, 'star')}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
