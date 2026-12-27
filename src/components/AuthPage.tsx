import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { RouteState } from '../types/learning';
import {
  getPostLoginPage,
  mapFirebaseAuthError,
  validateLoginInput,
  validateRegisterInput,
} from '../utils/authValidation';

interface AuthPageProps {
  mode: 'login' | 'register';
  onNavigate: (route: RouteState) => void;
}

export function AuthPage({ mode, onNavigate }: AuthPageProps) {
  const { loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = isRegister
      ? validateRegisterInput(name, email, password, confirmPassword)
      : validateLoginInput(email, password);

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const assignedRole = isRegister
        ? await registerWithEmail(name, email, password)
        : await loginWithEmail(email, password);
      onNavigate({ page: getPostLoginPage(assignedRole) });
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    setGoogleBusy(true);
    try {
      const assignedRole = await loginWithGoogle();
      onNavigate({ page: getPostLoginPage(assignedRole) });
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-5xl items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between border-b border-[var(--border-line)] bg-[var(--bg-muted)] p-7 md:col-span-5 md:border-b-0 md:border-r md:p-9">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'beranda' })}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </button>

            <h1 className="font-display mt-6 text-2xl leading-snug font-medium text-[var(--text-ink)] sm:text-3xl">
              {isRegister ? 'Mulai perjalanan belajar Anda.' : 'Selamat datang kembali di LearnSpace.'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {isRegister
                ? 'Buat akun untuk mengakses seluruh materi terpublikasi, mengerjakan kuis interaktif, dan menyimpan riwayat skor belajar Anda.'
                : 'Masuk ke akun Anda untuk melanjutkan materi, melihat riwayat kuis, atau mengelola konten jika Anda seorang Administrator.'}
            </p>
          </div>

          <div className="mt-8 border-t border-[var(--border-line)] pt-5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <p className="flex items-center gap-2 font-medium text-[var(--text-ink)]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
              Akses berbasis peran (RBAC)
            </p>
            <p className="mt-1.5">
              Setiap pendaftaran baru otomatis mendapatkan peran <strong>USER</strong>.
              Hak akses <strong>ADMIN</strong> hanya dapat diberikan melalui
              konfigurasi administrator tepercaya.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-9 md:col-span-7">
          <div className="flex items-center gap-2 border-b border-[var(--border-line)] pb-4">
            <button
              type="button"
              onClick={() => {
                setFieldErrors({});
                setFormError(null);
                onNavigate({ page: 'login' });
              }}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                !isRegister
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setFieldErrors({});
                setFormError(null);
                onNavigate({ page: 'register' });
              }}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isRegister
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[var(--text-ink)]"
                >
                  Nama Lengkap
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Siti Rahmawati"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {fieldErrors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[var(--text-ink)]"
              >
                Alamat Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[var(--text-ink)]"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] py-2 pl-3.5 pr-11 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-[var(--text-ink)]"
                >
                  Konfirmasi Kata Sandi
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-900 dark:bg-rose-950/35 dark:text-rose-200"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleBusy}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isRegister ? (
                <UserPlus className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {isRegister ? 'Daftar sebagai USER' : 'Masuk dengan Email'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-line)]" />
            <span>atau</span>
            <span className="h-px flex-1 bg-[var(--border-line)]" />
          </div>

          <button
            type="button"
            disabled={submitting || googleBusy}
            onClick={() => void handleGoogle()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-60"
          >
            {googleBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Lanjutkan dengan Google
          </button>

          <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
            {isRegister ? 'Sudah memiliki akun?' : 'Belum memiliki akun?'}{' '}
            <button
              type="button"
              onClick={() => {
                setFieldErrors({});
                setFormError(null);
                onNavigate({ page: isRegister ? 'login' : 'register' });
              }}
              className="font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
            >
              {isRegister ? 'Masuk di sini' : 'Daftar sekarang'}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
