/**
 * Unit tests for harmonica tuning, solfa, staff math, drills, songs, curriculum, and pluralize.
 * Credit: Developed by MULWA.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSES,
  HARMONICA_HOLES,
  LEVEL_INFOS,
  getNoteDetails,
  getSolfa,
  getStaffStep,
  isPentatonic,
} from '../data/harmonicaData';
import { CURRICULUM_LESSONS, getLessonsForCourse } from '../data/curriculum';
import {
  PRACTICE_DRILLS,
  PRACTICE_TIPS,
  RHYTHM_PATTERNS,
  SKILL_CHALLENGES,
} from '../data/drills';
import { ACHIEVEMENTS, LEARNER_RANKS } from '../data/harmonicaData';
import { SONGS } from '../data/songs';
import { pluralize } from './format';
import {
  buildFreeReedHarmonics,
  buildRoomImpulseData,
  getReedVoiceProfile,
} from '../audio/reedProfile';

test('standard 10-hole C diatonic Richter tuning is accurate', () => {
  assert.equal(HARMONICA_HOLES.length, 10);

  // Blow C landmarks on holes 1, 4, 7, 10
  assert.equal(getNoteDetails(1, 'blow').note, 'C4');
  assert.equal(getNoteDetails(4, 'blow').note, 'C5');
  assert.equal(getNoteDetails(7, 'blow').note, 'C6');
  assert.equal(getNoteDetails(10, 'blow').note, 'C7');

  // 2 Draw and 3 Blow both sound G4
  assert.equal(getNoteDetails(2, 'draw').note, 'G4');
  assert.equal(getNoteDetails(3, 'blow').note, 'G4');

  // Holes 1-6: Blow pitch < Draw pitch
  for (let hole = 1; hole <= 6; hole++) {
    const blow = getNoteDetails(hole, 'blow');
    const draw = getNoteDetails(hole, 'draw');
    assert.ok(blow.freq < draw.freq, `Expected hole ${hole} blow < draw`);
  }

  // Holes 7-10: Blow pitch > Draw pitch (reversed upper octave)
  for (let hole = 7; hole <= 10; hole++) {
    const blow = getNoteDetails(hole, 'blow');
    const draw = getNoteDetails(hole, 'draw');
    assert.ok(blow.freq > draw.freq, `Expected hole ${hole} blow > draw`);
  }
});

test('solfa, pentatonic, and treble staff step math match music theory', () => {
  assert.equal(getSolfa('C'), 'Do');
  assert.equal(getSolfa('D'), 'Re');
  assert.equal(getSolfa('E'), 'Mi');
  assert.equal(getSolfa('F'), 'Fa');
  assert.equal(getSolfa('G'), 'Sol');
  assert.equal(getSolfa('A'), 'La');
  assert.equal(getSolfa('B'), 'Ti');

  assert.equal(getStaffStep('C4'), 0);
  assert.equal(getStaffStep('E4'), 2);
  assert.equal(getStaffStep('C5'), 7);
  assert.equal(getStaffStep('G5'), 11);
  assert.equal(getStaffStep('C6'), 14);

  assert.equal(isPentatonic('C'), true);
  assert.equal(isPentatonic('D'), true);
  assert.equal(isPentatonic('E'), true);
  assert.equal(isPentatonic('G'), true);
  assert.equal(isPentatonic('A'), true);
  assert.equal(isPentatonic('F'), false);
  assert.equal(isPentatonic('B'), false);
});

test('all 22 songs contain valid harmonica hole numbers and positive beats', () => {
  assert.equal(SONGS.length, 22);
  const songIds = new Set(SONGS.map((s) => s.id));
  assert.equal(songIds.size, SONGS.length);
  for (const song of SONGS) {
    assert.ok(song.notes.length > 0, `${song.id} must have notes`);
    for (const step of song.notes) {
      assert.ok(step.hole >= 1 && step.hole <= 10, `${song.id} invalid hole ${step.hole}`);
      assert.ok(step.direction === 'blow' || step.direction === 'draw');
      assert.ok(step.beats > 0);
    }
  }
});

test('all 80 drills, 32 rhythm patterns, 36 challenges, and 60 tips/tricks are valid and unique', () => {
  assert.equal(PRACTICE_DRILLS.length, 80);
  const drillIds = new Set(PRACTICE_DRILLS.map((d) => d.id));
  assert.equal(drillIds.size, PRACTICE_DRILLS.length);
  for (const d of PRACTICE_DRILLS) {
    assert.ok(d.sequence.length > 0, `${d.id} needs notes`);
    assert.ok(d.recommendedBpm >= 40 && d.recommendedBpm <= 160);
    for (const n of d.sequence) {
      assert.ok(n.hole >= 1 && n.hole <= 10);
      assert.ok(n.direction === 'blow' || n.direction === 'draw');
    }
  }

  assert.equal(RHYTHM_PATTERNS.length, 32);
  assert.equal(new Set(RHYTHM_PATTERNS.map((p) => p.id)).size, 32);
  for (const p of RHYTHM_PATTERNS) {
    assert.ok(p.items.length > 0);
  }

  assert.equal(SKILL_CHALLENGES.length, 36);
  assert.equal(new Set(SKILL_CHALLENGES.map((c) => c.id)).size, 36);

  assert.equal(PRACTICE_TIPS.length, 60);
  assert.equal(new Set(PRACTICE_TIPS.map((t) => t.id)).size, 60);
  assert.ok(PRACTICE_TIPS.filter((t) => t.topic === 'Tricks').length >= 19);

  assert.equal(ACHIEVEMENTS.length, 20);
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, 20);

  assert.equal(LEARNER_RANKS.length, 8);
  for (let i = 1; i < LEARNER_RANKS.length; i++) {
    assert.ok(LEARNER_RANKS[i].minXp > LEARNER_RANKS[i - 1].minXp);
  }
});

test('curriculum spans all 4 courses and 20 units with 100 unique lessons (5 per unit)', () => {
  assert.equal(COURSES.length, 4);
  assert.equal(LEVEL_INFOS.length, 20);
  assert.equal(CURRICULUM_LESSONS.length, 100);

  for (const course of COURSES) {
    const courseLessons = getLessonsForCourse(course.id);
    assert.equal(courseLessons.length, 25, `Course ${course.id} should have 25 lessons`);
    assert.equal(course.unitLevels.length, 5);
  }

  const counts = new Map<number, number>();
  const validCourseIds = new Set(COURSES.map((c) => c.id));
  for (const l of CURRICULUM_LESSONS) {
    assert.ok(validCourseIds.has(l.courseId), `Invalid courseId on ${l.id}`);
    counts.set(l.level, (counts.get(l.level) ?? 0) + 1);
  }
  assert.deepEqual(
    [...counts.keys()].sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  );
  for (let lv = 1; lv <= 20; lv++) {
    assert.equal(counts.get(lv), 5, `Unit ${lv} should have 5 lessons`);
  }

  const ids = new Set(CURRICULUM_LESSONS.map((l) => l.id));
  assert.equal(ids.size, CURRICULUM_LESSONS.length);

  for (const lesson of CURRICULUM_LESSONS) {
    assert.ok(lesson.steps.length >= 1, `Lesson ${lesson.id} needs at least one step`);
    assert.ok(lesson.starsReward >= 1);
    assert.ok(Boolean(lesson.theorySpotlight), `Lesson ${lesson.id} should include theorySpotlight`);
    assert.ok(Boolean(lesson.funFact), `Lesson ${lesson.id} should include funFact`);
  }
});

test('pluralize handles singular, zero, plural, and irregular nouns', () => {
  assert.equal(pluralize(0, 'star'), '0 stars');
  assert.equal(pluralize(1, 'star'), '1 star');
  assert.equal(pluralize(3, 'star'), '3 stars');
  assert.equal(pluralize(1, 'trophy', 'trophies'), '1 trophy');
  assert.equal(pluralize(2, 'trophy', 'trophies'), '2 trophies');
});

test('free-reed acoustic profiles are finite, bounded, and register-ordered', () => {
  for (let hole = 1; hole <= 10; hole++) {
    const blow = getReedVoiceProfile(hole, 'blow');
    const draw = getReedVoiceProfile(hole, 'draw');

    for (const p of [blow, draw]) {
      assert.ok(Number.isFinite(p.freq) && p.freq >= 260 && p.freq <= 2100);
      assert.ok(p.attackSec > 0.01 && p.attackSec < 0.08);
      assert.ok(p.releaseSec > 0.06 && p.releaseSec < 0.25);
      assert.ok(p.lowpassHz >= 1850 && p.lowpassHz <= 6800);
      assert.ok(p.throatGainDb > 0 && p.coverGainDb > 0);
      assert.ok(p.scoopCents < 0);
    }

    // Draw reeds sag slightly deeper on attack than blow reeds at every hole
    assert.ok(draw.scoopCents < blow.scoopCents, `Expected draw scoop deeper on hole ${hole}`);
  }

  // Low heavy reeds spin up slower and sustain longer than nimble high reeds
  const lowBlow = getReedVoiceProfile(1, 'blow');
  const highBlow = getReedVoiceProfile(10, 'blow');
  assert.ok(lowBlow.attackSec > highBlow.attackSec);
  assert.ok(lowBlow.releaseSec > highBlow.releaseSec);

  const lowDraw = getReedVoiceProfile(1, 'draw');
  const highDraw = getReedVoiceProfile(10, 'draw');
  assert.equal(lowDraw.waveMode, 'lowGrowl');
  assert.ok(lowDraw.scoopCents < highDraw.scoopCents);

  // Free-reed PeriodicWave harmonic tables are finite and fundamental-led
  for (const mode of ['blow', 'draw', 'lowGrowl'] as const) {
    const { real, imag } = buildFreeReedHarmonics(mode, 28);
    assert.equal(real.length, 29);
    assert.equal(imag.length, 29);
    assert.ok(imag[1] >= 0.85, `${mode} fundamental should be strong`);
    for (let i = 0; i < imag.length; i++) {
      assert.ok(Number.isFinite(real[i]) && Number.isFinite(imag[i]));
    }
  }

  // Procedural wooden-room impulse response has pre-delay and decays smoothly
  const ir = buildRoomImpulseData(48000, 0.58);
  assert.equal(ir.left.length, ir.right.length);
  assert.equal(ir.left[0], 0);
  const peakTail = Math.abs(ir.left[ir.left.length - 1]);
  assert.ok(peakTail < 0.02, 'Reverb IR tail should decay near silence');
});
