import { FormEvent, useState } from 'react';
import {
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ManagedCategory,
  ManagedMaterial,
  PublishStatus,
} from '../../types/learning';
import { parseMarkdownToBlocks } from '../../utils/contentParser';
import { deleteMaterial, saveMaterial } from '../../utils/contentRepository';

interface AdminMaterialsTabProps {
  adminUid: string;
  materials: ManagedMaterial[];
  categories: ManagedCategory[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function AdminMaterialsTab({
  adminUid,
  materials,
  categories,
  onRefresh,
  onNotify,
}: AdminMaterialsTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [content, setContent] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState(15);
  const [status, setStatus] = useState<PublishStatus>('draft');
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategoryId(categories[0]?.categoryId ?? '');
    setThumbnail('');
    setContent('## Pengantar\n\nTuliskan penjelasan materi pembelajaran di sini secara terstruktur.\n\n- Poin penting pertama\n- Poin penting kedua');
    setEstimatedDuration(15);
    setStatus('draft');
    setEditorMode('write');
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (mat: ManagedMaterial) => {
    setEditingId(mat.materialId);
    setTitle(mat.title);
    setDescription(mat.description);
    setCategoryId(mat.categoryId);
    setThumbnail(mat.thumbnail);
    setContent(mat.content);
    setEstimatedDuration(mat.estimatedDuration);
    setStatus(mat.status);
    setEditorMode('write');
    setFormError(null);
    setFormOpen(true);
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : '\n\n'}${snippet}`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!categoryId) {
      setFormError('Tambahkan minimal satu kategori sebelum menyimpan materi.');
      return;
    }
    setSaving(true);
    try {
      await saveMaterial({
        materialId: editingId ?? undefined,
        title,
        description,
        categoryId,
        thumbnail,
        content,
        estimatedDuration,
        status,
        createdBy: adminUid,
      });
      await onRefresh();
      setFormOpen(false);
      onNotify(
        editingId
          ? 'Materi pembelajaran berhasil diperbarui.'
          : 'Materi pembelajaran baru berhasil ditambahkan.',
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan materi.';
      setFormError(msg.startsWith('{') ? 'Gagal menyimpan materi. Periksa isian dan izin admin.' : msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mat: ManagedMaterial) => {
    setDeletingId(mat.materialId);
    try {
      await deleteMaterial(mat.materialId);
      await onRefresh();
      onNotify(`Materi "${mat.title}" berhasil dihapus.`);
    } catch {
      onNotify('Gagal menghapus materi dari Cloud Firestore.', 'err');
    } finally {
      setDeletingId(null);
    }
  };

  const categoryNameMap = new Map(categories.map((c) => [c.categoryId, c.name]));
  const previewBlocks = editorMode === 'preview' ? parseMarkdownToBlocks(content) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
            Manajemen Materi
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Kelola materi Draft dan Published yang tampil kepada peserta.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={categories.length === 0}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Tambah Materi
        </button>
      </div>

      {categories.length === 0 && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          Belum ada kategori di Cloud Firestore. Tambahkan kategori di tab{' '}
          <strong>Kategori</strong> atau gunakan tombol <strong>Impor Data Awal</strong> di Ringkasan.
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              {editingId ? 'Edit Materi' : 'Tambah Materi Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Tutup form materi"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Judul Materi
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Dasar Keamanan Digital untuk Pelajar"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Deskripsi Singkat
              </label>
              <textarea
                required
                rows={2}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan apa yang akan dipelajari peserta."
                className="mt-1.5 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Kategori
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Estimasi Waktu Belajar (menit)
              </label>
              <input
                type="number"
                min={1}
                max={600}
                required
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(Number(e.target.value))}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                URL Thumbnail / Gambar (opsional)
              </label>
              <input
                type="text"
                maxLength={500}
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="https://... atau /assets/..."
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Status Publikasi
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
              >
                <option value="draft">Draft (Hanya Admin)</option>
                <option value="published">Published (Terbuka untuk USER)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Konten Materi
                </label>
                <div className="flex items-center gap-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                      editorMode === 'write'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Tulis
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                      editorMode === 'preview'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Pratinjau
                  </button>
                </div>
              </div>

              {editorMode === 'write' ? (
                <>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => insertSnippet('## Subjudul Baru')}
                      className="rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      + Judul
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('- Poin pertama\n- Poin kedua')}
                      className="rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      + Daftar
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('1. Langkah pertama\n2. Langkah kedua')}
                      className="rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      + Bernomor
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('> Catatan penting untuk dipahami.')}
                      className="rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      + Catatan
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('```\n<h1>Contoh Kode</h1>\n```')}
                      className="rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      + Kode
                    </button>
                  </div>
                  <textarea
                    required
                    rows={10}
                    maxLength={40000}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="font-mono mt-2 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-3 text-xs leading-relaxed text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
                  />
                </>
              ) : (
                <div className="mt-2 min-h-[220px] space-y-4 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] p-5 text-sm leading-relaxed text-[var(--text-prose)]">
                  {previewBlocks.length === 0 ? (
                    <p className="text-[var(--text-muted)]">Belum ada konten untuk dipratinjau.</p>
                  ) : (
                    previewBlocks.map((b, i) => {
                      if (b.type === 'heading') {
                        return (
                          <h4 key={i} className="font-display text-lg font-medium text-[var(--text-ink)]">
                            {b.text}
                          </h4>
                        );
                      }
                      if (b.type === 'list') {
                        return b.ordered ? (
                          <ol key={i} className="list-decimal space-y-1 pl-5">
                            {b.items.map((it, idx) => (
                              <li key={idx}>{it}</li>
                            ))}
                          </ol>
                        ) : (
                          <ul key={i} className="list-disc space-y-1 pl-5">
                            {b.items.map((it, idx) => (
                              <li key={idx}>{it}</li>
                            ))}
                          </ul>
                        );
                      }
                      if (b.type === 'callout') {
                        return (
                          <div
                            key={i}
                            className="rounded-lg border border-[var(--border-callout)] bg-[var(--bg-callout)] p-3"
                          >
                            <p className="font-medium text-[var(--accent-text)]">{b.title}</p>
                            <p className="mt-1">{b.text}</p>
                          </div>
                        );
                      }
                      if (b.type === 'code') {
                        return (
                          <pre
                            key={i}
                            className="font-mono overflow-x-auto rounded-lg border border-[var(--border-line)] bg-[var(--bg-code)] p-3 text-xs"
                          >
                            <code>{b.code}</code>
                          </pre>
                        );
                      }
                      if (b.type === 'paragraph') {
                        return <p key={i}>{b.text}</p>;
                      }
                      return null;
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {formError && (
            <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
              {formError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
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
              {editingId ? 'Simpan Perubahan' : 'Publikasikan / Simpan'}
            </button>
          </div>
        </form>
      )}

      {/* Materials Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
        {materials.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-[var(--text-muted)]">
            Belum ada materi di Cloud Firestore. Klik <strong>Tambah Materi</strong> untuk mulai mengisi.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border-line)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-3.5">Materi</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Durasi</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-line)]">
                {materials.map((mat) => (
                  <tr key={mat.materialId} className="hover:bg-[var(--bg-canvas)]/60">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[var(--text-ink)]">{mat.title}</p>
                      <p className="mt-0.5 line-clamp-1 max-w-sm text-xs text-[var(--text-muted)]">
                        {mat.description}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                      {categoryNameMap.get(mat.categoryId) ?? mat.categoryId}
                    </td>
                    <td className="tabular-nums px-5 py-4 text-xs text-[var(--text-secondary)]">
                      {mat.estimatedDuration} mnt
                    </td>
                    <td className="px-5 py-4 text-xs font-medium">
                      <span
                        className={
                          mat.status === 'published'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }
                      >
                        {mat.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(mat)}
                          aria-label={`Edit ${mat.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-line)] text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === mat.materialId}
                          onClick={() => void handleDelete(mat)}
                          aria-label={`Hapus ${mat.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/35 disabled:opacity-50"
                        >
                          {deletingId === mat.materialId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
