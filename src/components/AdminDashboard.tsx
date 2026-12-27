import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardList,
  Database,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  ManagedCategory,
  ManagedMaterial,
  ManagedQuiz,
  RouteState,
  UserProfile,
} from '../types/learning';
import {
  fetchAllMaterialsAdmin,
  fetchAllQuizzesAdmin,
  fetchAllUsersAdmin,
  fetchCategories,
  seedInitialPortalDataToFirestore,
} from '../utils/contentRepository';
import {
  QuizAttemptRecord,
  fetchAllQuizAttemptsAdmin,
  seedDefaultQuizToFirestore,
} from '../utils/quizRepository';
import { AdminCategoriesTab } from './admin/AdminCategoriesTab';
import { AdminMaterialsTab } from './admin/AdminMaterialsTab';
import { AdminQuizzesTab } from './admin/AdminQuizzesTab';
import { AdminResultsTab } from './admin/AdminResultsTab';

type AdminTab = 'overview' | 'materials' | 'categories' | 'quizzes' | 'results' | 'users';

interface AdminDashboardProps {
  onNavigate: (route: RouteState) => void;
  onPortalDataChanged: () => Promise<void>;
}

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'materials', label: 'Materi', icon: BookOpen },
  { id: 'categories', label: 'Kategori', icon: FolderKanban },
  { id: 'quizzes', label: 'Kuis & Soal', icon: ClipboardList },
  { id: 'results', label: 'Hasil Kuis', icon: Award },
  { id: 'users', label: 'Pengguna', icon: Users },
];

export function AdminDashboard({
  onNavigate,
  onPortalDataChanged,
}: AdminDashboardProps) {
  const { user, isAdmin, authReady } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [categories, setCategories] = useState<ManagedCategory[]>([]);
  const [materials, setMaterials] = useState<ManagedMaterial[]>([]);
  const [quizzes, setQuizzes] = useState<ManagedQuiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(null);

  const notify = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    setNotice({ msg, tone });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.msg === msg ? null : prev));
    }, 5000);
  }, []);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [uList, cList, mList, qList, aList] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchCategories(),
        fetchAllMaterialsAdmin(),
        fetchAllQuizzesAdmin(),
        fetchAllQuizAttemptsAdmin(),
      ]);
      setUsers(uList);
      setCategories(cList);
      setMaterials(mList);
      setQuizzes(qList);
      setAttempts(aList);
      await onPortalDataChanged();
    } catch {
      notify('Gagal memuat sebagian data dari Cloud Firestore.', 'err');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, notify, onPortalDataChanged]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  const handleSeedStarter = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      const portalRes = await seedInitialPortalDataToFirestore(user.uid);
      const quizRes = await seedDefaultQuizToFirestore();
      await loadAll();
      notify(
        `Impor selesai: ${portalRes.categoriesSeeded} kategori, ${portalRes.materialsSeeded} materi${quizRes.seeded ? ', dan 1 kuis umum' : ''} ditambahkan.`,
      );
    } catch {
      notify('Gagal mengimpor data awal. Periksa aturan keamanan Firestore.', 'err');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-5 py-16">
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memverifikasi hak akses...
        </div>
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-medium text-[var(--text-ink)] sm:text-3xl">
            Akses Ditolak
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Halaman Admin Dashboard hanya dapat diakses oleh akun dengan peran{' '}
            <strong>ADMIN</strong> yang telah terverifikasi.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'beranda' })}
              className="min-h-[42px] rounded-lg border border-[var(--border-line)] px-5 py-2 text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
            >
              Kembali ke Beranda
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'login' })}
                className="min-h-[42px] rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Masuk sebagai Admin
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  // Overview stats & bar distribution
  const maxCatCount = Math.max(
    1,
    ...categories.map((c) => materials.filter((m) => m.categoryId === c.categoryId).length),
  );
  const publishedMaterials = materials.filter((m) => m.status === 'published').length;
  const averageScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.totalScore, 0) / attempts.length)
      : 0;

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[var(--accent-soft-blue)]">
            Panel Administrator · RBAC
          </p>
          <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-[var(--text-ink)]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Kelola kategori, materi pembelajaran, kuis interaktif, pertanyaan, dan
            hasil peserta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedStarter()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)] disabled:opacity-50"
          >
            {seeding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            Impor Data Awal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAll()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            Segarkan
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Navigasi panel admin"
        className="-mx-5 mt-5 flex snap-x scroll-px-5 items-center gap-1.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[42px] shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <p
          role="status"
          className={`mt-5 rounded-xl border px-4 py-3 text-xs font-medium ${
            notice.tone === 'err'
              ? 'border-rose-500/40 bg-rose-50 text-rose-900 dark:bg-rose-950/35 dark:text-rose-200'
              : 'border-emerald-500/40 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-100'
          }`}
        >
          {notice.msg}
        </p>
      )}

      {/* Tab Content */}
      <div className="mt-7">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                <p className="text-xs text-[var(--text-muted)]">Pengguna Terdaftar</p>
                <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
                  {users.length}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                <p className="text-xs text-[var(--text-muted)]">Total Materi</p>
                <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
                  {materials.length}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {publishedMaterials} dipublikasikan
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                <p className="text-xs text-[var(--text-muted)]">Total Kategori</p>
                <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
                  {categories.length}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
                <p className="text-xs text-[var(--text-muted)]">Total Kuis</p>
                <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
                  {quizzes.length}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 lg:col-span-1">
                <p className="text-xs text-[var(--text-muted)]">Pengerjaan Kuis</p>
                <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
                  {attempts.length}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Rata-rata skor {averageScore}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
                <h2 className="font-display text-lg font-medium text-[var(--text-ink)]">
                  Distribusi Materi per Kategori
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Jumlah materi tersimpan pada setiap kategori Cloud Firestore.
                </p>
                <div className="mt-5 space-y-4">
                  {categories.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      Belum ada kategori. Klik <strong>Impor Data Awal</strong> untuk memulai.
                    </p>
                  ) : (
                    categories.map((cat) => {
                      const count = materials.filter(
                        (m) => m.categoryId === cat.categoryId,
                      ).length;
                      const pct = Math.round((count / maxCatCount) * 100);
                      return (
                        <div key={cat.categoryId}>
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[var(--text-ink)]">
                              {cat.name}
                            </span>
                            <span className="tabular-nums text-[var(--text-muted)]">
                              {count} materi
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6">
                <h2 className="font-display text-lg font-medium text-[var(--text-ink)]">
                  Aktivitas Kuis Terbaru
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Lima pengerjaan kuis terakhir oleh peserta.
                </p>
                {attempts.length === 0 ? (
                  <p className="mt-5 text-xs text-[var(--text-muted)]">
                    Belum ada pengerjaan kuis yang tercatat.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[var(--border-line)]">
                    {attempts.slice(0, 5).map((a) => (
                      <li
                        key={a.attemptId}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--text-ink)]">
                            {a.participantName ?? 'Peserta'}
                          </p>
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {a.quizId} · {a.correctAnswers} benar, {a.incorrectAnswers} salah
                          </p>
                        </div>
                        <span className="font-display tabular-nums text-lg font-medium text-[var(--text-ink)]">
                          {a.totalScore}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'materials' && (
          <AdminMaterialsTab
            adminUid={user.uid}
            materials={materials}
            categories={categories}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {tab === 'categories' && (
          <AdminCategoriesTab
            categories={categories}
            materials={materials}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {tab === 'quizzes' && (
          <AdminQuizzesTab
            quizzes={quizzes}
            materials={materials}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {tab === 'results' && (
          <AdminResultsTab
            mode="results"
            attempts={attempts}
            quizzes={quizzes}
            users={users}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {tab === 'users' && (
          <AdminResultsTab
            mode="users"
            attempts={attempts}
            quizzes={quizzes}
            users={users}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}
      </div>
    </main>
  );
}
