import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, ChevronDown, RotateCcw, Search, X } from 'lucide-react';
import {
  Category,
  DifficultyLevel,
  LearningCourse,
  ReadingProgress,
  RouteState,
  SortOption,
} from '../types/learning';
import {
  computeProgressPercent,
  filterCourses,
  formatDuration,
  getCourseTotalMinutes,
  sortCourses,
} from '../utils/catalog';
import { CategoryIcon } from './CategoryIcon';
import { CourseCover } from './CourseCover';

interface CatalogPageProps {
  categories: Category[];
  courses: LearningCourse[];
  initialCategory: string;
  progress: ReadingProgress;
  onCategoryChange: (category: string) => void;
  onNavigate: (route: RouteState) => void;
}

function CourseCard({
  course,
  categoryLabel,
  progress,
  onNavigate,
}: {
  course: LearningCourse;
  categoryLabel: string;
  progress: ReadingProgress;
  onNavigate: (route: RouteState) => void;
}) {
  const totalMinutes = getCourseTotalMinutes(course);
  const completedIds = progress.completedChapterIds[course.id] ?? [];
  const percent = computeProgressPercent(
    course.chapters.length,
    completedIds,
    course.chapters.map((c) => c.id),
  );
  const isSaved = progress.savedCourseIds.includes(course.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-soft-blue)]">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'detail', courseId: course.id })}
        className="block overflow-hidden text-left"
      >
        <CourseCover course={course} aspectClass="aspect-[4/3]" />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="truncate">
            {categoryLabel}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {course.level}
          </span>
          {isSaved && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--accent-text)]">
              <Bookmark className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Tersimpan
            </span>
          )}
        </div>

        <h3 className="font-display mt-2 text-xl leading-snug font-medium text-[var(--text-ink)]">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'detail', courseId: course.id })}
            className="text-left transition-colors hover:text-[var(--accent-text)]"
          >
            {course.title}
          </button>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {course.subtitle}
        </p>

        {percent > 0 && (
          <div className="mt-3">
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-line)]">
              <div
                className="h-full origin-left bg-[var(--accent-soft-blue)] transition-transform duration-300"
                style={{ transform: `scaleX(${percent / 100})` }}
              />
            </div>
            <p className="tabular-nums mt-1 text-xs text-[var(--text-muted)]">
              {percent}% dibaca
            </p>
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--border-line)] pt-3.5 text-xs text-[var(--text-muted)]">
            <span className="tabular-nums">
              {course.chapters.length} bab · {formatDuration(totalMinutes)}
            </span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'detail', courseId: course.id })}
              className="-my-2 inline-flex min-h-[40px] shrink-0 items-center gap-1 px-1 font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
            >
              Lihat Detail
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CatalogPage({
  categories,
  courses,
  initialCategory,
  progress,
  onCategoryChange,
  onNavigate,
}: CatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [level, setLevel] = useState<DifficultyLevel | 'semua'>('semua');
  const [sortBy, setSortBy] = useState<SortOption>('rekomendasi');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const filtered = useMemo(() => {
    const matched = filterCourses(courses, {
      categoryId: initialCategory,
      level,
      query: searchQuery,
    });
    return sortCourses(matched, sortBy);
  }, [courses, initialCategory, level, searchQuery, sortBy]);

  const hasActiveFilters =
    initialCategory !== 'semua' || level !== 'semua' || searchQuery.trim() !== '';

  const showGrouped =
    initialCategory === 'semua' &&
    level === 'semua' &&
    searchQuery.trim() === '' &&
    sortBy === 'rekomendasi';

  const resetFilters = () => {
    onCategoryChange('semua');
    setLevel('semua');
    setSearchQuery('');
    setSortBy('rekomendasi');
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[var(--text-ink)] sm:text-4xl">
            Katalog Pembelajaran
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            Jelajahi materi terstruktur yang dikelompokkan berdasarkan {categories.length}{' '}
            kategori utama.
          </p>
        </div>
        <p className="tabular-nums shrink-0 whitespace-nowrap text-sm text-[var(--text-muted)]" aria-live="polite">
          Menampilkan <strong className="font-semibold text-[var(--text-ink)]">{filtered.length}</strong>{' '}
          dari {courses.length} materi
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter kategori pembelajaran"
        className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 items-center gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={initialCategory === 'semua'}
          onClick={() => onCategoryChange('semua')}
          className={`inline-flex min-h-[42px] shrink-0 snap-start items-center whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            initialCategory === 'semua'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
          }`}
        >
          Semua Kategori
        </button>
        {categories.map((category) => {
          const active = initialCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(category.id)}
              className={`inline-flex min-h-[42px] shrink-0 snap-start items-center whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-6">
          <label htmlFor="catalog-search" className="sr-only">
            Cari materi pembelajaran
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, topik, atau penulis..."
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Hapus kata kunci pencarian"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative sm:col-span-1 lg:col-span-3">
          <label htmlFor="catalog-level" className="sr-only">
            Filter tingkat kesulitan
          </label>
          <select
            id="catalog-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as DifficultyLevel | 'semua')}
            className="min-h-[44px] w-full appearance-none rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] py-2.5 pl-3.5 pr-9 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
          >
            <option value="semua">Semua Tingkat</option>
            <option value="Pemula">Pemula</option>
            <option value="Menengah">Menengah</option>
            <option value="Lanjutan">Lanjutan</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
        </div>

        <div className="relative sm:col-span-1 lg:col-span-3">
          <label htmlFor="catalog-sort" className="sr-only">
            Urutkan materi
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[44px] w-full appearance-none rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] py-2.5 pl-3.5 pr-9 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
          >
            <option value="rekomendasi">Urutan: Per Kategori</option>
            <option value="terpendek">Durasi Terpendek</option>
            <option value="terbaru">Paling Baru</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="min-w-0">
            Filter aktif
            {initialCategory !== 'semua'
              ? ` · ${categoryMap.get(initialCategory)?.name ?? initialCategory}`
              : ''}
            {level !== 'semua' ? ` · ${level}` : ''}
            {searchQuery.trim() ? ` · “${searchQuery.trim()}”` : ''}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="-my-2 inline-flex min-h-[40px] shrink-0 items-center gap-1 px-1 font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter
          </button>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-medium text-[var(--text-ink)]">
            Materi tidak ditemukan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            Belum ada materi yang cocok dengan kata kunci atau filter pilihan
            Anda. Coba gunakan kata kunci lain atau tampilkan semua kategori.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filter
          </button>
        </div>
      ) : showGrouped ? (
        <div className="mt-12 space-y-14">
          {categories.map((category) => {
            const categoryCourses = courses.filter(
              (c) => c.categoryId === category.id,
            );
            if (categoryCourses.length === 0) return null;
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--border-line)] pb-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-text)]">
                      <CategoryIcon categoryId={category.id} className="h-5 w-5" />
                    </div>
                    <div>
                      <h2
                        id={`cat-${category.id}`}
                        className="font-display text-xl font-medium text-[var(--text-ink)] sm:text-2xl"
                      >
                        {category.name}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                        {category.description}
                      </p>
                    </div>
                  </div>
                  <span className="tabular-nums shrink-0 text-xs font-medium text-[var(--text-muted)]">
                    {categoryCourses.length} materi
                  </span>
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {categoryCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      categoryLabel={category.shortName}
                      progress={progress}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              categoryLabel={categoryMap.get(course.categoryId)?.shortName ?? 'Umum'}
              progress={progress}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </main>
  );
}
