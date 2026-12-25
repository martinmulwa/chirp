/**
 * Unit tests for local progress store including drill completion, theory game wins, and achievements.
 * Credit: Developed by MULWA.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  claimChallenge,
  completeDrill,
  completeLesson,
  completeSong,
  computeAccuracyPct,
  computeMasteryStars,
  createInitialProgress,
  getDayDiff,
  getLearnerRank,
  isFinishUnlocked,
  isNoteMatch,
  recordAttempt,
  recordGameWin,
  recordNotePlayed,
  resetCourseProgress,
  resetUnitProgress,
  syncDailyDate,
} from './progressStore';

test('fresh progress starts with zero fake completions', () => {
  const p = createInitialProgress('2026-12-22');
  assert.equal(p.stars, 0);
  assert.equal(p.notesPlayed, 0);
  assert.equal(p.completedLessons.length, 0);
  assert.equal(p.completedSongs.length, 0);
  assert.equal(p.completedDrills.length, 0);
  assert.equal(p.gamesWon.theory, 0);
  assert.equal(p.achievements.length, 0);
});

test('playing notes updates unique holes and unlocks first-note and explorer achievements', () => {
  let p = createInitialProgress('2026-12-22');
  for (let hole = 1; hole <= 10; hole++) {
    p = recordNotePlayed(p, hole, hole <= 5 ? 'blow' : 'draw');
  }
  assert.equal(p.notesPlayed, 10);
  assert.equal(p.uniqueHolesPlayed.length, 10);
  assert.equal(p.blowCount, 5);
  assert.equal(p.drawCount, 5);
  assert.ok(p.achievements.includes('first-note'));
  assert.ok(p.achievements.includes('explorer'));
  assert.ok(p.achievements.includes('breath-balance'));
});

test('completing a lesson or song twice does not double-count stars', () => {
  let p = createInitialProgress('2026-12-22');
  p = completeLesson(p, 'l1-what-is', 2);
  p = completeLesson(p, 'l1-what-is', 2);
  assert.equal(p.stars, 2);
  assert.deepEqual(p.completedLessons, ['l1-what-is']);
  assert.ok(p.achievements.includes('first-lesson'));

  p = completeSong(p, 'hot-cross-buns', 3);
  p = completeSong(p, 'hot-cross-buns', 3);
  assert.equal(p.stars, 5);
  assert.ok(p.achievements.includes('first-song'));
  assert.equal(isFinishUnlocked('mint-cloud', p.stars), true);
  assert.equal(isFinishUnlocked('starlight-gold', p.stars), false);
});

test('completing drills deduplicates stars and unlocks drill-champion at 3 drills', () => {
  let p = createInitialProgress('2026-12-22');
  p = completeDrill(p, 'd-single-hole-4', 1);
  p = completeDrill(p, 'd-single-hole-4', 1);
  assert.equal(p.stars, 1);
  assert.deepEqual(p.completedDrills, ['d-single-hole-4']);

  p = completeDrill(p, 'd-breath-balance', 1);
  assert.equal(p.achievements.includes('drill-champion'), false);
  p = completeDrill(p, 'd-c-scale-up', 2);
  assert.equal(p.completedDrills.length, 3);
  assert.ok(p.achievements.includes('drill-champion'));
  assert.equal(p.stars, 4);
});

test('game wins unlock rhythm, memory, and theory-explorer achievements', () => {
  let p = createInitialProgress('2026-12-22');
  p = recordGameWin(p, 'rhythm', 1);
  p = recordGameWin(p, 'memory', 2);
  p = recordGameWin(p, 'theory', 2);
  assert.equal(p.stars, 5);
  assert.equal(p.gamesWon.theory, 1);
  assert.ok(p.achievements.includes('rhythm-keeper'));
  assert.ok(p.achievements.includes('memory-star'));
  assert.ok(p.achievements.includes('theory-explorer'));
});

test('daily date rollover resets daily counters only', () => {
  let p = createInitialProgress('2026-12-21');
  p = completeLesson(p, 'l1-what-is', 2);
  assert.equal(p.dailyActions, 1);

  const nextDay = syncDailyDate(p, '2099-01-01');
  assert.equal(nextDay.dailyActions, 0);
  assert.equal(nextDay.stars, 2);
  assert.deepEqual(nextDay.completedLessons, ['l1-what-is']);
});

test('isNoteMatch checks both hole and direction strictly', () => {
  assert.equal(isNoteMatch({ hole: 4, direction: 'blow' }, { hole: 4, direction: 'blow' }), true);
  assert.equal(isNoteMatch({ hole: 4, direction: 'draw' }, { hole: 4, direction: 'blow' }), false);
  assert.equal(isNoteMatch({ hole: 5, direction: 'blow' }, { hole: 4, direction: 'blow' }), false);
});

test('XP ranks, accuracy, mastery stars, and consecutive-day streaks calculate accurately', () => {
  assert.equal(getLearnerRank(0).current.id, 'first-breath');
  assert.equal(getLearnerRank(120).current.id, 'reed-explorer');
  assert.equal(getLearnerRank(2500).next, null);
  assert.equal(getLearnerRank(2500).progressPct, 100);

  assert.equal(computeAccuracyPct(0, 0), 0);
  assert.equal(computeAccuracyPct(9, 10), 90);
  assert.equal(computeMasteryStars(95), 3);
  assert.equal(computeMasteryStars(75), 2);
  assert.equal(computeMasteryStars(40), 1);

  assert.equal(getDayDiff('2026-12-20', '2026-12-21'), 1);
  assert.equal(getDayDiff('2026-12-20', '2026-12-23'), 3);

  let p = createInitialProgress('2026-12-20');
  p = recordNotePlayed(p, 4, 'blow', '2026-12-20');
  assert.equal(p.streakDays, 1);
  p = recordNotePlayed(p, 5, 'blow', '2026-12-21');
  assert.equal(p.streakDays, 2);
  p = recordNotePlayed(p, 6, 'blow', '2026-12-22');
  assert.equal(p.streakDays, 3);
  assert.ok(p.achievements.includes('streak-three'));

  // Missing multiple days resets cleanly back to 0 on sync
  const afterGap = syncDailyDate(p, '2026-12-30');
  assert.equal(afterGap.streakDays, 0);

  // Accuracy attempt tracking & best note streak
  let a = createInitialProgress('2026-12-20');
  a = recordAttempt(a, true);
  a = recordAttempt(a, true);
  a = recordAttempt(a, false);
  a = recordAttempt(a, true);
  assert.equal(a.totalAttempts, 4);
  assert.equal(a.correctAttempts, 3);
  assert.equal(a.bestNoteStreak, 2);
  assert.equal(a.currentNoteStreak, 1);

  // Claiming a challenge deduplicates rewards
  a = claimChallenge(a, 'c-first-20', 1, 40, '2026-12-20');
  const xpOnce = a.xp;
  a = claimChallenge(a, 'c-first-20', 1, 40, '2026-12-20');
  assert.equal(a.xp, xpOnce);
  assert.equal(a.stars, 1);
});

test('resetUnitProgress and resetCourseProgress only clear targeted lessons while preserving other progress', () => {
  let p = createInitialProgress('2026-12-22');
  p = completeLesson(p, 'l1-what-is', 2, 3);
  p = completeLesson(p, 'l1-parts', 2, 2);
  p = completeLesson(p, 'l2-hole-numbers', 2, 3);
  p = completeLesson(p, 'l4-c-scale', 3, 3);
  p = completeSong(p, 'hot-cross-buns', 3, 3);

  const afterUnit1 = resetUnitProgress(p, ['l1-what-is', 'l1-parts']);
  assert.deepEqual(afterUnit1.completedLessons, ['l2-hole-numbers', 'l4-c-scale']);
  assert.equal(afterUnit1.lessonStars['l1-what-is'], undefined);
  assert.equal(afterUnit1.lessonStars['l2-hole-numbers'], 3);
  assert.deepEqual(afterUnit1.completedSongs, ['hot-cross-buns']);

  const afterCourse1 = resetCourseProgress(afterUnit1, ['l1-what-is', 'l1-parts', 'l2-hole-numbers']);
  assert.deepEqual(afterCourse1.completedLessons, ['l4-c-scale']);
  assert.equal(afterCourse1.lessonStars['l4-c-scale'], 3);
  assert.deepEqual(afterCourse1.completedSongs, ['hot-cross-buns']);
});
