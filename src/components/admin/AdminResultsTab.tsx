import { useState } from 'react';
import { Loader2, Shield, User as UserIcon } from 'lucide-react';
import { ADMIN_EMAIL } from '../../firebase';
import { ManagedQuiz, UserProfile } from '../../types/learning';
import { updateUserRoleAdmin } from '../../utils/contentRepository';
import { QuizAttemptRecord } from '../../utils/quizRepository';

interface AdminResultsTabProps {
  mode: 'results' | 'users';
  attempts: QuizAttemptRecord[];
  quizzes: ManagedQuiz[];
  users: UserProfile[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

export function AdminResultsTab({
  mode,
  attempts,
  quizzes,
  users,
  onRefresh,
  onNotify,
}: AdminResultsTabProps) {
  const [quizFilter, setQuizFilter] = useState('semua');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const quizMap = new Map(quizzes.map((q) => [q.quizId, q.title]));
  const userMap = new Map(users.map((u) => [u.uid, u]));

  const filteredAttempts =
    quizFilter === 'semua'
      ? attempts
      : attempts.filter((a) => a.quizId === quizFilter);

  const handleToggleRole = async (target: UserProfile) => {
    if (target.email === ADMIN_EMAIL) {
      onNotify('Administrator utama tidak dapat diturunkan perannya.', 'err');
      return;
    }
    const nextRole = target.role === 'ADMIN' ? 'USER' : 'ADMIN';
    setUpdatingUid(target.uid);
    try {
      await updateUserRoleAdmin(target.uid, nextRole);
      await onRefresh();
      onNotify(`Peran ${target.name} diubah menjadi ${nextRole}.`);
    } catch {
      onNotify('Gagal memperbarui peran pengguna.', 'err');
    } finally {
      setUpdatingUid(null);
    }
  };

  if (mode === 'users') {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
            Pengguna Terdaftar
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Kelola hak akses RBAC pengguna. Hanya ADMIN terverifikasi yang dapat
            memberikan atau mencabut peran ADMIN.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
          {users.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-[var(--text-muted)]">
              Belum ada data pengguna terdaftar.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[var(--border-line)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3.5">Pengguna</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Peran</th>
                    <th className="px-5 py-3.5 text-right">Aksi Peran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-line)]">
                  {users.map((u) => {
                    const isPrimary = u.email === ADMIN_EMAIL;
                    return (
                      <tr key={u.uid} className="hover:bg-[var(--bg-canvas)]/60">
                        <td className="px-5 py-4 font-medium text-[var(--text-ink)]">
                          {u.name}
                        </td>
                        <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                          {u.email}
                        </td>
                        <td className="px-5 py-4 text-xs font-medium">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              u.role === 'ADMIN'
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {u.role === 'ADMIN' ? (
                              <Shield className="h-3.5 w-3.5" />
                            ) : (
                              <UserIcon className="h-3.5 w-3.5" />
                            )}
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {isPrimary ? (
                            <span className="text-xs text-[var(--text-muted)]">
                              Admin Utama
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={updatingUid === u.uid}
                              onClick={() => void handleToggleRole(u)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-line)] px-3 py-1 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)] disabled:opacity-50"
                            >
                              {updatingUid === u.uid && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              {u.role === 'ADMIN'
                                ? 'Ubah ke USER'
                                : 'Jadikan ADMIN'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
            Hasil Pengerjaan Kuis
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Pantau skor, jumlah benar/salah, dan waktu pengerjaan seluruh peserta.
          </p>
        </div>
        <select
          value={quizFilter}
          onChange={(e) => setQuizFilter(e.target.value)}
          aria-label="Filter berdasarkan kuis"
          className="min-h-[40px] rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-ink)]"
        >
          <option value="semua">Semua Kuis ({attempts.length})</option>
          {quizzes.map((q) => (
            <option key={q.quizId} value={q.quizId}>
              {q.title}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
        {filteredAttempts.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-[var(--text-muted)]">
            Belum ada hasil pengerjaan kuis yang tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[var(--border-line)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Peserta</th>
                  <th className="px-5 py-3.5">Kuis</th>
                  <th className="px-5 py-3.5">Benar / Salah</th>
                  <th className="px-5 py-3.5">Durasi</th>
                  <th className="px-5 py-3.5">Selesai</th>
                  <th className="px-5 py-3.5 text-right">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)]">
                {filteredAttempts.map((a) => {
                  const u = a.userId ? userMap.get(a.userId) : undefined;
                  return (
                    <tr key={a.attemptId} className="hover:bg-[var(--bg-canvas)]/60">
                      <td className="px-5 py-4">
                        <p className="font-medium text-[var(--text-ink)]">
                          {a.participantName ?? u?.name ?? 'Peserta'}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {u?.email ?? a.userId}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                        {quizMap.get(a.quizId) ?? a.quizId}
                      </td>
                      <td className="tabular-nums px-5 py-4 text-xs">
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          {a.correctAnswers} benar
                        </span>
                        {' · '}
                        <span className="font-medium text-rose-700 dark:text-rose-400">
                          {a.incorrectAnswers} salah
                        </span>
                      </td>
                      <td className="tabular-nums px-5 py-4 text-xs text-[var(--text-secondary)]">
                        {typeof a.durationSeconds === 'number'
                          ? `${Math.floor(a.durationSeconds / 60)}m ${a.durationSeconds % 60}d`
                          : '—'}
                      </td>
                      <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                        {formatDate(a.completedAt)}
                      </td>
                      <td className="tabular-nums px-5 py-4 text-right font-display text-lg font-medium text-[var(--text-ink)]">
                        {a.totalScore}
                        {a.maxScore ? (
                          <span className="font-sans text-xs font-normal text-[var(--text-muted)]">
                            {' '}
                            / {a.maxScore}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
