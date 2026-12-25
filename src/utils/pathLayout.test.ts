/**
 * Unit tests for winding learning path offsets and sequential unit lock/collapse rules.
 * Credit: Developed by MULWA.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canExpandUnit,
  getUnitCompletionPct,
  getUnitStatuses,
  getWindingOffsetPx,
  isUnitExpandedByDefault,
} from './pathLayout';

test('winding path offsets stay symmetric and bounded for mobile', () => {
  const desktopOffsets = Array.from({ length: 8 }, (_, i) => getWindingOffsetPx(i, false));
  const compactOffsets = Array.from({ length: 8 }, (_, i) => getWindingOffsetPx(i, true));

  assert.equal(desktopOffsets[0], 0);
  assert.ok(Math.max(...desktopOffsets.map(Math.abs)) <= 64);
  assert.ok(Math.max(...compactOffsets.map(Math.abs)) <= 40);
  assert.equal(getWindingOffsetPx(8, false), desktopOffsets[0]);
});

test('unit completion percentage clamps safely between 0 and 100', () => {
  assert.equal(getUnitCompletionPct(0, 5), 0);
  assert.equal(getUnitCompletionPct(2, 5), 40);
  assert.equal(getUnitCompletionPct(5, 5), 100);
  assert.equal(getUnitCompletionPct(8, 5), 100);
  assert.equal(getUnitCompletionPct(1, 0), 0);
});

test('sequential unit statuses lock units after the active unit and collapse completed/locked units', () => {
  const units = [
    { level: 1, lessonIds: ['u1-a', 'u1-b'] },
    { level: 2, lessonIds: ['u2-a', 'u2-b'] },
    { level: 3, lessonIds: ['u3-a', 'u3-b'] },
  ];

  // Fresh start: Unit 1 active, Units 2 & 3 locked
  const fresh = getUnitStatuses(units, []);
  assert.equal(fresh[1], 'active');
  assert.equal(fresh[2], 'locked');
  assert.equal(fresh[3], 'locked');
  assert.equal(canExpandUnit(fresh[1]), true);
  assert.equal(canExpandUnit(fresh[2]), false);
  assert.equal(canExpandUnit(fresh[3]), false);
  assert.equal(isUnitExpandedByDefault(fresh[1]), true);
  assert.equal(isUnitExpandedByDefault(fresh[2]), false);

  // Unit 1 complete: Unit 1 completed (collapsed, expandable), Unit 2 active (expanded), Unit 3 locked (collapsed, non-expandable)
  const mid = getUnitStatuses(units, ['u1-a', 'u1-b', 'u2-a']);
  assert.equal(mid[1], 'completed');
  assert.equal(mid[2], 'active');
  assert.equal(mid[3], 'locked');
  assert.equal(canExpandUnit(mid[1]), true);
  assert.equal(isUnitExpandedByDefault(mid[1]), false);
  assert.equal(canExpandUnit(mid[2]), true);
  assert.equal(isUnitExpandedByDefault(mid[2]), true);
  assert.equal(canExpandUnit(mid[3]), false);

  // All complete: every unit completed (all collapsed by default, all expandable)
  const done = getUnitStatuses(units, ['u1-a', 'u1-b', 'u2-a', 'u2-b', 'u3-a', 'u3-b']);
  assert.equal(done[1], 'completed');
  assert.equal(done[2], 'completed');
  assert.equal(done[3], 'completed');
  assert.equal(isUnitExpandedByDefault(done[1]), false);
  assert.equal(canExpandUnit(done[3]), true);
});
