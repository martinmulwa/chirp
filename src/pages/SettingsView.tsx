// Developed by MULWA
import { useState } from 'react';
import { CreditCard, Moon, RotateCcw, ShieldCheck, Sun, Volume2, VolumeX } from 'lucide-react';
import { getLessonsForCourse, getLessonsForLevel } from '../data/curriculum';
import { COURSES, LEVEL_INFOS } from '../data/harmonicaData';
import type { AppSettings, CourseId, LearnerProgress } from '../types';
import { PWAInstallButton } from '../components/common/PWAControls';

interface SettingsViewProps {
  settings: AppSettings;
  progress?: LearnerProgress;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetUnit?: (unitLessonIds: string[]) => void;
  onResetCourse?: (courseLessonIds: string[]) => void;
  onResetAllProgress: () => void;
}

export function SettingsView({
  settings,
  progress,
  onUpdateSettings,
  onResetUnit,
  onResetCourse,
  onResetAllProgress,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>('first-breaths');

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div>
        <div className="text-xs font-bold text-[var(--hw-ink-muted)]">
          Preferences &amp; Accessibility
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-[var(--hw-ink)] sm:text-4xl">
          Settings
        </h1>
      </div>

      {/* Appearance */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
          Look &amp; Theme
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-bold text-[var(--hw-ink)]">Day or Night Universe</div>
            <div className="text-sm text-[var(--hw-ink-muted)]">
              Switch between bright sunny cream and magical starry indigo.
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              aria-pressed={settings.theme === 'light'}
              className={`hw-btn px-4 py-2 text-sm ${
                settings.theme === 'light' ? 'hw-btn-sun' : 'hw-btn-surface'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>Day</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              aria-pressed={settings.theme === 'dark'}
              className={`hw-btn px-4 py-2 text-sm ${
                settings.theme === 'dark' ? 'hw-btn-lav' : 'hw-btn-surface'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>Night</span>
            </button>
          </div>
        </div>
      </section>

      {/* Audio */}
      <section className="hw-panel space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
          Sound &amp; Music
        </h2>

        <label className="block space-y-2">
          <div className="flex items-center justify-between text-sm font-bold text-[var(--hw-ink)]">
            <span className="inline-flex items-center gap-2">
              {settings.masterVolume > 0 && settings.sfxEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              Master Volume
            </span>
            <span className="font-mono-num">{Math.round(settings.masterVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(settings.masterVolume * 100)}
            onChange={(e) =>
              onUpdateSettings({ masterVolume: Number(e.target.value) / 100 })
            }
            className="w-full accent-[var(--hw-blow)]"
            aria-label="Master volume"
          />
        </label>

        <div className="divide-y-2 divide-[var(--hw-border)]">
          <ToggleRow
            label="Harmonica &amp; Celebration Sounds"
            description="Turn off if you are practicing quietly with a real harmonica."
            checked={settings.sfxEnabled}
            onChange={(val) => onUpdateSettings({ sfxEnabled: val })}
          />
          <ToggleRow
            label="Gentle Background Music Box"
            description="Optional soft melody loop that plays while you explore."
            checked={settings.musicEnabled}
            onChange={(val) => onUpdateSettings({ musicEnabled: val })}
          />
        </div>
      </section>

      {/* Accessibility */}
      <section className="hw-panel space-y-2 p-5 sm:p-6">
        <h2 className="mb-2 font-display text-xl font-bold text-[var(--hw-ink)]">
          Accessibility &amp; Performance
        </h2>
        <div className="divide-y-2 divide-[var(--hw-border)]">
          <ToggleRow
            label="2D Compact Mode (Shelved 3D)"
            description="2D harmonica with 5+5 mobile layout is active everywhere for fast loading."
            checked={settings.simple2DMode}
            onChange={(val) => onUpdateSettings({ simple2DMode: val })}
          />
          <ToggleRow
            label="Reduced Motion"
            description="Pauses floating mascot animations and camera transitions."
            checked={settings.reducedMotion}
            onChange={(val) => onUpdateSettings({ reducedMotion: val })}
          />
          <ToggleRow
            label="Larger Text"
            description="Makes instructions and labels easier for young readers."
            checked={settings.largeText}
            onChange={(val) => onUpdateSettings({ largeText: val })}
          />
          <ToggleRow
            label="High Contrast Borders"
            description="Strengthens ink outlines around panels and interactive controls."
            checked={settings.highContrast}
            onChange={(val) => onUpdateSettings({ highContrast: val })}
          />
        </div>
      </section>

      {/* Privacy & Reset */}
      <section className="hw-panel space-y-4 p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-[var(--hw-ink)]">
          Privacy &amp; Saved Data
        </h2>
        <p className="text-base text-[var(--hw-ink-muted)]">
          Chirp does not collect personal information, accounts, or chat messages. All stars, completed lessons, drills, and saved tunes stay privately on this device.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-[var(--hw-ink)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[var(--hw-mint)]" aria-hidden="true" />
            Private on device
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 text-[var(--hw-blow)]" aria-hidden="true" />
            Free · No card required
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton />
        </div>

        {/* Granular Reset by Single Unit or Entire Course */}
        {progress && (onResetUnit || onResetCourse) && (
          <div className="space-y-3 border-t-2 border-[var(--hw-border)] pt-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--hw-ink)]">
                Reset Single Unit or Course
              </h3>
              <p className="text-sm text-[var(--hw-ink-muted)]">
                Replay any unit or entire course cleanly without erasing your other courses, songs, or streak.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select course to manage">
              {COURSES.map((course) => {
                const active = selectedCourseId === course.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedCourseId(course.id);
                      setConfirmKey(null);
                    }}
                    className={`cursor-pointer rounded-[12px] border-[1.5px] px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'text-[var(--hw-ink)]'
                        : 'border-[var(--hw-border)] bg-[var(--hw-surface)] text-[var(--hw-ink-muted)]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: course.softBg, borderColor: course.accent }
                        : undefined
                    }
                  >
                    {course.title}
                  </button>
                );
              })}
            </div>

            {(() => {
              const course = COURSES.find((c) => c.id === selectedCourseId) ?? COURSES[0];
              const courseLessons = getLessonsForCourse(course.id);
              const courseDone = courseLessons.filter((l) =>
                progress.completedLessons.includes(l.id),
              ).length;
              const units = LEVEL_INFOS.filter((lv) => lv.courseId === course.id);
              const courseKey = `course:${course.id}`;

              return (
                <div className="space-y-2 rounded-[14px] border-[1.5px] border-[var(--hw-border)] bg-[var(--hw-surface-alt)] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--hw-border)]">
                    <div>
                      <div className="font-display text-sm font-bold text-[var(--hw-ink)]">
                        {course.title} ({course.tier})
                      </div>
                      <div className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                        {courseDone}/{courseLessons.length} lessons completed
                      </div>
                    </div>
                    {onResetCourse && (
                      confirmKey === courseKey ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onResetCourse(courseLessons.map((l) => l.id));
                              setConfirmKey(null);
                            }}
                            className="hw-btn hw-btn-draw min-h-[34px] px-3 text-xs"
                          >
                            Confirm reset course
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmKey(null)}
                            className="hw-btn hw-btn-surface min-h-[34px] px-3 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={courseDone === 0}
                          onClick={() => setConfirmKey(courseKey)}
                          className="hw-btn hw-btn-surface min-h-[34px] px-3 text-xs"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset course</span>
                        </button>
                      )
                    )}
                  </div>

                  {units.map((lv) => {
                    const unitLessons = getLessonsForLevel(lv.level);
                    const unitDone = unitLessons.filter((l) =>
                      progress.completedLessons.includes(l.id),
                    ).length;
                    const unitKey = `unit:${lv.level}`;
                    return (
                      <div
                        key={lv.level}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--hw-surface)] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-display text-sm font-bold text-[var(--hw-ink)]">
                            Unit {lv.level}: {lv.title}
                          </div>
                          <div className="font-mono-num text-xs text-[var(--hw-ink-muted)]">
                            {unitDone}/{unitLessons.length} completed
                          </div>
                        </div>
                        {onResetUnit && (
                          confirmKey === unitKey ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onResetUnit(unitLessons.map((l) => l.id));
                                  setConfirmKey(null);
                                }}
                                className="hw-btn hw-btn-draw min-h-[32px] px-2.5 text-xs"
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmKey(null)}
                                className="hw-btn hw-btn-surface min-h-[32px] px-2.5 text-xs"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={unitDone === 0}
                              onClick={() => setConfirmKey(unitKey)}
                              className="hw-btn hw-btn-surface min-h-[32px] px-2.5 text-xs"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>Reset unit</span>
                            </button>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="hw-btn hw-btn-surface px-4 py-2 text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Local Progress</span>
          </button>
        ) : (
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--hw-draw)] p-4"
            style={{ borderRadius: '12px', backgroundColor: 'var(--hw-draw-soft)' }}
          >
            <span className="text-sm font-bold text-[var(--hw-ink)]">
              Erase all stars, lessons, and saved tunes on this device?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllProgress();
                  setConfirmReset(false);
                }}
                className="hw-btn hw-btn-draw px-4 py-2 text-sm"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="hw-btn hw-btn-surface px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <div className="text-sm font-bold text-[var(--hw-ink)]">{label}</div>
        <div className="text-xs text-[var(--hw-ink-muted)]">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`hw-btn min-h-[44px] min-w-[72px] px-3.5 text-sm ${
          checked ? 'hw-btn-mint' : 'hw-btn-surface'
        }`}
      >
        {checked ? 'On' : 'Off'}
      </button>
    </div>
  );
}
