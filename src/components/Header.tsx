import { useEffect, useState } from 'react';
import {
  History,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PageView, RouteState } from '../types/learning';

interface HeaderProps {
  currentPage: PageView;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (route: RouteState) => void;
}

export function Header({
  currentPage,
  theme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const { user, profile, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPage]);

  useEffect(() => {
    const closeMenu = () => setMobileMenuOpen(false);
    window.addEventListener('hashchange', closeMenu);
    return () => window.removeEventListener('hashchange', closeMenu);
  }, []);

  const navigate = (route: RouteState) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    onNavigate({ page: 'beranda' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-line)] bg-[var(--bg-header)] backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8 md:gap-5 lg:gap-7">
        <button
          type="button"
          onClick={() => navigate({ page: 'beranda' })}
          className="font-display inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xl font-semibold tracking-tight text-[var(--text-ink)] transition-colors hover:text-[var(--accent-text)]"
        >
          LearnSpace
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-5 text-sm font-medium text-[var(--text-secondary)] md:flex lg:gap-6"
        >
          <button
            type="button"
            onClick={() => navigate({ page: 'beranda' })}
            className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap py-2 transition-colors hover:text-[var(--text-ink)] ${
              currentPage === 'beranda'
                ? 'border-b border-[var(--accent-text)] text-[var(--text-ink)]'
                : 'border-b border-transparent'
            }`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'katalog', category: 'semua' })}
            className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap py-2 transition-colors hover:text-[var(--text-ink)] ${
              currentPage === 'katalog' || currentPage === 'detail' || currentPage === 'baca'
                ? 'border-b border-[var(--accent-text)] text-[var(--text-ink)]'
                : 'border-b border-transparent'
            }`}
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'beranda', scrollTo: 'kategori' })}
            className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap border-b border-transparent py-2 transition-colors hover:text-[var(--text-ink)]"
          >
            Kategori
          </button>
          {user && !isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ page: 'riwayat' })}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap py-2 transition-colors hover:text-[var(--text-ink)] ${
                currentPage === 'riwayat'
                  ? 'border-b border-[var(--accent-text)] text-[var(--text-ink)]'
                  : 'border-b border-transparent'
              }`}
            >
              Riwayat
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap py-2 transition-colors hover:text-[var(--text-ink)] ${
                currentPage === 'admin'
                  ? 'border-b border-[var(--accent-text)] text-[var(--text-ink)]'
                  : 'border-b border-transparent'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin
            </button>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {!user ? (
            <button
              type="button"
              onClick={() => navigate({ page: 'login' })}
              className="hidden min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] md:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Masuk
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleLogout()}
              title={`Keluar (${profile?.name ?? user.email})`}
              aria-label="Keluar dari akun"
              className="hidden min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-ink)] md:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Keluar
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            aria-pressed={isDark}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] md:h-10 md:w-10"
          >
            {isDark ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'katalog', category: 'semua' })}
            className="hidden min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] md:inline-flex"
          >
            Mulai Belajar
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => navigate({ page: 'beranda' })}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'katalog', category: 'semua' })}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
            >
              Katalog Materi
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'beranda', scrollTo: 'kategori' })}
              className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
            >
              Kategori
            </button>
            {user && (
              <button
                type="button"
                onClick={() => navigate({ page: 'riwayat' })}
                className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
              >
                <History className="h-4 w-4 text-[var(--accent-text)]" />
                Riwayat Kuis
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--accent-text)] hover:bg-[var(--bg-muted)]"
              >
                <Shield className="h-4 w-4" />
                Admin Dashboard
              </button>
            )}

            <div className="my-1.5 border-t border-[var(--border-line)]" />

            {!user ? (
              <button
                type="button"
                onClick={() => navigate({ page: 'login' })}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
              >
                <LogIn className="h-4 w-4" />
                Masuk / Daftar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              >
                <LogOut className="h-4 w-4" />
                Keluar ({profile?.name ?? user.email})
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate({ page: 'katalog', category: 'semua' })}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Mulai Belajar
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
