import {
  Chapter,
  DifficultyLevel,
  LearningCourse,
  SortOption,
} from '../types/learning';

export interface CourseFilters {
  categoryId: string;
  level: DifficultyLevel | 'semua';
  query: string;
}

export function getCourseTotalMinutes(course: LearningCourse): number {
  if (course.estimatedDurationOverride && course.estimatedDurationOverride > 0) {
    return course.estimatedDurationOverride;
  }
  return course.chapters.reduce((sum, chapter) => sum + chapter.durationMinutes, 0);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} menit`;
  }
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining === 0 ? `${hours} jam` : `${hours} jam ${remaining} mnt`;
}

export function filterCourses(
  courses: LearningCourse[],
  filters: CourseFilters,
): LearningCourse[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return courses.filter((course) => {
    if (filters.categoryId !== 'semua' && course.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.level !== 'semua' && course.level !== filters.level) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      course.title,
      course.subtitle,
      course.author,
      ...course.description,
      ...course.chapters.map((c) => c.title),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function sortCourses(
  courses: LearningCourse[],
  sortBy: SortOption,
): LearningCourse[] {
  const copy = [...courses];

  if (sortBy === 'terpendek') {
    return copy.sort((a, b) => getCourseTotalMinutes(a) - getCourseTotalMinutes(b));
  }

  if (sortBy === 'terbaru') {
    return copy.sort((a, b) => b.updatedOrder - a.updatedOrder);
  }

  return copy.sort((a, b) => {
    const featA = a.featured ? a.featuredRank ?? 99 : 100;
    const featB = b.featured ? b.featuredRank ?? 99 : 100;
    if (featA !== featB) return featA - featB;
    return b.updatedOrder - a.updatedOrder;
  });
}

export interface CatalogStats {
  totalCategories: number;
  totalCourses: number;
  totalChapters: number;
  totalMinutes: number;
}

export function computeCatalogStats(
  courses: LearningCourse[],
  categoryCount: number,
): CatalogStats {
  const totalChapters = courses.reduce((sum, c) => sum + c.chapters.length, 0);
  const totalMinutes = courses.reduce((sum, c) => sum + getCourseTotalMinutes(c), 0);
  return {
    totalCategories: categoryCount,
    totalCourses: courses.length,
    totalChapters,
    totalMinutes,
  };
}

export function getFeaturedCourses(courses: LearningCourse[]): LearningCourse[] {
  return courses
    .filter((course) => course.featured)
    .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));
}

export function getRelatedCourses(
  courses: LearningCourse[],
  targetCourse: LearningCourse,
  limit = 3,
): LearningCourse[] {
  const sameCategory = courses.filter(
    (c) => c.id !== targetCourse.id && c.categoryId === targetCourse.categoryId,
  );
  const others = courses.filter(
    (c) => c.id !== targetCourse.id && c.categoryId !== targetCourse.categoryId,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAdjacentChapters(
  chapters: Chapter[],
  currentChapterId: string,
): { prev: Chapter | null; next: Chapter | null; currentIndex: number } {
  const index = chapters.findIndex((c) => c.id === currentChapterId);
  if (index === -1) {
    return { prev: null, next: null, currentIndex: -1 };
  }
  return {
    prev: index > 0 ? chapters[index - 1] : null,
    next: index < chapters.length - 1 ? chapters[index + 1] : null,
    currentIndex: index,
  };
}

export function computeProgressPercent(
  totalChapters: number,
  completedIds: string[],
  validChapterIds?: string[],
): number {
  if (totalChapters <= 0) return 0;
  const uniqueCompleted = new Set(completedIds);
  let count = uniqueCompleted.size;
  if (validChapterIds) {
    const validSet = new Set(validChapterIds);
    count = 0;
    uniqueCompleted.forEach((id) => {
      if (validSet.has(id)) count += 1;
    });
  }
  return Math.min(100, Math.round((count / totalChapters) * 100));
}

export function getResumeChapterId(
  course: LearningCourse,
  completedIds: string[],
  lastChapterId?: string,
): string {
  if (lastChapterId && course.chapters.some((c) => c.id === lastChapterId)) {
    return lastChapterId;
  }
  const firstUnread = course.chapters.find((c) => !completedIds.includes(c.id));
  return firstUnread ? firstUnread.id : course.chapters[0]?.id ?? '';
}

export function countCoursesByCategory(
  courses: LearningCourse[],
  categoryId: string,
): number {
  return courses.filter((c) => c.categoryId === categoryId).length;
}
