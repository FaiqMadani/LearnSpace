import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  History,
  Loader2,
  LogIn,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { RouteState } from '../types/learning';
import {
  QuizAttemptRecord,
  fetchAllUserQuizAttempts,
} from '../utils/quizRepository';

interface HistoryPageProps {
  onNavigate: (route: RouteState) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function HistoryPage({ onNavigate }: HistoryPageProps) {
  const { user, profile, authReady, resendVerificationEmail, refreshProfile } = useAuth();
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);

  const loadHistory = useCallback(async (uid: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllUserQuizAttempts(uid);
      setAttempts(data);
    } catch {
      setError('Gagal memuat riwayat pengerjaan kuis dari Cloud Firestore.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      void loadHistory(user.uid);
    }
  }, [authReady, user, loadHistory]);

  const averageScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, item) => sum + item.totalScore, 0) / attempts.length,
        )
      : 0;

  const bestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((item) => item.totalScore))
      : 0;

  if (!authReady) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-5 py-16">
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat sesi pengguna...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-text)]">
            <History className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-medium text-[var(--text-ink)] sm:text-3xl">
            Riwayat Kuis Saya
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Silakan masuk ke akun LearnSpace Anda untuk melihat seluruh riwayat
            pengerjaan kuis, skor, dan perkembangan belajar.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'login' })}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <LogIn className="h-4 w-4" />
            Masuk ke Akun
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--accent-soft-blue)]">
            Profil Pembelajaran · {profile?.role ?? 'USER'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-medium tracking-tight text-[var(--text-ink)]">
            Riwayat Kuis Saya
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Catatan hasil pengerjaan kuis tersimpan untuk{' '}
            <strong className="font-medium text-[var(--text-ink)]">
              {profile?.name ?? user.displayName ?? user.email}
            </strong>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadHistory(user.uid)}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Jelajahi Materi
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!user.emailVerified && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          <p>
            Email Anda belum diverifikasi. Periksa kotak masuk untuk tautan
            verifikasi agar seluruh keamanan akun aktif penuh.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await resendVerificationEmail();
                  setVerifyMessage('Email verifikasi berhasil dikirim ulang.');
                } catch {
                  setVerifyMessage('Tunggu sebentar sebelum mengirim ulang email.');
                }
              }}
              className="rounded-md border border-amber-600/40 px-3 py-1.5 font-medium hover:bg-amber-100 dark:hover:bg-amber-900/40"
            >
              Kirim Ulang
            </button>
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="rounded-md border border-amber-600/40 px-3 py-1.5 font-medium hover:bg-amber-100 dark:hover:bg-amber-900/40"
            >
              Cek Status
            </button>
          </div>
          {verifyMessage && <p className="w-full font-medium">{verifyMessage}</p>}
        </div>
      )}

      {/* Summary KPI Row */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Pengerjaan</p>
          <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
            {attempts.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Rata-rata Skor</p>
          <p className="font-display tabular-nums mt-2 text-3xl font-medium text-[var(--text-ink)]">
            {averageScore}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Skor Tertinggi</p>
          <p className="font-display tabular-nums mt-2 text-3xl font-medium text-emerald-700 dark:text-emerald-400">
            {bestScore}
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
          {error}
        </p>
      )}

      <div className="mt-8">
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] py-16 text-sm text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat riwayat pengerjaan...
          </div>
        ) : attempts.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-16 text-center">
            <ClipboardCheck className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
            <h2 className="font-display mt-4 text-xl font-medium text-[var(--text-ink)]">
              Belum ada riwayat kuis
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
              Buka salah satu materi pembelajaran dan selesaikan Interactive Quiz
              untuk mencatat skor pertama Anda.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Mulai Belajar & Kuis
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-[var(--border-line)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3.5">Kuis</th>
                    <th className="px-5 py-3.5">Tanggal Pengerjaan</th>
                    <th className="px-5 py-3.5">Benar / Salah</th>
                    <th className="px-5 py-3.5 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {attempts.map((item) => (
                    <tr key={item.attemptId} className="hover:bg-[var(--bg-canvas)]/60">
                      <td className="px-5 py-4">
                        <p className="font-medium text-[var(--text-ink)]">
                          {item.quizId}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          Tersimpan di Cloud Firestore
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                        {formatDate(item.completedAt)}
                      </td>
                      <td className="tabular-nums px-5 py-4 text-xs text-[var(--text-secondary)]">
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          {item.correctAnswers} benar
                        </span>
                        {' · '}
                        <span className="font-medium text-rose-700 dark:text-rose-400">
                          {item.incorrectAnswers} salah
                        </span>
                      </td>
                      <td className="tabular-nums px-5 py-4 text-right font-display text-lg font-medium text-[var(--text-ink)]">
                        {item.totalScore}
                        {item.maxScore ? (
                          <span className="text-xs font-sans font-normal text-[var(--text-muted)]">
                            {' '}
                            / {item.maxScore}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
