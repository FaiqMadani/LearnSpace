import { ReadingProgress } from '../types/learning';

const STORAGE_KEY = 'learnspace_reading_progress_v1';

const EMPTY_PROGRESS: ReadingProgress = {
  completedChapterIds: {},
  lastChapterByCourse: {},
  savedCourseIds: [],
};

export function loadProgress(): ReadingProgress {
  if (typeof window === 'undefined') {
    return EMPTY_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ReadingProgress>;
    return {
      completedChapterIds: parsed.completedChapterIds ?? {},
      lastChapterByCourse: parsed.lastChapterByCourse ?? {},
      savedCourseIds: Array.isArray(parsed.savedCourseIds) ? parsed.savedCourseIds : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: ReadingProgress): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors silently.
  }
}
