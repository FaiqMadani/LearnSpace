import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  List,
  X,
} from 'lucide-react';
import {
  Category,
  Chapter,
  ContentBlock,
  LearningCourse,
  ReadingProgress,
  RouteState,
} from '../types/learning';
import { getAdjacentChapters } from '../utils/catalog';
import { CourseCover } from './CourseCover';
import { InteractiveQuiz } from './InteractiveQuiz';

interface ContentPageProps {
  categories: Category[];
  course: LearningCourse;
  chapter: Chapter;
  progress: ReadingProgress;
  onMarkComplete: (courseId: string, chapterId: string) => void;
  onNavigate: (route: RouteState) => void;
}

const FONT_SIZES = [
  { label: 'Kecil', className: 'text-[15px]' },
  { label: 'Normal', className: 'text-[17px]' },
  { label: 'Besar', className: 'text-[19px]' },
];

function renderBlock(block: ContentBlock, index: number, isFirstParagraph: boolean) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p
          key={index}
          className={`leading-[1.82] text-[var(--text-prose)] ${
            isFirstParagraph ? 'reading-dropcap' : ''
          }`}
        >
          {block.text}
        </p>
      );
    case 'heading':
      return (
        <h2
          key={index}
          className="font-display pt-5 text-2xl leading-snug font-medium text-[var(--text-ink)]"
        >
          {block.text}
        </h2>
      );
    case 'list':
      return block.ordered ? (
        <ol
          key={index}
          className="list-decimal space-y-2.5 pl-6 leading-[1.75] text-[var(--text-prose)]"
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {item}
            </li>
          ))}
        </ol>
      ) : (
        <ul
          key={index}
          className="list-disc space-y-2.5 pl-6 leading-[1.75] text-[var(--text-prose)] marker:text-[var(--accent-text)]"
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {item}
            </li>
          ))}
        </ul>
      );
    case 'callout':
      return (
        <aside
          key={index}
          className="rounded-xl border border-[var(--border-callout)] bg-[var(--bg-callout)] px-4 py-4 sm:px-6 sm:py-5"
        >
          <p className="text-sm font-semibold text-[var(--accent-text)]">{block.title}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--text-prose)]">
            {block.text}
          </p>
        </aside>
      );
    case 'example':
      return (
        <div
          key={index}
          className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-4 sm:px-6 sm:py-5"
        >
          <p className="text-xs font-semibold text-[var(--text-muted)]">{block.label}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-ink)]">
            {block.text}
          </p>
        </div>
      );
    case 'quote':
      return (
        <blockquote
          key={index}
          className="my-4 border-y border-[var(--border-line)] py-7 text-center"
        >
          <p className="font-display mx-auto max-w-xl text-xl leading-relaxed italic text-[var(--text-ink)] sm:text-2xl">
            “{block.text}”
          </p>
          {block.author && (
            <footer className="mt-3 text-xs text-[var(--text-muted)]">
              — {block.author}
            </footer>
          )}
        </blockquote>
      );
    case 'code':
      return (
        <figure
          key={index}
          className="overflow-hidden rounded-xl border border-[var(--border-line)] bg-[var(--bg-code)]"
        >
          {block.caption && (
            <figcaption className="border-b border-[var(--border-line)] bg-[var(--bg-muted)] px-4 py-2 text-xs text-[var(--text-secondary)]">
              {block.caption}
            </figcaption>
          )}
          <pre className="font-mono overflow-x-auto p-4 text-[13px] leading-relaxed text-[var(--text-ink)]">
            <code>{block.code}</code>
          </pre>
        </figure>
      );
    default:
      return null;
  }
}

export function ContentPage({
  categories,
  course,
  chapter,
  progress,
  onMarkComplete,
  onNavigate,
}: ContentPageProps) {
  const [fontSizeIndex, setFontSizeIndex] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  const category = categories.find((c) => c.id === course.categoryId) ?? {
    id: course.categoryId,
    name: 'Umum',
    shortName: 'Umum',
    description: '',
    coverImage: '',
    plateTone: 'var(--plate-tech)',
  };
  const completedIds = progress.completedChapterIds[course.id] ?? [];
  const isCurrentDone = completedIds.includes(chapter.id);
  const { prev, next, currentIndex } = getAdjacentChapters(
    course.chapters,
    chapter.id,
  );
  const allCompleted = course.chapters.every((c) => completedIds.includes(c.id));

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollPercent(100);
        return;
      }
      setScrollPercent(
        Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)),
      );
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [chapter.id]);

  const handleSelectChapter = (chapterId: string) => {
    setDrawerOpen(false);
    onNavigate({ page: 'baca', courseId: course.id, chapterId });
  };

  const handleNextOrFinish = () => {
    onMarkComplete(course.id, chapter.id);
    if (next) {
      onNavigate({ page: 'baca', courseId: course.id, chapterId: next.id });
    }
  };

  let firstParagraphSeen = false;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[var(--bg-canvas)]">
      {/* Reading Sub-toolbar */}
      <div className="sticky top-16 z-30 border-b border-[var(--border-line)] bg-[var(--bg-header)] backdrop-blur-sm">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'detail', courseId: course.id })}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Kembali ke Detail</span>
              <span className="sm:hidden">Detail</span>
            </button>
            <span className="hidden h-4 w-px bg-[var(--border-line)] md:inline-block" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'katalog', category: course.categoryId })
              }
              className="hidden min-h-[40px] shrink-0 items-center whitespace-nowrap py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-text)] md:inline-flex"
            >
              Kembali ke Katalog
            </button>
          </div>

          <p className="tabular-nums truncate text-xs text-[var(--text-muted)] sm:text-sm">
            Bab {currentIndex + 1} dari {course.chapters.length}
          </p>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              className="flex items-center overflow-hidden rounded-md border border-[var(--border-line)] bg-[var(--bg-surface)]"
              role="group"
              aria-label="Ukuran teks bacaan"
            >
              <button
                type="button"
                onClick={() => setFontSizeIndex((i) => Math.max(0, i - 1))}
                disabled={fontSizeIndex === 0}
                aria-label="Perkecil ukuran teks"
                className="inline-flex h-10 w-10 items-center justify-center text-xs font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-40"
              >
                A−
              </button>
              <span className="h-5 w-px bg-[var(--border-line)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() =>
                  setFontSizeIndex((i) => Math.min(FONT_SIZES.length - 1, i + 1))
                }
                disabled={fontSizeIndex === FONT_SIZES.length - 1}
                aria-label="Perbesar ukuran teks"
                className="inline-flex h-10 w-10 items-center justify-center text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-40"
              >
                A+
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka daftar isi bab"
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)] sm:px-3 lg:hidden"
            >
              <List className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Daftar Isi</span>
            </button>
          </div>
        </div>

        {/* Hairline Scroll Progress */}
        <div className="h-0.5 w-full bg-[var(--border-line)]">
          <div
            className="h-full origin-left bg-[var(--accent)] transition-transform duration-150"
            style={{ transform: `scaleX(${scrollPercent / 100})` }}
          />
        </div>
      </div>

      {/* Main Reader Grid */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-10 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-14">
        {/* Desktop Chapter Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-36">
            <p className="text-xs font-medium text-[var(--text-muted)]">{category.shortName}</p>
            <h2 className="font-display mt-1 text-lg leading-snug font-medium text-[var(--text-ink)]">
              {course.title}
            </h2>
            <nav aria-label="Daftar isi bab" className="mt-6">
              <ul className="space-y-1 border-t border-[var(--border-line)] pt-4">
                {course.chapters.map((item) => {
                  const isActive = item.id === chapter.id;
                  const isDone = completedIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectChapter(item.id)}
                        className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                          isActive
                            ? 'bg-[var(--bg-active)] font-medium text-[var(--accent-text)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
                        }`}
                      >
                        <span className="tabular-nums mt-0.5 shrink-0 text-xs opacity-75">
                          {String(item.order).padStart(2, '0')}
                        </span>
                        <span className="flex-1 leading-snug">{item.title}</span>
                        {isDone && (
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]"
                            aria-label="Sudah dibaca"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <p className="tabular-nums mt-5 border-t border-[var(--border-line)] pt-4 text-xs text-[var(--text-muted)]">
              {completedIds.length} dari {course.chapters.length} bab ditandai selesai
            </p>
          </div>
        </aside>

        {/* Reading Article */}
        <article className="mx-auto w-full min-w-0 max-w-[68ch] lg:col-span-8 lg:col-start-5 lg:mx-0">
          <header className="border-b border-[var(--border-line)] pb-8">
            <p className="tabular-nums text-xs font-medium text-[var(--text-muted)]">
              Bab {chapter.order} dari {course.chapters.length}
              <span className="mx-2" aria-hidden="true">·</span>
              {chapter.durationMinutes} menit baca
              {isCurrentDone && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="text-[var(--accent-text)]">Sudah dibaca</span>
                </>
              )}
            </p>
            <h1 className="font-display mt-3 text-3xl leading-[1.18] font-medium tracking-tight text-[var(--text-ink)] sm:text-4xl">
              {chapter.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {chapter.summary}
            </p>
          </header>

          {chapter.order === 1 && (
            <figure className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
              <CourseCover course={course} aspectClass="aspect-[16/9]" />
              <figcaption className="border-t border-[var(--border-line)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
                Ilustrasi 1 — {course.title} ({category.name})
              </figcaption>
            </figure>
          )}

          <div
            data-testid="reading-prose"
            className={`mt-8 space-y-6 ${FONT_SIZES[fontSizeIndex].className}`}
          >
            {chapter.blocks.map((block, index) => {
              const isFirstP = block.type === 'paragraph' && !firstParagraphSeen;
              if (isFirstP) firstParagraphSeen = true;
              return renderBlock(block, index, isFirstP);
            })}
          </div>

          {allCompleted && !next && (
            <div className="mt-10 rounded-xl border border-[var(--border-callout)] bg-[var(--bg-active)] p-6">
              <h2 className="font-display text-xl font-medium text-[var(--accent-text)]">
                Seluruh bab telah selesai dibaca
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-prose)]">
                Terima kasih telah menyelesaikan materi {course.title}. Anda
                dapat kembali ke halaman detail atau menjelajahi topik menarik
                lainnya di katalog LearnSpace.
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate({ page: 'katalog', category: 'semua' })
                }
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 py-2 text-sm font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
              >
                Jelajahi materi lain
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Interactive Quiz Section */}
          <InteractiveQuiz
            key={`${course.id}-${chapter.id}`}
            materialId={course.id}
            onNavigate={onNavigate}
          />

          {/* Bottom Chapter Controls */}
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[var(--border-line)] pt-8 sm:flex-row sm:items-center sm:gap-4">
            {prev ? (
              <button
                type="button"
                onClick={() => handleSelectChapter(prev.id)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Bab Sebelumnya
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onNavigate({ page: 'detail', courseId: course.id })
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Detail
              </button>
            )}

            <button
              type="button"
              onClick={handleNextOrFinish}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              {next ? (
                <>
                  Tandai Selesai & Lanjut
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  {isCurrentDone ? 'Materi Selesai Dibaca' : 'Tandai Selesai'}
                </>
              )}
            </button>
          </div>
        </article>
      </div>

      {/* Mobile Table of Contents Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Daftar isi bab"
        >
          <div
            className="fixed inset-0 bg-[#111827]/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[var(--bg-canvas)] p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
              <h2 className="font-display text-lg font-medium text-[var(--text-ink)]">
                Daftar Isi
              </h2>
              <button
                type="button"
                aria-label="Tutup daftar isi"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {course.chapters.map((item) => {
                const isActive = item.id === chapter.id;
                const isDone = completedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectChapter(item.id)}
                      className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-lg px-3 py-3 text-left text-sm ${
                        isActive
                          ? 'bg-[var(--bg-active)] font-medium text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <span className="tabular-nums mt-0.5 text-xs">
                        {String(item.order).padStart(2, '0')}
                      </span>
                      <span className="flex-1">{item.title}</span>
                      {isDone && (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
