// Developed by MULWA
import {
  HARMONICA_FINISHES,
  LEARNER_RANKS,
  MASCOT_OUTFITS,
  WORLD_THEMES,
} from '../data/harmonicaData';
import type {
  BreathDirection,
  LearnerProgress,
  LearnerRank,
  NoteEvent,
} from '../types';

export const STORAGE_KEY = 'harmonica-world-progress-v1';

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayDiff(fromKey: string, toKey: string): number {
  if (!fromKey || !toKey) return 999;
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 999;
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function detectSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = '__hw_test__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function createInitialProgress(today = getTodayKey()): LearnerProgress {
  return {
    welcomed: false,
    stars: 0,
    xp: 0,
    streakDays: 0,
    lastPracticeDate: '',
    notesPlayed: 0,
    blowCount: 0,
    drawCount: 0,
    uniqueHolesPlayed: [],
    completedLessons: [],
    completedSongs: [],
    completedDrills: [],
    completedChallenges: [],
    lessonStars: {},
    songStars: {},
    drillStars: {},
    totalAttempts: 0,
    correctAttempts: 0,
    currentNoteStreak: 0,
    bestNoteStreak: 0,
    gamesWon: {
      follow: 0,
      listen: 0,
      rhythm: 0,
      memory: 0,
      matching: 0,
      theory: 0,
    },
    achievements: [],
    selectedFinish: 'classic-pearwood',
    selectedWorld: 'music-garden',
    selectedOutfit: 'none',
    dailyDate: today,
    dailyActions: 0,
    practiceMinutesToday: 0,
    savedMelodies: [],
    settings: {
      theme: detectSystemTheme(),
      sfxEnabled: true,
      musicEnabled: false,
      masterVolume: 0.78,
      simple2DMode: false,
      reducedMotion: false,
      largeText: false,
      highContrast: false,
    },
  };
}

export function getLearnerRank(xp: number): {
  current: LearnerRank;
  next: LearnerRank | null;
  progressPct: number;
  index: number;
} {
  let idx = 0;
  for (let i = 0; i < LEARNER_RANKS.length; i++) {
    if (xp >= LEARNER_RANKS[i].minXp) idx = i;
  }
  const current = LEARNER_RANKS[idx];
  const next = LEARNER_RANKS[idx + 1] ?? null;
  if (!next) {
    return { current, next: null, progressPct: 100, index: idx };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPct, index: idx };
}

export function computeAccuracyPct(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((correct / total) * 100)));
}

export function computeMasteryStars(accuracyPct: number): 1 | 2 | 3 {
  if (accuracyPct >= 90) return 3;
  if (accuracyPct >= 70) return 2;
  return 1;
}

export function evaluateAchievements(progress: LearnerProgress): string[] {
  const earned = new Set(progress.achievements);

  if (progress.notesPlayed >= 1) earned.add('first-note');
  if (progress.notesPlayed >= 50) earned.add('fifty-notes');
  if (progress.notesPlayed >= 250) earned.add('note-master-250');
  if (progress.uniqueHolesPlayed.length >= 10) earned.add('explorer');
  if (progress.blowCount >= 5 && progress.drawCount >= 5) earned.add('breath-balance');
  if (progress.completedLessons.length >= 1) earned.add('first-lesson');
  if (progress.completedLessons.length >= 6) earned.add('world-traveler');
  if (progress.completedLessons.length >= 15) earned.add('halfway-scholar');
  if (progress.completedLessons.length >= 30) earned.add('curriculum-grad');
  if (progress.completedSongs.length >= 1) earned.add('first-song');
  if (progress.completedSongs.length >= 5) earned.add('song-trio');
  if (progress.completedSongs.length >= 10) earned.add('songbook-star');
  if (progress.completedDrills.length >= 3) earned.add('drill-champion');
  if (progress.completedDrills.length >= 10) earned.add('drill-builder');
  if (progress.completedDrills.length >= 20) earned.add('drill-master');
  if (progress.gamesWon.rhythm >= 1) earned.add('rhythm-keeper');
  if (progress.gamesWon.memory >= 1) earned.add('memory-star');
  if (progress.gamesWon.theory >= 1) earned.add('theory-explorer');
  if (progress.streakDays >= 3) earned.add('streak-three');
  if (progress.stars >= 30) earned.add('star-collector-30');

  return Array.from(earned);
}

export function syncDailyDate(progress: LearnerProgress, today = getTodayKey()): LearnerProgress {
  const gap = progress.lastPracticeDate ? getDayDiff(progress.lastPracticeDate, today) : 0;
  const resetStreak = progress.lastPracticeDate && gap > 1;
  if (progress.dailyDate === today && !resetStreak) return progress;
  return {
    ...progress,
    dailyDate: today,
    dailyActions: progress.dailyDate === today ? progress.dailyActions : 0,
    practiceMinutesToday: progress.dailyDate === today ? progress.practiceMinutesToday : 0,
    streakDays: resetStreak ? 0 : progress.streakDays,
  };
}

function bumpPracticeStreak(progress: LearnerProgress, today = getTodayKey()): Pick<LearnerProgress, 'streakDays' | 'lastPracticeDate'> {
  if (!progress.lastPracticeDate) {
    return { streakDays: 1, lastPracticeDate: today };
  }
  const diff = getDayDiff(progress.lastPracticeDate, today);
  if (diff <= 0) {
    return { streakDays: Math.max(1, progress.streakDays), lastPracticeDate: today };
  }
  if (diff === 1) {
    return { streakDays: progress.streakDays + 1, lastPracticeDate: today };
  }
  return { streakDays: 1, lastPracticeDate: today };
}

export function recordNotePlayed(
  progress: LearnerProgress,
  hole: number,
  direction: BreathDirection,
  today = getTodayKey(),
): LearnerProgress {
  const safe = syncDailyDate(progress, today);
  const holes = safe.uniqueHolesPlayed.includes(hole)
    ? safe.uniqueHolesPlayed
    : [...safe.uniqueHolesPlayed, hole].sort((a, b) => a - b);
  const streakInfo = bumpPracticeStreak(safe, today);

  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    xp: safe.xp + 2,
    notesPlayed: safe.notesPlayed + 1,
    blowCount: safe.blowCount + (direction === 'blow' ? 1 : 0),
    drawCount: safe.drawCount + (direction === 'draw' ? 1 : 0),
    uniqueHolesPlayed: holes,
    dailyActions: Math.min(safe.dailyActions + 1, 999),
  };

  next.achievements = evaluateAchievements(next);
  return next;
}

export function recordAttempt(
  progress: LearnerProgress,
  correct: boolean,
): LearnerProgress {
  const nextCurrent = correct ? progress.currentNoteStreak + 1 : 0;
  return {
    ...progress,
    totalAttempts: progress.totalAttempts + 1,
    correctAttempts: progress.correctAttempts + (correct ? 1 : 0),
    currentNoteStreak: nextCurrent,
    bestNoteStreak: Math.max(progress.bestNoteStreak, nextCurrent),
    xp: progress.xp + (correct ? 5 : 0),
  };
}

export function completeLesson(
  progress: LearnerProgress,
  lessonId: string,
  starsReward: number,
  masteryStars: 1 | 2 | 3 = 3,
  today = getTodayKey(),
): LearnerProgress {
  const safe = syncDailyDate(progress, today);
  const alreadyDone = safe.completedLessons.includes(lessonId);
  const prevMastery = safe.lessonStars[lessonId] ?? 0;
  const streakInfo = bumpPracticeStreak(safe, today);

  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    completedLessons: alreadyDone ? safe.completedLessons : [...safe.completedLessons, lessonId],
    lessonStars: {
      ...safe.lessonStars,
      [lessonId]: Math.max(prevMastery, masteryStars),
    },
    stars: alreadyDone ? safe.stars : safe.stars + Math.max(0, starsReward),
    xp: safe.xp + (alreadyDone ? 20 : 60 + masteryStars * 15),
    dailyActions: safe.dailyActions + 1,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function completeSong(
  progress: LearnerProgress,
  songId: string,
  starsReward: number,
  masteryStars: 1 | 2 | 3 = 3,
  today = getTodayKey(),
): LearnerProgress {
  const safe = syncDailyDate(progress, today);
  const alreadyDone = safe.completedSongs.includes(songId);
  const prevMastery = safe.songStars[songId] ?? 0;
  const streakInfo = bumpPracticeStreak(safe, today);

  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    completedSongs: alreadyDone ? safe.completedSongs : [...safe.completedSongs, songId],
    songStars: {
      ...safe.songStars,
      [songId]: Math.max(prevMastery, masteryStars),
    },
    stars: alreadyDone ? safe.stars : safe.stars + Math.max(0, starsReward),
    xp: safe.xp + (alreadyDone ? 20 : 75 + masteryStars * 15),
    dailyActions: safe.dailyActions + 1,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function completeDrill(
  progress: LearnerProgress,
  drillId: string,
  starsReward: number,
  masteryStars: 1 | 2 | 3 = 3,
  today = getTodayKey(),
): LearnerProgress {
  const safe = syncDailyDate(progress, today);
  const alreadyDone = safe.completedDrills.includes(drillId);
  const prevMastery = safe.drillStars[drillId] ?? 0;
  const streakInfo = bumpPracticeStreak(safe, today);

  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    completedDrills: alreadyDone ? safe.completedDrills : [...safe.completedDrills, drillId],
    drillStars: {
      ...safe.drillStars,
      [drillId]: Math.max(prevMastery, masteryStars),
    },
    stars: alreadyDone ? safe.stars : safe.stars + Math.max(0, starsReward),
    xp: safe.xp + (alreadyDone ? 15 : 40 + masteryStars * 10),
    dailyActions: safe.dailyActions + 1,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function claimChallenge(
  progress: LearnerProgress,
  challengeId: string,
  starsReward: number,
  xpReward: number,
  today = getTodayKey(),
): LearnerProgress {
  if (progress.completedChallenges.includes(challengeId)) return progress;
  const safe = syncDailyDate(progress, today);
  const streakInfo = bumpPracticeStreak(safe, today);
  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    completedChallenges: [...safe.completedChallenges, challengeId],
    stars: safe.stars + Math.max(0, starsReward),
    xp: safe.xp + Math.max(0, xpReward),
    dailyActions: safe.dailyActions + 1,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function recordGameWin(
  progress: LearnerProgress,
  game: keyof LearnerProgress['gamesWon'],
  starsReward = 1,
  today = getTodayKey(),
): LearnerProgress {
  const safe = syncDailyDate(progress, today);
  const streakInfo = bumpPracticeStreak(safe, today);
  const next: LearnerProgress = {
    ...safe,
    ...streakInfo,
    stars: safe.stars + Math.max(0, starsReward),
    xp: safe.xp + 35,
    gamesWon: {
      ...safe.gamesWon,
      [game]: safe.gamesWon[game] + 1,
    },
    dailyActions: safe.dailyActions + 1,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function isFinishUnlocked(finishId: LearnerProgress['selectedFinish'], stars: number): boolean {
  const finish = HARMONICA_FINISHES.find((f) => f.id === finishId);
  return finish ? stars >= finish.unlockStars : false;
}

export function isWorldUnlocked(worldId: LearnerProgress['selectedWorld'], stars: number): boolean {
  const world = WORLD_THEMES.find((w) => w.id === worldId);
  return world ? stars >= world.unlockStars : false;
}

export function isOutfitUnlocked(outfitId: LearnerProgress['selectedOutfit'], stars: number): boolean {
  const outfit = MASCOT_OUTFITS.find((o) => o.id === outfitId);
  return outfit ? stars >= outfit.unlockStars : false;
}

export function isNoteMatch(played: NoteEvent, expected: NoteEvent): boolean {
  return played.hole === expected.hole && played.direction === expected.direction;
}

/**
 * Estimates legacy XP for returning learners whose saved data predates the XP field.
 */
function estimateLegacyXp(p: Partial<LearnerProgress>): number {
  const lessons = Array.isArray(p.completedLessons) ? p.completedLessons.length : 0;
  const songs = Array.isArray(p.completedSongs) ? p.completedSongs.length : 0;
  const drills = Array.isArray(p.completedDrills) ? p.completedDrills.length : 0;
  const notes = typeof p.notesPlayed === 'number' ? p.notesPlayed : 0;
  const games = p.gamesWon
    ? Object.values(p.gamesWon).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0)
    : 0;
  return lessons * 90 + songs * 105 + drills * 60 + games * 35 + notes * 2;
}

export function loadProgress(): LearnerProgress {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    const completedLessons = Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [];
    const completedSongs = Array.isArray(parsed.completedSongs) ? parsed.completedSongs : [];
    const completedDrills = Array.isArray(parsed.completedDrills) ? parsed.completedDrills : [];

    const merged: LearnerProgress = {
      ...fallback,
      ...parsed,
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : estimateLegacyXp(parsed),
      streakDays: typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays) ? parsed.streakDays : 0,
      lastPracticeDate: typeof parsed.lastPracticeDate === 'string' ? parsed.lastPracticeDate : '',
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      lessonStars: parsed.lessonStars && typeof parsed.lessonStars === 'object' ? parsed.lessonStars : {},
      songStars: parsed.songStars && typeof parsed.songStars === 'object' ? parsed.songStars : {},
      drillStars: parsed.drillStars && typeof parsed.drillStars === 'object' ? parsed.drillStars : {},
      totalAttempts: typeof parsed.totalAttempts === 'number' ? parsed.totalAttempts : 0,
      correctAttempts: typeof parsed.correctAttempts === 'number' ? parsed.correctAttempts : 0,
      currentNoteStreak: typeof parsed.currentNoteStreak === 'number' ? parsed.currentNoteStreak : 0,
      bestNoteStreak: typeof parsed.bestNoteStreak === 'number' ? parsed.bestNoteStreak : 0,
      gamesWon: {
        ...fallback.gamesWon,
        ...(parsed.gamesWon ?? {}),
      },
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
      uniqueHolesPlayed: Array.isArray(parsed.uniqueHolesPlayed)
        ? parsed.uniqueHolesPlayed.filter((h) => typeof h === 'number' && h >= 1 && h <= 10)
        : [],
      completedLessons,
      completedSongs,
      completedDrills,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      savedMelodies: Array.isArray(parsed.savedMelodies) ? parsed.savedMelodies : [],
    };
    const synced = syncDailyDate(merged);
    synced.achievements = evaluateAchievements(synced);
    return synced;
  } catch {
    return fallback;
  }
}

export function resetUnitProgress(
  progress: LearnerProgress,
  unitLessonIds: string[],
): LearnerProgress {
  const dropSet = new Set(unitLessonIds);
  const nextCompleted = progress.completedLessons.filter((id) => !dropSet.has(id));
  const nextLessonStars: Record<string, number> = {};
  for (const [id, stars] of Object.entries(progress.lessonStars)) {
    if (!dropSet.has(id)) nextLessonStars[id] = stars;
  }
  const next: LearnerProgress = {
    ...progress,
    completedLessons: nextCompleted,
    lessonStars: nextLessonStars,
  };
  next.achievements = evaluateAchievements(next);
  return next;
}

export function resetCourseProgress(
  progress: LearnerProgress,
  courseLessonIds: string[],
): LearnerProgress {
  return resetUnitProgress(progress, courseLessonIds);
}

export function saveProgress(progress: LearnerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage quota or private browsing; keep in-memory state working smoothly.
  }
}
