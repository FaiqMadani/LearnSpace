import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../data/courses';
import { CATEGORIES } from '../data/categories';
import {
  computeCatalogStats,
  computeProgressPercent,
  countCoursesByCategory,
  filterCourses,
  formatDuration,
  getAdjacentChapters,
  getFeaturedCourses,
  getRelatedCourses,
  getResumeChapterId,
  sortCourses,
} from './catalog';

test('catalog has 5 categories and 10 curated courses with chapters', () => {
  const stats = computeCatalogStats(COURSES, CATEGORIES.length);
  assert.equal(stats.totalCategories, 5);
  assert.equal(stats.totalCourses, 10);
  assert.ok(stats.totalChapters >= 30);
  for (const cat of CATEGORIES) {
    assert.equal(countCoursesByCategory(COURSES, cat.id), 2);
  }
});

test('filterCourses filters accurately by category, level, and query', () => {
  const tech = filterCourses(COURSES, {
    categoryId: 'teknologi-digital',
    level: 'semua',
    query: '',
  });
  assert.equal(tech.length, 2);

  const intermediate = filterCourses(COURSES, {
    categoryId: 'semua',
    level: 'Menengah',
    query: '',
  });
  assert.ok(intermediate.length >= 2);
  assert.ok(intermediate.every((c) => c.level === 'Menengah'));

  const byQuery = filterCourses(COURSES, {
    categoryId: 'semua',
    level: 'semua',
    query: 'komunikasi',
  });
  assert.ok(byQuery.length >= 1);
  assert.ok(byQuery.some((c) => c.id === 'komunikasi-efektif-publik'));

  const empty = filterCourses(COURSES, {
    categoryId: 'semua',
    level: 'semua',
    query: 'zzzznonexistentxyz',
  });
  assert.equal(empty.length, 0);
});

test('sortCourses orders by recommended, shortest duration, and newest', () => {
  const recommended = sortCourses(COURSES, 'rekomendasi');
  assert.equal(recommended[0].id, 'literasi-digital-keamanan');

  const shortest = sortCourses(COURSES, 'terpendek');
  const firstSum = shortest[0].chapters.reduce((s, ch) => s + ch.durationMinutes, 0);
  const lastSum = shortest[shortest.length - 1].chapters.reduce(
    (s, ch) => s + ch.durationMinutes,
    0,
  );
  assert.ok(firstSum <= lastSum);

  const newest = sortCourses(COURSES, 'terbaru');
  assert.ok(newest[0].updatedOrder >= newest[newest.length - 1].updatedOrder);
});

test('getFeaturedCourses returns ordered featured items', () => {
  const featured = getFeaturedCourses(COURSES);
  assert.equal(featured.length, 3);
  assert.equal(featured[0].featuredRank, 1);
  assert.equal(featured[1].featuredRank, 2);
  assert.equal(featured[2].featuredRank, 3);
});

test('getRelatedCourses excludes target course and prefers same category', () => {
  const target = COURSES[0];
  const related = getRelatedCourses(COURSES, target, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((c) => c.id !== target.id));
  assert.equal(related[0].categoryId, target.categoryId);
});

test('getAdjacentChapters handles start, middle, and end cleanly', () => {
  const chapters = COURSES[0].chapters;
  const first = getAdjacentChapters(chapters, chapters[0].id);
  assert.equal(first.prev, null);
  assert.equal(first.next?.id, chapters[1].id);
  assert.equal(first.currentIndex, 0);

  const last = getAdjacentChapters(chapters, chapters[chapters.length - 1].id);
  assert.equal(last.next, null);
  assert.equal(last.prev?.id, chapters[chapters.length - 2].id);
  assert.equal(last.currentIndex, chapters.length - 1);
});

test('computeProgressPercent deduplicates and caps cleanly', () => {
  const ids = ['a', 'b', 'c', 'd'];
  assert.equal(computeProgressPercent(4, [], ids), 0);
  assert.equal(computeProgressPercent(4, ['a', 'a', 'b'], ids), 50);
  assert.equal(computeProgressPercent(4, ['a', 'b', 'c', 'd', 'unknown'], ids), 100);
});

test('getResumeChapterId prefers valid lastChapterId else first unread', () => {
  const course = COURSES[0];
  assert.equal(
    getResumeChapterId(course, [course.chapters[0].id], course.chapters[2].id),
    course.chapters[2].id,
  );
  assert.equal(
    getResumeChapterId(course, [course.chapters[0].id], undefined),
    course.chapters[1].id,
  );
});

test('formatDuration handles minutes and hours cleanly', () => {
  assert.equal(formatDuration(25), '25 menit');
  assert.equal(formatDuration(60), '1 jam');
  assert.equal(formatDuration(75), '1 jam 15 mnt');
});
