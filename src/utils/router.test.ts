/**
 * Unit tests for URL route parsing and ultra-short canonical path building.
 * Credit: Developed by MULWA.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPath, parsePathname } from './router';

test('parses static routes accurately', () => {
  assert.deepEqual(parsePathname('/'), {
    destination: 'home',
    lessonId: null,
    songId: null,
    practiceTab: null,
    notFound: false,
  });
  assert.equal(parsePathname('/learn').destination, 'learn');
  assert.equal(parsePathname('/learn/').destination, 'learn');
  assert.equal(parsePathname('/practice').practiceTab, 'drills');
  assert.equal(parsePathname('/p').practiceTab, 'drills');
  assert.equal(parsePathname('/theory').destination, 'theory');
  assert.equal(parsePathname('/songs').destination, 'songs');
  assert.equal(parsePathname('/s').destination, 'songs');
  assert.equal(parsePathname('/play').destination, 'play');
  assert.equal(parsePathname('/progress').destination, 'progress');
  assert.equal(parsePathname('/settings').destination, 'settings');
});

test('parses short and legacy lesson, song, and practice tab routes', () => {
  const shortLesson = parsePathname('/l/12');
  assert.equal(shortLesson.destination, 'learn');
  assert.equal(shortLesson.lessonId, '12');
  assert.equal(shortLesson.notFound, false);

  const legacyLesson = parsePathname('/learn/l1-what-is');
  assert.equal(legacyLesson.destination, 'learn');
  assert.equal(legacyLesson.lessonId, 'l1-what-is');
  assert.equal(legacyLesson.notFound, false);

  const shortSong = parsePathname('/s/ode-to-joy');
  assert.equal(shortSong.destination, 'songs');
  assert.equal(shortSong.songId, 'ode-to-joy');
  assert.equal(shortSong.notFound, false);

  const legacySong = parsePathname('/songs/jingle-bells');
  assert.equal(legacySong.destination, 'songs');
  assert.equal(legacySong.songId, 'jingle-bells');
  assert.equal(legacySong.notFound, false);

  assert.equal(parsePathname('/p/tricks').practiceTab, 'challenges');
  assert.equal(parsePathname('/p/rhythm').practiceTab, 'rhythm-lab');
  assert.equal(parsePathname('/p/games').practiceTab, 'games');
  assert.equal(parsePathname('/practice/challenges').practiceTab, 'challenges');
  assert.equal(parsePathname('/practice/rhythm-lab').practiceTab, 'rhythm-lab');
});

test('flags unknown routes as notFound', () => {
  assert.equal(parsePathname('/missing-page').notFound, true);
  assert.equal(parsePathname('/p/unknown-tab').notFound, true);
  assert.equal(parsePathname('/practice/unknown-tab').notFound, true);
  assert.equal(parsePathname('/a/b/c').notFound, true);
});

test('builds clean ultra-short canonical URLs', () => {
  assert.equal(buildPath('home'), '/');
  assert.equal(buildPath('learn'), '/learn');
  assert.equal(buildPath('learn', { lessonId: 'l1-what-is', lessonNumber: 1 }), '/l/1');
  assert.equal(buildPath('learn', { lessonId: 'l1-posture' }), '/l/l1-posture');
  assert.equal(buildPath('songs', { songId: 'auld-lang-syne' }), '/s/auld-lang-syne');
  assert.equal(buildPath('practice', { practiceTab: 'drills' }), '/practice');
  assert.equal(buildPath('practice', { practiceTab: 'challenges' }), '/p/tricks');
  assert.equal(buildPath('practice', { practiceTab: 'rhythm-lab' }), '/p/rhythm');
  assert.equal(buildPath('practice', { practiceTab: 'games' }), '/p/games');
  assert.equal(buildPath('progress'), '/progress');
});
