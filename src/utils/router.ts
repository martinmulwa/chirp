/**
 * Pure URL routing helpers for Chirp.
 * Supports ultra-short shareable URLs (/l/1, /s/ode-to-joy, /p/games)
 * plus full backwards compatibility with legacy /learn/:id, /songs/:id, and /practice/:tab paths.
 * Credit: Developed by MULWA.
 */
import type { NavDestination, PracticeTab } from '../types';

export interface AppRoute {
  destination: NavDestination;
  lessonId: string | null;
  songId: string | null;
  practiceTab: PracticeTab | null;
  notFound: boolean;
}

const STATIC_ROUTES: Record<string, NavDestination> = {
  '/': 'home',
  '/index.html': 'home',
  '/learn': 'learn',
  '/practice': 'practice',
  '/p': 'practice',
  '/theory': 'theory',
  '/songs': 'songs',
  '/s': 'songs',
  '/play': 'play',
  '/progress': 'progress',
  '/settings': 'settings',
};

const SHORT_PRACTICE_TABS: Record<string, PracticeTab> = {
  drills: 'drills',
  tricks: 'challenges',
  challenges: 'challenges',
  rhythm: 'rhythm-lab',
  'rhythm-lab': 'rhythm-lab',
  games: 'games',
};

const PRACTICE_TAB_TO_SLUG: Record<PracticeTab, string> = {
  drills: 'drills',
  challenges: 'tricks',
  'rhythm-lab': 'rhythm',
  games: 'games',
};

export function parsePathname(rawPathname: string): AppRoute {
  const cleaned = rawPathname.replace(/\/+$/, '') || '/';

  if (cleaned in STATIC_ROUTES) {
    return {
      destination: STATIC_ROUTES[cleaned],
      lessonId: null,
      songId: null,
      practiceTab: cleaned === '/practice' || cleaned === '/p' ? 'drills' : null,
      notFound: false,
    };
  }

  // Short lesson route: /l/1 or /l/c1-u4-l1 (plus legacy /learn/<id>)
  const shortLessonMatch = /^\/l\/([^/]+)$/.exec(cleaned);
  if (shortLessonMatch) {
    return {
      destination: 'learn',
      lessonId: decodeURIComponent(shortLessonMatch[1]),
      songId: null,
      practiceTab: null,
      notFound: false,
    };
  }

  const lessonMatch = /^\/learn\/([^/]+)$/.exec(cleaned);
  if (lessonMatch) {
    return {
      destination: 'learn',
      lessonId: decodeURIComponent(lessonMatch[1]),
      songId: null,
      practiceTab: null,
      notFound: false,
    };
  }

  // Short song route: /s/<id> (plus legacy /songs/<id>)
  const shortSongMatch = /^\/s\/([^/]+)$/.exec(cleaned);
  if (shortSongMatch) {
    return {
      destination: 'songs',
      lessonId: null,
      songId: decodeURIComponent(shortSongMatch[1]),
      practiceTab: null,
      notFound: false,
    };
  }

  const songMatch = /^\/songs\/([^/]+)$/.exec(cleaned);
  if (songMatch) {
    return {
      destination: 'songs',
      lessonId: null,
      songId: decodeURIComponent(songMatch[1]),
      practiceTab: null,
      notFound: false,
    };
  }

  // Short practice tab route: /p/rhythm, /p/tricks, /p/games (plus legacy /practice/<tab>)
  const practiceMatch = /^\/(?:p|practice)\/([^/]+)$/.exec(cleaned);
  if (practiceMatch) {
    const raw = decodeURIComponent(practiceMatch[1]);
    const tab = SHORT_PRACTICE_TABS[raw];
    if (tab) {
      return {
        destination: 'practice',
        lessonId: null,
        songId: null,
        practiceTab: tab,
        notFound: false,
      };
    }
  }

  return {
    destination: 'home',
    lessonId: null,
    songId: null,
    practiceTab: null,
    notFound: true,
  };
}

export function buildPath(
  destination: NavDestination,
  opts?: {
    lessonId?: string | null;
    lessonNumber?: number | null;
    songId?: string | null;
    practiceTab?: PracticeTab | null;
  },
): string {
  if (destination === 'home') return '/';
  if (destination === 'learn') {
    if (opts?.lessonNumber && opts.lessonNumber > 0) {
      return `/l/${opts.lessonNumber}`;
    }
    return opts?.lessonId ? `/l/${encodeURIComponent(opts.lessonId)}` : '/learn';
  }
  if (destination === 'songs') {
    return opts?.songId ? `/s/${encodeURIComponent(opts.songId)}` : '/songs';
  }
  if (destination === 'practice') {
    if (opts?.practiceTab && opts.practiceTab !== 'drills') {
      return `/p/${PRACTICE_TAB_TO_SLUG[opts.practiceTab]}`;
    }
    return '/practice';
  }
  return `/${destination}`;
}
