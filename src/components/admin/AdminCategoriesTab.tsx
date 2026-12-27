import { FormEvent, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ManagedCategory, ManagedMaterial } from '../../types/learning';
import { deleteCategorySafe, saveCategory } from '../../utils/contentRepository';

interface AdminCategoriesTabProps {
  categories: ManagedCategory[];
  materials: ManagedMaterial[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function AdminCategoriesTab({
  categories,
  materials,
  onRefresh,
  onNotify,
}: AdminCategoriesTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const countByCat = new Map<string, number>();
  materials.forEach((m) => {
    countByCat.set(m.categoryId, (countByCat.get(m.categoryId) ?? 0) + 1);
  });

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImage('');
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (cat: ManagedCategory) => {
    setEditingId(cat.categoryId);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await saveCategory({
        categoryId: editingId ?? undefined,
        name,
        description,
        image,
      });
      await onRefresh();
      setFormOpen(false);
      onNotify(
        editingId
          ? 'Kategori berhasil diperbarui.'
          : 'Kategori baru berhasil ditambahkan.',
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan kategori.';
      setFormError(msg.startsWith('{') ? 'Gagal menyimpan kategori. Periksa izin admin.' : msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: ManagedCategory) => {
    setDeletingId(cat.categoryId);
    try {
      await deleteCategorySafe(cat.categoryId);
      await onRefresh();
      onNotify(`Kategori "${cat.name}" berhasil dihapus.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menghapus kategori.';
      onNotify(msg.startsWith('{') ? 'Gagal menghapus kategori.' : msg, 'err');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
            Manajemen Kategori
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Kategori yang masih digunakan materi terlindungi dari penghapusan.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Kategori
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Tutup form kategori"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Nama Kategori
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Sains & Lingkungan"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                URL Gambar Kategori (opsional)
              </label>
              <input
                type="text"
                maxLength={500}
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://... atau /assets/..."
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Deskripsi Kategori
              </label>
              <textarea
                rows={2}
                required
                maxLength={400}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan topik pembelajaran yang masuk ke kategori ini."
                className="mt-1.5 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
              {formError}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[40px] rounded-lg border border-[var(--border-line)] px-4 py-2 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Kategori
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.length === 0 ? (
          <p className="col-span-full rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-12 text-center text-sm text-[var(--text-muted)]">
            Belum ada kategori di Cloud Firestore.
          </p>
        ) : (
          categories.map((cat) => {
            const usageCount = countByCat.get(cat.categoryId) ?? 0;
            return (
              <div
                key={cat.categoryId}
                className="flex flex-col rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display truncate text-lg font-medium text-[var(--text-ink)]">
                      {cat.name}
                    </h3>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">
                      {cat.categoryId}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 text-xs font-medium text-[var(--text-muted)]">
                    {usageCount} materi
                  </span>
                </div>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cat.description}
                </p>
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--border-line)] pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-line)] px-3 py-1 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === cat.categoryId}
                    onClick={() => void handleDelete(cat)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-rose-500/30 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/35 disabled:opacity-50"
                  >
                    {deletingId === cat.categoryId ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Hapus
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
