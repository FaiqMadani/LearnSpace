import { CATEGORIES } from '../data/categories';
import { Category, RouteState } from '../types/learning';

interface FooterProps {
  categories?: Category[];
  onNavigate: (route: RouteState) => void;
}

export function Footer({ categories = CATEGORIES, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border-line)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'beranda' })}
              className="font-display inline-flex min-h-[40px] items-center text-xl font-semibold text-[var(--text-ink)] hover:text-[var(--accent-text)]"
            >
              LearnSpace
            </button>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Portal pembelajaran interaktif untuk siswa, mahasiswa, dan
              masyarakat umum. Materi disusun ringkas, terstruktur, dan mudah
              diakses kapan saja.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--text-ink)]">Kategori</h2>
            <ul className="mt-2 space-y-0.5 text-sm text-[var(--text-secondary)]">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'katalog', category: category.id })
                    }
                    className="inline-flex min-h-[38px] items-center py-1 text-left transition-colors hover:text-[var(--accent-text)]"
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-[var(--text-ink)]">Navigasi</h2>
            <ul className="mt-2 space-y-0.5 text-sm text-[var(--text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'beranda' })}
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-[var(--accent-text)]"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'katalog', category: 'semua' })}
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-[var(--accent-text)]"
                >
                  Katalog Materi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'beranda', scrollTo: 'tentang' })
                  }
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-[var(--accent-text)]"
                >
                  Tentang LearnSpace
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-[var(--border-line)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© 2026 LearnSpace. Hak cipta dilindungi.</p>
          <p>Prototipe platform pembelajaran terbuka.</p>
        </div>
      </div>
    </footer>
  );
}
