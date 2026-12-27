import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
} from 'lucide-react';
import { Category, LearningCourse, ReadingProgress, RouteState } from '../types/learning';
import {
  computeProgressPercent,
  formatDuration,
  getCourseTotalMinutes,
  getRelatedCourses,
  getResumeChapterId,
} from '../utils/catalog';
import { CourseCover } from './CourseCover';

interface DetailPageProps {
  categories: Category[];
  courses: LearningCourse[];
  course: LearningCourse;
  progress: ReadingProgress;
  onToggleSave: (courseId: string) => void;
  onNavigate: (route: RouteState) => void;
}

export function DetailPage({
  categories,
  courses,
  course,
  progress,
  onToggleSave,
  onNavigate,
}: DetailPageProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const category = categoryMap.get(course.categoryId) ?? {
    id: course.categoryId,
    name: 'Umum',
    shortName: 'Umum',
    description: '',
    coverImage: '',
    plateTone: 'var(--plate-tech)',
  };
  const totalMinutes = getCourseTotalMinutes(course);
  const completedIds = progress.completedChapterIds[course.id] ?? [];
  const percent = computeProgressPercent(
    course.chapters.length,
    completedIds,
    course.chapters.map((c) => c.id),
  );
  const lastChapterId = progress.lastChapterByCourse[course.id];
  const resumeChapterId = getResumeChapterId(course, completedIds, lastChapterId);
  const resumeChapter = course.chapters.find((c) => c.id === resumeChapterId);
  const isSaved = progress.savedCourseIds.includes(course.id);
  const hasStarted = completedIds.length > 0 || Boolean(lastChapterId);
  const related = getRelatedCourses(courses, course, 3);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]"
      >
        <button
          type="button"
          onClick={() => onNavigate({ page: 'beranda' })}
          className="inline-flex min-h-[36px] items-center py-1 hover:text-[var(--accent-text)]"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
          className="inline-flex min-h-[36px] items-center py-1 hover:text-[var(--accent-text)]"
        >
          Katalog
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() =>
            onNavigate({ page: 'katalog', category: course.categoryId })
          }
          className="inline-flex min-h-[36px] items-center py-1 hover:text-[var(--accent-text)]"
        >
          {category.name}
        </button>
      </nav>

      {/* Main Split */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Main Content */}
        <div className="min-w-0 lg:col-span-8">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {category.name}
            <span className="mx-2" aria-hidden="true">·</span>
            {course.level}
          </p>
          <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium tracking-tight text-[var(--text-ink)] sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {course.subtitle}
          </p>

          <div className="mt-8 overflow-hidden rounded-xl">
            <CourseCover course={course} aspectClass="aspect-[16/10]" />
          </div>

          {/* About / Overview */}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-medium text-[var(--text-ink)]">
              Gambaran Materi
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-[1.75] text-[var(--text-prose)]">
              {course.description.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Learning Outcomes */}
          <section className="mt-12 border-t border-[var(--border-line)] pt-10">
            <h2 className="font-display text-2xl font-medium text-[var(--text-ink)]">
              Yang Akan Dipelajari
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {course.outcomes.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-ink)]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Chapter Syllabus */}
          <section className="mt-12 border-t border-[var(--border-line)] pt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-medium text-[var(--text-ink)]">
                Daftar Bab
              </h2>
              <span className="tabular-nums text-xs text-[var(--text-muted)]">
                {course.chapters.length} bab · {formatDuration(totalMinutes)}
              </span>
            </div>

            <div className="mt-6 divide-y divide-[var(--border-line)] border-y border-[var(--border-line)]">
              {course.chapters.map((chapter) => {
                const isDone = completedIds.includes(chapter.id);
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'baca',
                        courseId: course.id,
                        chapterId: chapter.id,
                      })
                    }
                    className="group flex w-full items-start justify-between gap-4 py-5 text-left transition-colors hover:bg-[var(--bg-surface)] sm:px-3"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="tabular-nums mt-0.5 shrink-0 text-xs font-medium text-[var(--text-muted)]">
                        {String(chapter.order).padStart(2, '0')}.
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-medium text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)]">
                          {chapter.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {chapter.summary}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 text-xs text-[var(--text-muted)]">
                      <span className="tabular-nums">
                        {chapter.durationMinutes} mnt
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Dibaca
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Summary */}
        <aside className="lg:col-span-4">
          <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-medium text-[var(--text-ink)]">
              Ringkasan Materi
            </h2>

            {percent > 0 && (
              <div className="mt-4 border-b border-[var(--border-line)] pb-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Progres membaca</span>
                  <span className="tabular-nums font-medium text-[var(--text-ink)]">
                    {completedIds.length} dari {course.chapters.length} bab
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-line)]">
                  <div
                    className="h-full origin-left bg-[var(--accent)] transition-transform duration-300"
                    style={{ transform: `scaleX(${percent / 100})` }}
                  />
                </div>
              </div>
            )}

            <dl className="mt-4 divide-y divide-[var(--border-line)] text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Kategori</dt>
                <dd className="text-right font-medium text-[var(--text-ink)]">
                  {category.shortName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Tingkat</dt>
                <dd className="text-right font-medium text-[var(--text-ink)]">
                  {course.level}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Jumlah bab</dt>
                <dd className="tabular-nums text-right font-medium text-[var(--text-ink)]">
                  {course.chapters.length} bab
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Estimasi baca</dt>
                <dd className="tabular-nums text-right font-medium text-[var(--text-ink)]">
                  {formatDuration(totalMinutes)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Penyusun</dt>
                <dd className="text-right">
                  <span className="block font-medium text-[var(--text-ink)]">
                    {course.author}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {course.authorRole}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[var(--text-muted)]">Diperbarui</dt>
                <dd className="text-right font-medium text-[var(--text-ink)]">
                  {course.updatedAt}
                </dd>
              </div>
            </dl>

            <div className="mt-5 text-xs leading-relaxed text-[var(--text-muted)]">
              <strong className="font-medium text-[var(--text-ink)]">Cocok untuk:</strong>{' '}
              {course.audience}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'baca',
                    courseId: course.id,
                    chapterId: resumeChapterId,
                  })
                }
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                <BookOpen className="h-4 w-4" />
                {hasStarted && resumeChapter
                  ? `Lanjutkan Bab ${resumeChapter.order}`
                  : 'Mulai Membaca'}
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(course.id)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <Bookmark
                  className={`h-4 w-4 ${isSaved ? 'fill-[var(--accent-text)] text-[var(--accent-text)]' : ''}`}
                />
                {isSaved ? 'Tersimpan di Daftar Bacaan' : 'Simpan Daftar Bacaan'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onNavigate({ page: 'katalog', category: course.categoryId })
            }
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke katalog {category.shortName}
          </button>
        </aside>
      </div>

      {/* Related Courses */}
      <section className="mt-14 border-t border-[var(--border-line)] pt-10 sm:mt-20 sm:pt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-medium text-[var(--text-ink)]">
            Materi Terkait
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 py-2 text-sm font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
          >
            Lihat semua
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-soft-blue)]"
            >
              <button
                type="button"
                onClick={() => onNavigate({ page: 'detail', courseId: item.id })}
                className="block overflow-hidden text-left"
              >
                <CourseCover course={item} aspectClass="aspect-[4/3]" />
              </button>
              <div className="p-5">
                <p className="text-xs text-[var(--text-muted)]">
                  {categoryMap.get(item.categoryId)?.shortName ?? 'Umum'}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {item.level}
                </p>
                <h3 className="font-display mt-1.5 text-lg leading-snug font-medium text-[var(--text-ink)]">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'detail', courseId: item.id })}
                    className="text-left transition-colors hover:text-[var(--accent-text)]"
                  >
                    {item.title}
                  </button>
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
