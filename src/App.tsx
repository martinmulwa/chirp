// Developed by MULWA
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Flame,
  Gamepad2,
  Home,
  Moon,
  Music,
  Music2,
  Settings,
  Share2,
  Star,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { harmonicaSynth } from './audio/harmonicaSynth';
import { BrandLogo } from './components/common/BrandLogo';
import { KawaiiLoader } from './components/common/KawaiiLoader';
import { OfflineIndicator } from './components/common/PWAControls';
import { getLessonById, getLessonNumber, resolveLessonRouteParam } from './data/curriculum';
import { KEYBOARD_HOLE_KEYS } from './data/harmonicaData';
import { getSongById } from './data/songs';
import { HomeView } from './pages/HomeView';
import { LandingPage } from './pages/LandingPage';
import type {
  AppSettings,
  BreathDirection,
  CourseId,
  FinishId,
  HarmonicaVisualMode,
  LearnerProgress,
  NavDestination,
  NoteEvent,
  OutfitId,
  PracticeTab,
  SavedMelody,
  WorldId,
} from './types';
import {
  claimChallenge,
  completeDrill,
  completeLesson,
  completeSong,
  createInitialProgress,
  isStorageAvailable,
  loadProgress,
  recordAttempt,
  recordGameWin,
  recordNotePlayed,
  resetCourseProgress,
  resetUnitProgress,
  saveProgress,
} from './utils/progressStore';
import { buildPath, parsePathname } from './utils/router';

// Lazy-load secondary pages so initial load stays blazing fast (zero Three.js!).
const LearnMapView = lazy(() =>
  import('./pages/LearnMapView').then((m) => ({ default: m.LearnMapView })),
);
const LessonView = lazy(() =>
  import('./pages/LessonView').then((m) => ({ default: m.LessonView })),
);
const PracticeGamesView = lazy(() =>
  import('./pages/PracticeGamesView').then((m) => ({ default: m.PracticeGamesView })),
);
const TheoryView = lazy(() =>
  import('./pages/TheoryView').then((m) => ({ default: m.TheoryView })),
);
const SongsView = lazy(() =>
  import('./pages/SongsView').then((m) => ({ default: m.SongsView })),
);
const PlaygroundView = lazy(() =>
  import('./pages/PlaygroundView').then((m) => ({ default: m.PlaygroundView })),
);
const ProgressView = lazy(() =>
  import('./pages/ProgressView').then((m) => ({ default: m.ProgressView })),
);
const SettingsView = lazy(() =>
  import('./pages/SettingsView').then((m) => ({ default: m.SettingsView })),
);

function readInitialRoute() {
  if (typeof window === 'undefined') {
    return parsePathname('/');
  }
  return parsePathname(window.location.pathname);
}

export default function App() {
  const initialRoute = useRef(readInitialRoute()).current;
  const [progress, setProgress] = useState<LearnerProgress>(() => loadProgress());
  const [destination, setDestination] = useState<NavDestination>(initialRoute.destination);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(() =>
    resolveLessonRouteParam(initialRoute.lessonId),
  );
  const [activeSongId, setActiveSongId] = useState<string | null>(initialRoute.songId);
  const [practiceTab, setPracticeTab] = useState<PracticeTab>(initialRoute.practiceTab ?? 'drills');
  const [activeNote, setActiveNote] = useState<NoteEvent | null>(null);
  const [lastNoteSeq, setLastNoteSeq] = useState(0);
  const [exploded, setExploded] = useState(0);
  const [visualMode, setVisualMode] = useState<HarmonicaVisualMode>('holes');
  const [selectedDirection, setSelectedDirection] = useState<BreathDirection>('blow');
  const [showBreakTip, setShowBreakTip] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [storageBlocked] = useState<boolean>(() => !isStorageAvailable());
  const [isNotFound, setIsNotFound] = useState<boolean>(initialRoute.notFound);
  const [showLanding, setShowLanding] = useState<boolean>(
    () => !initialRoute.notFound && initialRoute.destination === 'home' && !loadProgress().welcomed,
  );
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId | null>(null);

  const noteClearTimer = useRef<number | null>(null);
  const isLessonFullscreen = destination === 'learn' && Boolean(activeLessonId) && !isNotFound;

  // Sync browser Back / Forward buttons with app route state
  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePathname(window.location.pathname);
      setShowLanding(false);
      setIsNotFound(parsed.notFound);
      setDestination(parsed.destination);
      setActiveLessonId(resolveLessonRouteParam(parsed.lessonId));
      setActiveSongId(parsed.songId);
      if (parsed.practiceTab) setPracticeTab(parsed.practiceTab);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const pushRoute = useCallback(
    (
      dest: NavDestination,
      opts?: { lessonId?: string | null; songId?: string | null; practiceTab?: PracticeTab | null },
    ) => {
      const resolvedLessonId = resolveLessonRouteParam(opts?.lessonId ?? null);
      setIsNotFound(false);
      setShowLanding(false);
      setDestination(dest);
      setActiveLessonId(resolvedLessonId);
      setActiveSongId(opts?.songId ?? null);
      if (opts?.practiceTab) setPracticeTab(opts.practiceTab);
      const nextPath = buildPath(dest, {
        ...opts,
        lessonId: resolvedLessonId,
        lessonNumber: resolvedLessonId ? getLessonNumber(resolvedLessonId) : null,
      });
      if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    },
    [],
  );

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [destination, activeLessonId, activeSongId, practiceTab]);

  useEffect(() => {
    const root = document.documentElement;
    const { theme, reducedMotion, largeText, highContrast } = progress.settings;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('reduced-motion', reducedMotion);
    root.classList.toggle('large-text', largeText);
    root.classList.toggle('high-contrast', highContrast);
  }, [progress.settings]);

  useEffect(() => {
    harmonicaSynth.setVolume(progress.settings.masterVolume);
    harmonicaSynth.setSfxEnabled(progress.settings.sfxEnabled);
    harmonicaSynth.setBackgroundMusic(progress.settings.musicEnabled);
  }, [
    progress.settings.masterVolume,
    progress.settings.sfxEnabled,
    progress.settings.musicEnabled,
  ]);

  useEffect(() => {
    if (isNotFound) {
      document.title = 'Page Not Found — Chirp';
      return;
    }
    if (destination === 'learn' && activeLessonId) {
      const lesson = getLessonById(activeLessonId);
      document.title = `${lesson ? lesson.title : 'Lesson'} — Chirp`;
      return;
    }
    if (destination === 'songs' && activeSongId) {
      const song = getSongById(activeSongId);
      document.title = `${song ? song.title : 'Song'} — Chirp`;
      return;
    }
    const labels: Record<NavDestination, string> = {
      home: 'Chirp — Learn Harmonica & Music Theory',
      learn: 'Courses & Path — Chirp',
      practice: 'Practice, Drills & Tricks — Chirp',
      theory: 'Music Theory Lab — Chirp',
      songs: 'Songbook — Chirp',
      play: 'Sound Studio — Chirp',
      progress: 'Profile & Progress — Chirp',
      settings: 'Settings — Chirp',
    };
    document.title = labels[destination];
  }, [destination, activeLessonId, activeSongId, isNotFound]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowBreakTip(true);
    }, 15 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePlayNote = useCallback((hole: number, direction: BreathDirection) => {
    harmonicaSynth.playNote(hole, direction, 0.56);
    setActiveNote({ hole, direction });
    setLastNoteSeq((s) => s + 1);
    setProgress((prev) => recordNotePlayed(prev, hole, direction));

    if (noteClearTimer.current !== null) {
      window.clearTimeout(noteClearTimer.current);
    }
    noteClearTimer.current = window.setTimeout(() => {
      setActiveNote(null);
    }, 620);
  }, []);

  // Global keyboard shortcuts: 1-0 Blow, Shift + 1-0 Draw
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const keyIdx = KEYBOARD_HOLE_KEYS.indexOf(e.key);
      if (keyIdx !== -1) {
        const hole = keyIdx + 1;
        const dir: BreathDirection = e.shiftKey ? 'draw' : 'blow';
        e.preventDefault();
        handlePlayNote(hole, dir);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayNote]);

  const navigateTo = (dest: NavDestination) => {
    pushRoute(dest, dest === 'practice' ? { practiceTab } : undefined);
  };

  const openLesson = (lessonId: string) => {
    pushRoute('learn', { lessonId });
  };

  const openSong = (songId: string) => {
    pushRoute('songs', { songId });
  };

  const handlePracticeTabChange = (tab: PracticeTab) => {
    pushRoute('practice', { practiceTab: tab });
  };

  const handleCompleteLesson = (
    lessonId: string,
    starsReward: number,
    masteryStars: 1 | 2 | 3 = 3,
  ) => {
    setProgress((prev) => completeLesson(prev, lessonId, starsReward, masteryStars));
  };

  const handleCompleteSong = (
    songId: string,
    starsReward: number,
    masteryStars: 1 | 2 | 3 = 3,
  ) => {
    setProgress((prev) => completeSong(prev, songId, starsReward, masteryStars));
  };

  const handleCompleteDrill = (
    drillId: string,
    starsReward: number,
    masteryStars: 1 | 2 | 3 = 3,
  ) => {
    setProgress((prev) => completeDrill(prev, drillId, starsReward, masteryStars));
  };

  const handleClaimChallenge = (
    challengeId: string,
    starsReward: number,
    xpReward: number,
  ) => {
    setProgress((prev) => claimChallenge(prev, challengeId, starsReward, xpReward));
    harmonicaSynth.playSuccess();
  };

  const handleRecordAttempt = useCallback((correct: boolean) => {
    setProgress((prev) => recordAttempt(prev, correct));
  }, []);

  const handleWinGame = (
    game: keyof LearnerProgress['gamesWon'],
    starsReward: number,
  ) => {
    setProgress((prev) => recordGameWin(prev, game, starsReward));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleSelectFinish = (id: FinishId) => {
    setProgress((prev) => ({ ...prev, selectedFinish: id }));
  };

  const handleSelectWorld = (id: WorldId) => {
    setProgress((prev) => ({ ...prev, selectedWorld: id }));
  };

  const handleSelectOutfit = (id: OutfitId) => {
    setProgress((prev) => ({ ...prev, selectedOutfit: id }));
  };

  const handleSaveMelody = (melody: SavedMelody) => {
    setProgress((prev) => ({
      ...prev,
      savedMelodies: [melody, ...prev.savedMelodies],
    }));
  };

  const handleDeleteMelody = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedMelodies: prev.savedMelodies.filter((m) => m.id !== id),
    }));
  };

  const handleResetUnit = useCallback((unitLessonIds: string[]) => {
    setProgress((prev) => resetUnitProgress(prev, unitLessonIds));
  }, []);

  const handleResetCourse = useCallback((courseLessonIds: string[]) => {
    setProgress((prev) => resetCourseProgress(prev, courseLessonIds));
  }, []);

  const handleResetAllProgress = () => {
    const keepSettings = progress.settings;
    const fresh = createInitialProgress();
    setProgress({
      ...fresh,
      welcomed: true,
      settings: keepSettings,
    });
  };

  const handleShareLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const sidebarItems: {
    id: NavDestination;
    label: string;
    icon: typeof Home;
    href: string;
    activeBg: string;
    activeBorder: string;
    activeText: string;
  }[] = [
    { id: 'home', label: 'Learn', icon: Home, href: '/', activeBg: 'var(--hw-pink-soft)', activeBorder: 'var(--hw-pink)', activeText: 'var(--hw-draw-ink)' },
    { id: 'practice', label: 'Practice', icon: Gamepad2, href: '/practice', activeBg: 'var(--hw-sun-soft)', activeBorder: 'var(--hw-sun)', activeText: 'var(--hw-sun-ink)' },
    { id: 'theory', label: 'Theory', icon: Music2, href: '/theory', activeBg: 'var(--hw-lav-soft)', activeBorder: 'var(--hw-lav)', activeText: 'var(--hw-lav-ink)' },
    { id: 'songs', label: 'Songs', icon: Music, href: '/songs', activeBg: 'var(--hw-blow-soft)', activeBorder: 'var(--hw-blow)', activeText: 'var(--hw-blow-ink)' },
    { id: 'play', label: 'Studio', icon: Compass, href: '/play', activeBg: 'var(--hw-mint-soft)', activeBorder: 'var(--hw-green)', activeText: 'var(--hw-green-ink)' },
    { id: 'progress', label: 'Profile', icon: Trophy, href: '/progress', activeBg: 'var(--hw-peach-soft)', activeBorder: 'var(--hw-peach)', activeText: 'var(--hw-sun-ink)' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/settings', activeBg: 'var(--hw-surface-alt)', activeBorder: 'var(--hw-border-lip)', activeText: 'var(--hw-ink)' },
  ];

  const mobileTabs: { id: NavDestination; label: string; icon: typeof Home; href: string }[] = [
    { id: 'home', label: 'Learn', icon: BookOpen, href: '/' },
    { id: 'practice', label: 'Practice', icon: Gamepad2, href: '/practice' },
    { id: 'songs', label: 'Songs', icon: Music, href: '/songs' },
    { id: 'play', label: 'Studio', icon: Compass, href: '/play' },
    { id: 'progress', label: 'Profile', icon: Trophy, href: '/progress' },
  ];

  const handleStartOrResume = (lessonId?: string) => {
    setProgress((prev) => (prev.welcomed ? prev : { ...prev, welcomed: true }));
    setShowLanding(false);
    if (lessonId) {
      openLesson(lessonId);
    } else {
      navigateTo('home');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleOpenCourseFromLanding = (courseId: CourseId) => {
    setProgress((prev) => (prev.welcomed ? prev : { ...prev, welcomed: true }));
    setSelectedCourseId(courseId);
    setShowLanding(false);
    navigateTo('home');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const isDark = progress.settings.theme === 'dark';
  const navActiveId: NavDestination = destination === 'learn' ? 'home' : destination;

  if (showLanding) {
    return (
      <LandingPage
        progress={progress}
        isDark={isDark}
        onToggleTheme={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
        onToggleSound={() => updateSettings({ sfxEnabled: !progress.settings.sfxEnabled })}
        onStartOrResume={handleStartOrResume}
        onOpenCourse={handleOpenCourseFromLanding}
        onNavigate={(dest) => {
          setProgress((prev) => (prev.welcomed ? prev : { ...prev, welcomed: true }));
          setShowLanding(false);
          navigateTo(dest);
        }}
      />
    );
  }

  return (
    <div
      className="min-h-screen flex bg-[var(--hw-bg)] text-[var(--hw-ink)]"
      data-current-view={isNotFound ? '404' : activeLessonId ? 'lesson' : destination}
    >
      <a href="#main-content" className="skip-link no-print">
        Skip to main content
      </a>

      {/* SIGNATURE DUOLINGO PERSISTENT LEFT SIDEBAR (hidden inside fullscreen lessons) */}
      {!isLessonFullscreen && (
        <aside
          aria-label="Primary navigation"
          className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-[76px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[var(--hw-border)] md:px-2.5 md:py-5 lg:w-[232px] lg:px-4 no-print"
          style={{ backgroundColor: 'var(--hw-surface)' }}
        >
          <div className="space-y-6">
            <div className="flex justify-center px-1 lg:justify-start">
              <div className="hidden lg:block">
                <BrandLogo onClick={() => { setShowLanding(true); window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior }); }} />
              </div>
              <div className="lg:hidden">
                <BrandLogo compact onClick={() => { setShowLanding(true); window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior }); }} />
              </div>
            </div>

            <nav className="flex flex-col gap-1" aria-label="Main sections">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = navActiveId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(item.id);
                    }}
                    aria-current={active ? 'page' : undefined}
                    title={item.label}
                    className="flex min-h-[44px] items-center justify-center gap-3 rounded-[14px] border-[1.5px] px-3 font-display text-sm font-bold transition-all lg:justify-start"
                    style={
                      active
                        ? {
                            backgroundColor: item.activeBg,
                            borderColor: item.activeBorder,
                            color: item.activeText,
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'transparent',
                            color: 'var(--hw-ink-muted)',
                          }
                    }
                  >
                    <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Fixed Bottom Utility Row: Theme + Sound */}
          <div className="flex flex-col items-center gap-2 border-t border-[var(--hw-border)] pt-4 lg:flex-row lg:justify-between">
            <div className="flex flex-col gap-2 lg:flex-row">
              <button
                type="button"
                onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
                aria-label={isDark ? 'Switch to light day mode' : 'Switch to dark night mode'}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[var(--hw-surface-alt)]"
              >
                {isDark ? (
                  <Sun className="h-[19px] w-[19px] text-[var(--hw-sun)]" aria-hidden="true" />
                ) : (
                  <Moon className="h-[19px] w-[19px] text-[var(--hw-lav)]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ sfxEnabled: !progress.settings.sfxEnabled })}
                aria-label={progress.settings.sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
                title={progress.settings.sfxEnabled ? 'Sound on' : 'Sound muted'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[var(--hw-surface-alt)]"
              >
                {progress.settings.sfxEnabled ? (
                  <Volume2 className="h-[19px] w-[19px] text-[var(--hw-blow)]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-[19px] w-[19px] text-[var(--hw-draw)]" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleShareLink}
              aria-label="Copy link to this page"
              title="Copy link"
              className="hidden h-10 items-center gap-1.5 rounded-[12px] px-2.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:bg-[var(--hw-surface-alt)] hover:text-[var(--hw-ink)] lg:inline-flex"
            >
              {copiedLink ? (
                <Check className="h-4 w-4 text-[var(--hw-green)]" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </aside>
      )}

      {/* RIGHT CONTENT COLUMN */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Subtle Pastel Marker Top Ribbon (desktop) */}
        {!isLessonFullscreen && (
          <div className="hw-header-ribbon hidden md:block no-print" aria-hidden="true" />
        )}

        {/* Sleek Playful Mobile Top Header (hidden on md+ and inside fullscreen lessons) */}
        {!isLessonFullscreen && (
          <header
            className="sticky top-0 z-30 border-b border-[var(--hw-border)] md:hidden no-print"
            style={{ backgroundColor: 'var(--hw-surface)' }}
          >
            <div className="flex h-[60px] items-center justify-between gap-2 px-3 min-[390px]:px-4">
              <BrandLogo
                size="sm"
                onClick={() => {
                  setShowLanding(true);
                  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
                }}
              />

              <div className="flex shrink-0 items-center gap-1.5 min-[390px]:gap-2">
                <span
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[10px] px-2 font-mono-num text-xs font-bold"
                  style={{ backgroundColor: 'var(--hw-peach-soft)', color: 'var(--hw-sun-ink)' }}
                  aria-label={`${progress.streakDays} day streak`}
                >
                  <Flame className="h-3.5 w-3.5 shrink-0 fill-[var(--hw-peach)]/30 text-[var(--hw-peach)]" aria-hidden="true" />
                  {progress.streakDays}
                </span>
                <span
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[10px] px-2 font-mono-num text-xs font-bold"
                  style={{ backgroundColor: 'var(--hw-sun-soft)', color: 'var(--hw-sun-ink)' }}
                  aria-label={`${progress.stars} stars`}
                >
                  <Star className="h-3.5 w-3.5 shrink-0 fill-[var(--hw-sun)] text-[var(--hw-sun)]" aria-hidden="true" />
                  {progress.stars}
                </span>

                <button
                  type="button"
                  onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
                  aria-label={isDark ? 'Switch to light day mode' : 'Switch to dark night mode'}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] transition-colors hover:border-[var(--hw-pink)] active:scale-95 min-[390px]:h-9 min-[390px]:w-9"
                >
                  {isDark ? (
                    <Sun className="h-[17px] w-[17px] text-[var(--hw-sun)]" aria-hidden="true" />
                  ) : (
                    <Moon className="h-[17px] w-[17px] text-[var(--hw-lav)]" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ sfxEnabled: !progress.settings.sfxEnabled })}
                  aria-label={progress.settings.sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--hw-border)] bg-[var(--hw-surface-alt)] transition-colors hover:border-[var(--hw-blow)] active:scale-95 min-[390px]:h-9 min-[390px]:w-9"
                >
                  {progress.settings.sfxEnabled ? (
                    <Volume2 className="h-[17px] w-[17px] text-[var(--hw-blow)]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-[17px] w-[17px] text-[var(--hw-draw)]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </header>
        )}

        <OfflineIndicator />

        {storageBlocked && (
          <div
            role="status"
            className="border-b-2 border-[var(--hw-border)] px-4 py-2 text-center text-sm font-bold text-[var(--hw-ink)] no-print"
            style={{ backgroundColor: 'var(--hw-draw-soft)' }}
          >
            Browser storage is blocked right now, so stars and progress will only last during this visit.
          </div>
        )}

        {showBreakTip && (
          <div
            className="border-b-2 border-[var(--hw-sun-lip)] px-4 py-2 text-center text-sm font-bold text-[var(--hw-sun-ink)] no-print"
            style={{ backgroundColor: 'var(--hw-sun-soft)' }}
          >
            <span>
              You have been practicing for 15 minutes — great focus! Grab a sip of water whenever you like.
            </span>
            <button
              type="button"
              onClick={() => setShowBreakTip(false)}
              className="ml-3 underline"
            >
              Got it
            </button>
          </div>
        )}

        {/* Main Content */}
        <main
          id="main-content"
          tabIndex={-1}
          className={
            isLessonFullscreen
              ? 'mx-auto flex w-full max-w-[1040px] flex-1 flex-col px-4 py-4 sm:px-6 sm:py-6 focus:outline-none'
              : 'mx-auto w-full max-w-[1140px] flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-10 focus:outline-none'
          }
        >
          {isNotFound ? (
            <div className="hw-panel-ink mx-auto max-w-xl p-8 text-center">
              <h1 className="font-display text-3xl font-extrabold text-[var(--hw-ink)]">
                Page Not Found
              </h1>
              <p className="mt-3 text-base text-[var(--hw-ink-muted)]">
                That path doesn&apos;t exist. Head back to your learning path to keep playing.
              </p>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('home');
                }}
                className="hw-btn hw-btn-green mt-6 inline-flex min-h-[46px] items-center px-6 text-base"
              >
                Back to Path
              </a>
            </div>
          ) : (
            <Suspense fallback={<KawaiiLoader label="Loading…" />}>
              {destination === 'home' && (
                <HomeView
                  progress={progress}
                  activeNote={activeNote}
                  onPlayNote={handlePlayNote}
                  onNavigate={navigateTo}
                  onOpenLesson={openLesson}
                  onOpenSong={openSong}
                  onResetUnit={handleResetUnit}
                  onResetCourse={handleResetCourse}
                  initialCourseId={selectedCourseId}
                />
              )}

              {destination === 'learn' && !activeLessonId && (
                <LearnMapView
                  progress={progress}
                  activeNote={activeNote}
                  onPlayNote={handlePlayNote}
                  onOpenLesson={openLesson}
                  onNavigate={navigateTo}
                  onResetUnit={handleResetUnit}
                  onResetCourse={handleResetCourse}
                />
              )}

              {destination === 'learn' && activeLessonId && (
                <LessonView
                  lessonId={activeLessonId}
                  progress={progress}
                  activeNote={activeNote}
                  lastNoteSeq={lastNoteSeq}
                  exploded={exploded}
                  onExplodedChange={setExploded}
                  visualMode={visualMode}
                  onVisualModeChange={setVisualMode}
                  selectedDirection={selectedDirection}
                  onDirectionChange={setSelectedDirection}
                  onPlayNote={handlePlayNote}
                  onRecordAttempt={handleRecordAttempt}
                  onCompleteLesson={handleCompleteLesson}
                  onBackToMap={() => pushRoute('home')}
                />
              )}

              {destination === 'practice' && (
                <PracticeGamesView
                  progress={progress}
                  activeTab={practiceTab}
                  onTabChange={handlePracticeTabChange}
                  activeNote={activeNote}
                  lastNoteSeq={lastNoteSeq}
                  exploded={exploded}
                  onExplodedChange={setExploded}
                  visualMode={visualMode}
                  onVisualModeChange={setVisualMode}
                  selectedDirection={selectedDirection}
                  onDirectionChange={setSelectedDirection}
                  onPlayNote={handlePlayNote}
                  onRecordAttempt={handleRecordAttempt}
                  onWinGame={handleWinGame}
                  onCompleteDrill={handleCompleteDrill}
                  onClaimChallenge={handleClaimChallenge}
                />
              )}

              {destination === 'theory' && (
                <TheoryView activeNote={activeNote} onPlayNote={handlePlayNote} />
              )}

              {destination === 'songs' && (
                <SongsView
                  selectedSongId={activeSongId}
                  onSelectSong={(id) => pushRoute('songs', { songId: id })}
                  progress={progress}
                  activeNote={activeNote}
                  lastNoteSeq={lastNoteSeq}
                  exploded={exploded}
                  onExplodedChange={setExploded}
                  visualMode={visualMode}
                  onVisualModeChange={setVisualMode}
                  selectedDirection={selectedDirection}
                  onDirectionChange={setSelectedDirection}
                  onPlayNote={handlePlayNote}
                  onCompleteSong={handleCompleteSong}
                />
              )}

              {destination === 'play' && (
                <PlaygroundView
                  progress={progress}
                  activeNote={activeNote}
                  exploded={exploded}
                  onExplodedChange={setExploded}
                  visualMode={visualMode}
                  onVisualModeChange={setVisualMode}
                  selectedDirection={selectedDirection}
                  onDirectionChange={setSelectedDirection}
                  onPlayNote={handlePlayNote}
                  onSelectFinish={handleSelectFinish}
                  onSelectWorld={handleSelectWorld}
                  onSaveMelody={handleSaveMelody}
                  onDeleteMelody={handleDeleteMelody}
                />
              )}

              {destination === 'progress' && (
                <ProgressView
                  progress={progress}
                  onSelectFinish={handleSelectFinish}
                  onSelectWorld={handleSelectWorld}
                  onSelectOutfit={handleSelectOutfit}
                  onOpenSettings={() => navigateTo('settings')}
                />
              )}

              {destination === 'settings' && (
                <SettingsView
                  settings={progress.settings}
                  progress={progress}
                  onUpdateSettings={updateSettings}
                  onResetUnit={handleResetUnit}
                  onResetCourse={handleResetCourse}
                  onResetAllProgress={handleResetAllProgress}
                />
              )}
            </Suspense>
          )}
        </main>

        {/* Clean Minimal Footer */}
        {!isLessonFullscreen && (
          <>
            <p className="px-4 pb-20 pt-2 text-center text-xs font-medium text-[var(--hw-ink-muted)] no-print md:hidden">
              Chirp · Developed by <span className="font-bold text-[var(--hw-ink)]">MULWA</span>
            </p>
            <footer className="hidden border-t border-[var(--hw-border)] py-4 text-xs font-medium text-[var(--hw-ink-muted)] no-print md:block">
              <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-6">
                <span>
                  Chirp · Developed by <span className="font-bold text-[var(--hw-ink)]">MULWA</span>
                </span>
                <div className="flex items-center gap-4">
                  <a href="/theory" onClick={(e) => { e.preventDefault(); navigateTo('theory'); }} className="hover:text-[var(--hw-ink)]">
                    Theory
                  </a>
                  <a href="/settings" onClick={(e) => { e.preventDefault(); navigateTo('settings'); }} className="hover:text-[var(--hw-ink)]">
                    Settings
                  </a>
                </div>
              </div>
            </footer>
          </>
        )}

        {/* Compact Mobile Bottom Navigation (5 crisp icon tabs, under 10% mobile height) */}
        {!isLessonFullscreen && (
          <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--hw-border)] pb-[env(safe-area-inset-bottom)] no-print md:hidden"
            style={{ backgroundColor: 'var(--hw-surface)' }}
          >
            {mobileTabs.map((item) => {
              const Icon = item.icon;
              const active = navActiveId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className="flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 font-display text-xs font-bold transition-colors"
                  style={{
                    color: active ? 'var(--hw-draw-ink)' : 'var(--hw-ink-muted)',
                    backgroundColor: active ? 'var(--hw-pink-soft)' : 'transparent',
                  }}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </a>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
