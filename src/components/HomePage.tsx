import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Layers } from 'lucide-react';
import { HERO_IMAGE } from '../data/categories';
import { Category, LearningCourse, RouteState } from '../types/learning';
import {
  computeCatalogStats,
  countCoursesByCategory,
  formatDuration,
  getCourseTotalMinutes,
  getFeaturedCourses,
} from '../utils/catalog';
import { CategoryIcon } from './CategoryIcon';
import { CourseCover } from './CourseCover';

interface HomePageProps {
  categories: Category[];
  courses: LearningCourse[];
  onNavigate: (route: RouteState) => void;
}

export function HomePage({ categories, courses, onNavigate }: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));
  const stats = computeCatalogStats(courses, categories.length);
  const featured = getFeaturedCourses(courses);
  const leadCourse = featured[0];
  const secondaryCourses = featured.slice(1, 3);

  return (
    <main>
      {/* Hero Section */}
      <section className="border-b border-[var(--border-line)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-9 sm:px-8 sm:pb-14 sm:pt-14 lg:pb-16 lg:pt-20">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-[var(--accent-soft-blue)]">
                Portal Pembelajaran Interaktif
              </p>
              <h1 className="font-display mt-3 text-[clamp(1.95rem,4.4vw,3.5rem)] leading-[1.12] font-medium tracking-tight text-[var(--text-ink)]">
                Selamat datang di ruang belajar untuk semua.
              </h1>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:mt-5 sm:text-lg">
                LearnSpace membantu siswa, mahasiswa, dan masyarakat umum
                menemukan serta mempelajari materi edukasi terstruktur dari
                beragam kategori secara mudah dan nyaman.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
                >
                  Jelajahi Katalog
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#kategori"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById('kategori')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] sm:w-auto"
                >
                  Lihat Kategori
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-image-fallback)] lg:aspect-auto lg:h-full lg:min-h-[360px]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Ruang baca modern yang terang dengan buku terbuka dan meja kayu"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover dark:brightness-[0.88]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--plate-tech)] p-8 text-center">
                    <p className="font-display text-2xl text-[var(--accent-text)]">
                      LearnSpace Reading Room
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quiet Stats Strip */}
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-[var(--border-line)] pt-7 sm:mt-12 sm:grid-cols-4 sm:gap-6 sm:pt-8">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--accent-text)] sm:h-10 sm:w-10">
                <Layers className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display tabular-nums text-xl leading-none font-medium text-[var(--text-ink)] sm:text-2xl">
                  {stats.totalCategories}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Kategori unggulan</p>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--accent-text)] sm:h-10 sm:w-10">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display tabular-nums text-xl leading-none font-medium text-[var(--text-ink)] sm:text-2xl">
                  {stats.totalCourses}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Materi kurasi</p>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--accent-text)] sm:h-10 sm:w-10">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display tabular-nums text-xl leading-none font-medium text-[var(--text-ink)] sm:text-2xl">
                  {stats.totalChapters}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Bab bacaan</p>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--accent-text)] sm:h-10 sm:w-10">
                <Clock className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-display tabular-nums whitespace-nowrap text-base leading-none font-medium text-[var(--text-ink)] sm:text-xl lg:text-2xl">
                  {formatDuration(stats.totalMinutes)}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Estimasi baca</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Unggulan Section */}
      <section
        id="kategori"
        className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[var(--text-ink)] sm:text-3xl">
              Kategori Pembelajaran Unggulan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              Pilih bidang yang paling relevan dengan kebutuhan belajar Anda hari ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start whitespace-nowrap py-2 text-sm font-medium text-[var(--accent-text)] transition-colors hover:text-[var(--accent-text-hover)] sm:self-auto"
          >
            Lihat katalog lengkap
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const count = countCoursesByCategory(courses, category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  onNavigate({ page: 'katalog', category: category.id })
                }
                className="group flex h-full flex-col rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-soft-blue)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-text)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
                    <CategoryIcon categoryId={category.id} className="h-5 w-5" />
                  </div>
                  <span className="tabular-nums text-xs font-medium text-[var(--text-muted)]">
                    {count} materi
                  </span>
                </div>
                <h3 className="font-display mt-5 text-xl font-medium text-[var(--text-ink)] transition-colors group-hover:text-[var(--accent-text)]">
                  {category.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {category.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-text)]">
                  Buka kategori
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Materi Populer Section */}
      <section className="border-y border-[var(--border-line)] bg-[var(--bg-surface)] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-3 border-b border-[var(--border-line)] pb-5 sm:flex-row sm:items-end sm:gap-4">
            <div>
              <h2 className="font-display text-2xl font-medium tracking-tight text-[var(--text-ink)] sm:text-3xl">
                Materi Pembelajaran Populer
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Pilihan materi favorit pembaca untuk mulai belajar minggu ini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start whitespace-nowrap py-2 text-sm font-medium text-[var(--accent-text)] transition-colors hover:text-[var(--accent-text-hover)] sm:self-auto"
            >
              Semua materi
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Lead Featured Card */}
          {leadCourse && (
            <article className="group mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-5 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-10">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'detail', courseId: leadCourse.id })}
                className="block min-w-0 overflow-hidden rounded-xl text-left lg:col-span-7"
              >
                <CourseCover course={leadCourse} aspectClass="aspect-[16/10]" />
              </button>
              <div className="min-w-0 lg:col-span-5">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {categoryNameMap.get(leadCourse.categoryId) ?? 'Umum'}
                  <span className="mx-2" aria-hidden="true">·</span>
                  {leadCourse.level}
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatDuration(getCourseTotalMinutes(leadCourse))}
                  </span>
                </p>
                <h3 className="font-display mt-3 text-2xl leading-snug font-medium text-[var(--text-ink)] sm:text-3xl">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'detail', courseId: leadCourse.id })
                    }
                    className="text-left transition-colors hover:text-[var(--accent-text)]"
                  >
                    {leadCourse.title}
                  </button>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  {leadCourse.subtitle}
                </p>
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  Disusun oleh {leadCourse.author}
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {leadCourse.chapters.length} bab
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'detail', courseId: leadCourse.id })
                  }
                  className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
                >
                  Lihat Detail Materi
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          )}

          {/* Secondary Popular Courses */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {secondaryCourses.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-canvas)] transition-colors hover:border-[var(--accent-soft-blue)]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'detail', courseId: course.id })}
                  className="block overflow-hidden text-left"
                >
                  <CourseCover course={course} aspectClass="aspect-[16/9]" />
                </button>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {categoryNameMap.get(course.categoryId) ?? 'Umum'}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {course.level}
                  </p>
                  <h3 className="font-display mt-2 text-xl leading-snug font-medium text-[var(--text-ink)]">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'detail', courseId: course.id })
                      }
                      className="text-left transition-colors hover:text-[var(--accent-text)]"
                    >
                      {course.title}
                    </button>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {course.subtitle}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--border-line)] pt-4 text-xs text-[var(--text-muted)]">
                      <span className="tabular-nums">
                        {course.chapters.length} bab · {formatDuration(getCourseTotalMinutes(course))}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'detail', courseId: course.id })
                        }
                        className="-my-2 inline-flex min-h-[40px] items-center gap-1 px-1 font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
                      >
                        Lihat Detail
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Tentang LearnSpace */}
      <section
        id="tentang"
        className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20"
      >
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-medium tracking-tight text-[var(--text-ink)] sm:text-3xl">
            Mengapa belajar di LearnSpace
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            Dirancang agar siswa, mahasiswa, dan masyarakat umum dapat membaca
            dengan tenang dan terarah.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          <div className="border-t border-[var(--border-line)] pt-5">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              01. Terbuka untuk semua
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Seluruh materi dapat langsung diakses tanpa hambatan dan mudah
              dipahami oleh siapa pun.
            </p>
          </div>
          <div className="border-t border-[var(--border-line)] pt-5">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              02. Terstruktur & praktis
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Setiap topik disusun berurutan dengan contoh keseharian, daftar
              langkah, dan catatan penting.
            </p>
          </div>
          <div className="border-t border-[var(--border-line)] pt-5">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              03. Nyaman di berbagai layar
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Mendukung mode terang dan gelap serta tata letak responsif untuk
              komputer, tablet, dan ponsel.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
