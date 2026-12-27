/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthPage } from './components/AuthPage';
import { CatalogPage } from './components/CatalogPage';
import { ContentPage } from './components/ContentPage';
import { DetailPage } from './components/DetailPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistoryPage } from './components/HistoryPage';
import { HomePage } from './components/HomePage';
import { AuthProvider } from './contexts/AuthContext';
import { CATEGORIES as STATIC_CATEGORIES } from './data/categories';
import { COURSES as STATIC_COURSES } from './data/courses';
import {
  Category,
  LearningCourse,
  ReadingProgress,
  RouteState,
} from './types/learning';
import {
  fetchCategories,
  fetchPublishedMaterials,
  managedCategoryToCategory,
  managedMaterialToCourse,
} from './utils/contentRepository';
import { loadProgress, saveProgress } from './utils/storage';

const THEME_STORAGE_KEY = 'learnspace_theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function parseHash(
  allCourses: LearningCourse[],
  allCategoryIds: Set<string>,
): RouteState {
  if (typeof window === 'undefined') {
    return { page: 'beranda' };
  }
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'beranda') {
    return { page: 'beranda' };
  }
  if (raw === 'login' || raw === 'masuk') {
    return { page: 'login' };
  }
  if (raw === 'register' || raw === 'daftar') {
    return { page: 'register' };
  }
  if (raw === 'riwayat') {
    return { page: 'riwayat' };
  }
  if (raw === 'admin') {
    return { page: 'admin' };
  }

  const parts = raw.split('/').filter(Boolean);
  if (parts[0] === 'katalog') {
    const maybeCat = parts[1];
    if (maybeCat && (allCategoryIds.has(maybeCat) || maybeCat !== 'semua')) {
      return { page: 'katalog', category: maybeCat };
    }
    return { page: 'katalog', category: 'semua' };
  }

  if (parts[0] === 'materi' && parts[1]) {
    const course = allCourses.find((c) => c.id === parts[1]);
    if (!course) {
      return { page: 'katalog', category: 'semua' };
    }
    if (parts[2] === 'baca') {
      const matched = parts[3]
        ? course.chapters.find((c) => c.id === parts[3])
        : undefined;
      const targetChapter = matched ?? course.chapters[0];
      if (targetChapter) {
        return { page: 'baca', courseId: course.id, chapterId: targetChapter.id };
      }
    }
    return { page: 'detail', courseId: course.id };
  }

  return { page: 'beranda' };
}

function buildHash(route: RouteState): string {
  if (route.page === 'login') return '#/login';
  if (route.page === 'register') return '#/register';
  if (route.page === 'riwayat') return '#/riwayat';
  if (route.page === 'admin') return '#/admin';
  if (route.page === 'katalog') {
    return route.category && route.category !== 'semua'
      ? `#/katalog/${route.category}`
      : '#/katalog';
  }
  if (route.page === 'detail' && route.courseId) {
    return `#/materi/${route.courseId}`;
  }
  if (route.page === 'baca' && route.courseId && route.chapterId) {
    return `#/materi/${route.courseId}/baca/${route.chapterId}`;
  }
  return '#/beranda';
}

function LearnSpaceShell() {
  const [remoteCategories, setRemoteCategories] = useState<Category[]>([]);
  const [remoteCourses, setRemoteCourses] = useState<LearningCourse[]>([]);
  const [progress, setProgress] = useState<ReadingProgress>(() => loadProgress());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme());

  const categories = useMemo<Category[]>(() => {
    const map = new Map<string, Category>();
    STATIC_CATEGORIES.forEach((cat) => map.set(cat.id, cat));
    remoteCategories.forEach((cat) => map.set(cat.id, cat));
    return Array.from(map.values());
  }, [remoteCategories]);

  const categoryIdSet = useMemo(
    () => new Set(categories.map((c) => c.id)),
    [categories],
  );

  const courses = useMemo<LearningCourse[]>(() => {
    const map = new Map<string, LearningCourse>();
    STATIC_COURSES.forEach((c) => map.set(c.id, c));
    remoteCourses.forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [remoteCourses]);

  const [route, setRoute] = useState<RouteState>(() =>
    parseHash(STATIC_COURSES, new Set(STATIC_CATEGORIES.map((c) => c.id))),
  );

  const loadPortalData = useCallback(async () => {
    try {
      const [cats, mats] = await Promise.all([
        fetchCategories(),
        fetchPublishedMaterials(),
      ]);
      const catNameMap = new Map<string, string>();
      STATIC_CATEGORIES.forEach((c) => catNameMap.set(c.id, c.name));
      cats.forEach((c) => catNameMap.set(c.categoryId, c.name));

      setRemoteCategories(cats.map(managedCategoryToCategory));
      setRemoteCourses(
        mats.map((m) => managedMaterialToCourse(m, catNameMap.get(m.categoryId))),
      );
    } catch {
      // Keep static LearnSpace catalog available gracefully if offline or not yet seeded.
    }
  }, []);

  useEffect(() => {
    void loadPortalData();
  }, [loadPortalData]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage restrictions.
    }
  }, [theme]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(courses, categoryIdSet));
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [courses, categoryIdSet]);

  // Re-resolve direct hash links to newly loaded Firestore materials
  useEffect(() => {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (raw.startsWith('materi/') && route.page === 'katalog') {
      const resolved = parseHash(courses, categoryIdSet);
      if (resolved.page === 'detail' || resolved.page === 'baca') {
        setRoute(resolved);
      }
    }
  }, [courses, categoryIdSet, route.page]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigate = useCallback((nextRoute: RouteState) => {
    setRoute(nextRoute);
    const nextHash = buildHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }

    if (nextRoute.page === 'baca' && nextRoute.courseId && nextRoute.chapterId) {
      setProgress((prev) => ({
        ...prev,
        lastChapterByCourse: {
          ...prev.lastChapterByCourse,
          [nextRoute.courseId!]: nextRoute.chapterId!,
        },
      }));
    }

    if (nextRoute.page === 'beranda' && nextRoute.scrollTo) {
      const targetId = nextRoute.scrollTo;
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleCategoryChange = useCallback((category: string) => {
    const nextRoute: RouteState = { page: 'katalog', category };
    setRoute(nextRoute);
    const nextHash = buildHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleMarkComplete = useCallback((courseId: string, chapterId: string) => {
    setProgress((prev) => {
      const current = prev.completedChapterIds[courseId] ?? [];
      if (current.includes(chapterId)) {
        return prev;
      }
      return {
        ...prev,
        completedChapterIds: {
          ...prev.completedChapterIds,
          [courseId]: [...current, chapterId],
        },
      };
    });
  }, []);

  const handleToggleSave = useCallback((courseId: string) => {
    setProgress((prev) => {
      const exists = prev.savedCourseIds.includes(courseId);
      return {
        ...prev,
        savedCourseIds: exists
          ? prev.savedCourseIds.filter((id) => id !== courseId)
          : [...prev.savedCourseIds, courseId],
      };
    });
  }, []);

  const activeCourse = route.courseId
    ? courses.find((c) => c.id === route.courseId)
    : undefined;
  const activeChapter =
    activeCourse && route.chapterId
      ? activeCourse.chapters.find((c) => c.id === route.chapterId) ??
        activeCourse.chapters[0]
      : undefined;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-ink)] transition-colors duration-200">
      <Header
        currentPage={route.page}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />

      <div className="flex-1">
        {route.page === 'beranda' && (
          <HomePage
            categories={categories}
            courses={courses}
            onNavigate={navigate}
          />
        )}

        {route.page === 'katalog' && (
          <CatalogPage
            categories={categories}
            courses={courses}
            initialCategory={route.category ?? 'semua'}
            progress={progress}
            onCategoryChange={handleCategoryChange}
            onNavigate={navigate}
          />
        )}

        {route.page === 'detail' && activeCourse && (
          <DetailPage
            categories={categories}
            courses={courses}
            course={activeCourse}
            progress={progress}
            onToggleSave={handleToggleSave}
            onNavigate={navigate}
          />
        )}

        {route.page === 'baca' && activeCourse && activeChapter && (
          <ContentPage
            categories={categories}
            course={activeCourse}
            chapter={activeChapter}
            progress={progress}
            onMarkComplete={handleMarkComplete}
            onNavigate={navigate}
          />
        )}

        {(route.page === 'login' || route.page === 'register') && (
          <AuthPage mode={route.page} onNavigate={navigate} />
        )}

        {route.page === 'riwayat' && <HistoryPage onNavigate={navigate} />}

        {route.page === 'admin' && (
          <AdminDashboard
            onNavigate={navigate}
            onPortalDataChanged={loadPortalData}
          />
        )}
      </div>

      {route.page !== 'baca' && route.page !== 'admin' && (
        <Footer categories={categories} onNavigate={navigate} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LearnSpaceShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
