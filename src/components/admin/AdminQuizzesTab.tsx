import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ManagedMaterial,
  ManagedQuestion,
  ManagedQuiz,
  PublishStatus,
  QuizOptionKey,
} from '../../types/learning';
import {
  deleteQuestionWithAnswer,
  deleteQuizWithQuestions,
  fetchQuestionsWithAnswersAdmin,
  saveQuestionWithAnswer,
  saveQuiz,
} from '../../utils/contentRepository';

interface AdminQuizzesTabProps {
  quizzes: ManagedQuiz[];
  materials: ManagedMaterial[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function AdminQuizzesTab({
  quizzes,
  materials,
  onRefresh,
  onNotify,
}: AdminQuizzesTabProps) {
  const [selectedQuiz, setSelectedQuiz] = useState<ManagedQuiz | null>(null);
  const [quizFormOpen, setQuizFormOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [qTitle, setQTitle] = useState('');
  const [qDesc, setQDesc] = useState('');
  const [qMaterialId, setQMaterialId] = useState('');
  const [qDuration, setQDuration] = useState(10);
  const [qStatus, setQStatus] = useState<PublishStatus>('published');
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Questions state for selectedQuiz
  const [questions, setQuestions] = useState<ManagedQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionFormOpen, setQuestionFormOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qText, setQText] = useState('');
  const [topic, setTopic] = useState('Umum');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState<QuizOptionKey>('A');
  const [explanation, setExplanation] = useState('');
  const [score, setScore] = useState(20);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);

  const loadQuestions = useCallback(async (quizId: string) => {
    setLoadingQuestions(true);
    try {
      const list = await fetchQuestionsWithAnswersAdmin(quizId);
      setQuestions(list);
    } catch {
      onNotify('Gagal memuat pertanyaan kuis.', 'err');
    } finally {
      setLoadingQuestions(false);
    }
  }, [onNotify]);

  useEffect(() => {
    if (selectedQuiz) {
      void loadQuestions(selectedQuiz.quizId);
    }
  }, [selectedQuiz, loadQuestions]);

  const openCreateQuiz = () => {
    setEditingQuizId(null);
    setQTitle('');
    setQDesc('');
    setQMaterialId('');
    setQDuration(10);
    setQStatus('published');
    setQuizError(null);
    setQuizFormOpen(true);
  };

  const openEditQuiz = (quiz: ManagedQuiz) => {
    setEditingQuizId(quiz.quizId);
    setQTitle(quiz.title);
    setQDesc(quiz.description);
    setQMaterialId(quiz.materialId);
    setQDuration(quiz.duration);
    setQStatus(quiz.status);
    setQuizError(null);
    setQuizFormOpen(true);
  };

  const handleSaveQuiz = async (e: FormEvent) => {
    e.preventDefault();
    setQuizError(null);
    setSavingQuiz(true);
    try {
      await saveQuiz({
        quizId: editingQuizId ?? undefined,
        title: qTitle,
        description: qDesc,
        materialId: qMaterialId,
        duration: qDuration,
        status: qStatus,
        totalQuestions: editingQuizId
          ? quizzes.find((q) => q.quizId === editingQuizId)?.totalQuestions ?? 0
          : 0,
      });
      await onRefresh();
      setQuizFormOpen(false);
      onNotify(editingQuizId ? 'Kuis berhasil diperbarui.' : 'Kuis baru berhasil dibuat.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan kuis.';
      setQuizError(msg.startsWith('{') ? 'Gagal menyimpan kuis. Periksa izin admin.' : msg);
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleDeleteQuiz = async (quiz: ManagedQuiz) => {
    try {
      await deleteQuizWithQuestions(quiz.quizId);
      await onRefresh();
      onNotify(`Kuis "${quiz.title}" dan seluruh pertanyaannya dihapus.`);
    } catch {
      onNotify('Gagal menghapus kuis.', 'err');
    }
  };

  const openCreateQuestion = () => {
    setEditingQuestionId(null);
    setQText('');
    setTopic('Umum');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectAnswer('A');
    setExplanation('');
    setScore(20);
    setQuestionError(null);
    setQuestionFormOpen(true);
  };

  const openEditQuestion = (q: ManagedQuestion) => {
    setEditingQuestionId(q.questionId);
    setQText(q.questionText);
    setTopic(q.topic);
    setOptA(q.options.A);
    setOptB(q.options.B);
    setOptC(q.options.C);
    setOptD(q.options.D);
    setCorrectAnswer(q.correctAnswer ?? 'A');
    setExplanation(q.explanation ?? '');
    setScore(q.score || 20);
    setQuestionError(null);
    setQuestionFormOpen(true);
  };

  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedQuiz) return;
    setQuestionError(null);
    setSavingQuestion(true);
    try {
      const existingOrder = editingQuestionId
        ? questions.find((q) => q.questionId === editingQuestionId)?.order ?? 1
        : questions.length + 1;
      await saveQuestionWithAnswer({
        questionId: editingQuestionId ?? undefined,
        quizId: selectedQuiz.quizId,
        order: existingOrder,
        topic,
        questionText: qText,
        options: { A: optA, B: optB, C: optC, D: optD },
        correctAnswer,
        explanation,
        score,
        isPublished: selectedQuiz.isPublished,
      });
      await loadQuestions(selectedQuiz.quizId);
      await onRefresh();
      setQuestionFormOpen(false);
      onNotify(
        editingQuestionId
          ? 'Pertanyaan berhasil diperbarui.'
          : 'Pertanyaan baru berhasil ditambahkan.',
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan pertanyaan.';
      setQuestionError(msg.startsWith('{') ? 'Gagal menyimpan pertanyaan.' : msg);
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (q: ManagedQuestion) => {
    if (!selectedQuiz) return;
    try {
      await deleteQuestionWithAnswer(selectedQuiz.quizId, q.questionId);
      await loadQuestions(selectedQuiz.quizId);
      await onRefresh();
      onNotify('Pertanyaan berhasil dihapus.');
    } catch {
      onNotify('Gagal menghapus pertanyaan.', 'err');
    }
  };

  const materialMap = new Map(materials.map((m) => [m.materialId, m.title]));

  // --- QUESTION MANAGEMENT SUB-VIEW ---
  if (selectedQuiz) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedQuiz(null);
                setQuestionFormOpen(false);
              }}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] hover:text-[var(--accent-text-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar Kuis
            </button>
            <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
              Pertanyaan: {selectedQuiz.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Kunci jawaban dan penjelasan disimpan terpisah pada koleksi{' '}
              <code className="font-mono">question_answers</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateQuestion}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-4 w-4" />
            Tambah Pertanyaan
          </button>
        </div>

        {questionFormOpen && (
          <form
            onSubmit={(e) => void handleSaveQuestion(e)}
            className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
              <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
                {editingQuestionId ? 'Edit Pertanyaan' : 'Tambah Pertanyaan Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setQuestionFormOpen(false)}
                aria-label="Tutup form pertanyaan"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Teks Pertanyaan
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={500}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] focus:border-[var(--accent-text)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Pilihan A
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Pilihan B
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Pilihan C
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Pilihan D
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Kunci Jawaban
                </label>
                <select
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value as QuizOptionKey)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-ink)]"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-ink)]">
                    Bobot Nilai
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={score}
                    onChange={(e) => setScore(Number(e.target.value))}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-ink)]">
                    Topik
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Penjelasan Jawaban
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={600}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Jelaskan mengapa kunci jawaban tersebut benar."
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>
            </div>

            {questionError && (
              <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
                {questionError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setQuestionFormOpen(false)}
                className="min-h-[40px] rounded-lg border border-[var(--border-line)] px-4 py-2 text-xs font-medium text-[var(--text-ink)]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingQuestion}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                {savingQuestion && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Simpan Pertanyaan
              </button>
            </div>
          </form>
        )}

        {loadingQuestions ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat daftar pertanyaan...
          </div>
        ) : questions.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-12 text-center text-sm text-[var(--text-muted)]">
            Belum ada pertanyaan di kuis ini. Klik <strong>Tambah Pertanyaan</strong>.
          </p>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={q.questionId}
                className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      #{idx + 1} · {q.topic} · Bobot {q.score} poin · Kunci:{' '}
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {q.correctAnswer ?? '-'}
                      </strong>
                    </p>
                    <p className="mt-1.5 font-medium text-[var(--text-ink)]">
                      {q.questionText}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditQuestion(q)}
                      aria-label="Edit pertanyaan"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-line)] text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteQuestion(q)}
                      aria-label="Hapus pertanyaan"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid gap-1.5 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
                  {(['A', 'B', 'C', 'D'] as QuizOptionKey[]).map((key) => (
                    <p
                      key={key}
                      className={
                        q.correctAnswer === key
                          ? 'font-medium text-emerald-700 dark:text-emerald-400'
                          : ''
                      }
                    >
                      {key}. {q.options[key]}
                    </p>
                  ))}
                </div>
                {q.explanation && (
                  <p className="mt-3 border-t border-[var(--border-line)] pt-2.5 text-xs text-[var(--text-muted)]">
                    Penjelasan: {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- QUIZ LIST VIEW ---
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--text-ink)]">
            Manajemen Kuis & Pertanyaan
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Buat kuis, hubungkan ke materi, dan kelola daftar soal pilihan ganda.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateQuiz}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Buat Kuis
        </button>
      </div>

      {quizFormOpen && (
        <form
          onSubmit={(e) => void handleSaveQuiz(e)}
          className="rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-4">
            <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
              {editingQuizId ? 'Edit Kuis' : 'Buat Kuis Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setQuizFormOpen(false)}
              aria-label="Tutup form kuis"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Judul Kuis
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={qTitle}
                onChange={(e) => setQTitle(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Deskripsi Kuis
              </label>
              <textarea
                rows={2}
                required
                maxLength={600}
                value={qDesc}
                onChange={(e) => setQDesc(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-ink)]">
                Materi Terkait (opsional)
              </label>
              <select
                value={qMaterialId}
                onChange={(e) => setQMaterialId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-ink)]"
              >
                <option value="">Kuis Umum (Semua Materi)</option>
                {materials.map((m) => (
                  <option key={m.materialId} value={m.materialId}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Durasi (menit)
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  required
                  value={qDuration}
                  onChange={(e) => setQDuration(Number(e.target.value))}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-ink)]">
                  Status
                </label>
                <select
                  value={qStatus}
                  onChange={(e) => setQStatus(e.target.value as PublishStatus)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-ink)]"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          {quizError && (
            <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
              {quizError}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setQuizFormOpen(false)}
              className="min-h-[40px] rounded-lg border border-[var(--border-line)] px-4 py-2 text-xs font-medium text-[var(--text-ink)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingQuiz}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {savingQuiz && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Kuis
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {quizzes.length === 0 ? (
          <p className="col-span-full rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-12 text-center text-sm text-[var(--text-muted)]">
            Belum ada kuis di Cloud Firestore.
          </p>
        ) : (
          quizzes.map((quiz) => (
            <div
              key={quiz.quizId}
              className="flex flex-col rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
                    {quiz.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {quiz.materialId
                      ? materialMap.get(quiz.materialId) ?? quiz.materialId
                      : 'Kuis Umum LearnSpace'}
                    {' · '}
                    {quiz.duration} menit · {quiz.totalQuestions} soal
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium ${
                    quiz.isPublished
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {quiz.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {quiz.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-line)] pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedQuiz(quiz)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  Kelola Pertanyaan
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditQuiz(quiz)}
                    aria-label={`Edit ${quiz.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-line)] text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteQuiz(quiz)}
                    aria-label={`Hapus ${quiz.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/30 text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/35"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
