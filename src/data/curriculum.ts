// Developed by MULWA
import type { CourseId, Lesson } from '../types';
import { COURSE_1_LESSONS } from './courses/course1';
import { COURSE_2_LESSONS } from './courses/course2';
import { COURSE_3_LESSONS } from './courses/course3';
import { COURSE_4_LESSONS } from './courses/course4';

/**
 * Complete Chirp Curriculum: 4 Courses · 20 Units · 100 Lessons
 * Takes learners from complete beginner (first gentle breath) to expert
 * (modal positions, overblows, jazz ii-V-I harmony, circular air & live stage craft),
 * weaving music theory naturally inside every course.
 */
export const CURRICULUM_LESSONS: Lesson[] = [
  ...COURSE_1_LESSONS,
  ...COURSE_2_LESSONS,
  ...COURSE_3_LESSONS,
  ...COURSE_4_LESSONS,
];

const LESSON_BY_ID = new Map<string, Lesson>(
  CURRICULUM_LESSONS.map((lesson) => [lesson.id, lesson]),
);

const LESSON_NUMBER_BY_ID = new Map<string, number>(
  CURRICULUM_LESSONS.map((lesson, idx) => [lesson.id, idx + 1]),
);

export function getLessonById(id: string): Lesson | undefined {
  return LESSON_BY_ID.get(id);
}

/**
 * Returns the 1-based sequential lesson number (1..100) for ultra-short `/l/:num` URLs.
 */
export function getLessonNumber(id: string): number | null {
  return LESSON_NUMBER_BY_ID.get(id) ?? null;
}

/**
 * Resolves either a short numeric URL param (e.g. "12" -> 12th lesson)
 * or a legacy string lesson ID (e.g. "l1-what-is") to a canonical Lesson ID.
 */
export function resolveLessonRouteParam(param: string | null): string | null {
  if (!param) return null;
  if (/^\d+$/.test(param)) {
    const idx = Number(param) - 1;
    if (idx >= 0 && idx < CURRICULUM_LESSONS.length) {
      return CURRICULUM_LESSONS[idx].id;
    }
    return null;
  }
  return LESSON_BY_ID.has(param) ? param : null;
}

export function getLessonsForLevel(level: number): Lesson[] {
  return CURRICULUM_LESSONS.filter((lesson) => lesson.level === level).sort(
    (a, b) => a.order - b.order,
  );
}

export function getLessonsForCourse(courseId: CourseId): Lesson[] {
  return CURRICULUM_LESSONS.filter((lesson) => lesson.courseId === courseId).sort(
    (a, b) => a.level - b.level || a.order - b.order,
  );
}
