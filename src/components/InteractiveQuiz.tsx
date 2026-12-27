import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Database,
  History,
  Loader2,
  LogIn,
  LogOut,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { QuizOption, QuizOptionKey, RouteState } from '../types/learning';
import {
  POINTS_PER_CORRECT,
  checkQuizAnswer,
  getQuizEvaluation,
} from '../utils/quiz';
import {
  DEFAULT_QUIZ_ID,
  QuizAttemptRecord,
  RemoteQuizQuestion,
  UnlockedQuestionFeedback,
  fetchQuizFromFirestore,
  fetchUserQuizAttempts,
  findPublishedQuizByMaterial,
  generateSafeAttemptId,
  sanitizeParticipantName,
  saveQuizAttemptToFirestore,
  seedDefaultQuizToFirestore,
  submitAnswerAndUnlockFeedback,
} from '../utils/quizRepository';

type QuizPhase = 'intro' | 'active' | 'result';
type QuizSource = 'firestore' | 'local';

interface DisplayQuestion {
  questionId: string;
  quizId: string;
  order: number;
  topic: string;
  questionText: string;
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
  score: number;
}

const LOCAL_DISPLAY_QUESTIONS: DisplayQuestion[] = QUIZ_QUESTIONS.map((q, idx) => ({
  questionId: q.id,
  quizId: DEFAULT_QUIZ_ID,
  order: idx + 1,
  topic: q.topic,
  questionText: q.question,
  options: q.options,
  score: q.score ?? POINTS_PER_CORRECT,
}));

function formatAttemptDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

interface InteractiveQuizProps {
  materialId?: string;
  onNavigate?: (route: RouteState) => void;
}

export function InteractiveQuiz({ materialId, onNavigate }: InteractiveQuizProps = {}) {
  const { user, profile, isAdmin, authReady, loginWithGoogle, logout } = useAuth();
  const sectionRef = useRef<HTMLElement | null>(null);
  const submitLockRef = useRef(false);
  const advanceLockRef = useRef(false);
  const saveLockRef = useRef(false);
  const startedAtMsRef = useRef<number>(Date.now());

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Remote Firestore quiz availability
  const [remoteStatus, setRemoteStatus] = useState<
    'unknown' | 'checking' | 'ready' | 'empty' | 'error'
  >('unknown');
  const [remoteQuizTitle, setRemoteQuizTitle] = useState<string | null>(null);
  const [remoteQuestionCount, setRemoteQuestionCount] = useState<number | null>(null);
  const [remoteMaxScore, setRemoteMaxScore] = useState<number | null>(null);
  const [remoteUniformScore, setRemoteUniformScore] = useState<number | null>(null);
  const [targetQuizId, setTargetQuizId] = useState<string>(DEFAULT_QUIZ_ID);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  // Active quiz session state
  const [phase, setPhase] = useState<QuizPhase>('intro');
  const [activeSource, setActiveSource] = useState<QuizSource>('local');
  const [activeQuizId, setActiveQuizId] = useState<string>(DEFAULT_QUIZ_ID);
  const [questions, setQuestions] = useState<DisplayQuestion[]>(LOCAL_DISPLAY_QUESTIONS);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [participantName, setParticipantName] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<QuizOptionKey | null>(null);
  const [feedbackByQuestion, setFeedbackByQuestion] = useState<
    Partial<Record<string, UnlockedQuestionFeedback>>
  >({});
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Result save state
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [savedAttempt, setSavedAttempt] = useState<QuizAttemptRecord | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Attempts history state
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [cloudAttempts, setCloudAttempts] = useState<QuizAttemptRecord[]>([]);
  const [localAttempts, setLocalAttempts] = useState<QuizAttemptRecord[]>([]);

  const checkRemoteQuiz = useCallback(async () => {
    setRemoteStatus('checking');
    try {
      const linkedQuizId = materialId
        ? await findPublishedQuizByMaterial(materialId)
        : null;
      const quizIdToLoad = linkedQuizId ?? DEFAULT_QUIZ_ID;
      setTargetQuizId(quizIdToLoad);
      const data = await fetchQuizFromFirestore(quizIdToLoad);
      if (data && data.questions.length > 0) {
        setRemoteStatus('ready');
        setRemoteQuizTitle(data.meta.title);
        setRemoteQuestionCount(data.questions.length);
        const totalPts = data.questions.reduce(
          (sum, q) => sum + (q.score > 0 ? q.score : POINTS_PER_CORRECT),
          0,
        );
        setRemoteMaxScore(totalPts);
        const firstScore = data.questions[0].score > 0 ? data.questions[0].score : POINTS_PER_CORRECT;
        const allSame = data.questions.every(
          (q) => (q.score > 0 ? q.score : POINTS_PER_CORRECT) === firstScore,
        );
        setRemoteUniformScore(allSame ? firstScore : null);
      } else {
        setRemoteStatus('empty');
        setRemoteQuizTitle(null);
        setRemoteQuestionCount(null);
        setRemoteMaxScore(null);
        setRemoteUniformScore(null);
      }
    } catch {
      setRemoteStatus('error');
      setRemoteQuizTitle(null);
      setRemoteQuestionCount(null);
      setRemoteMaxScore(null);
      setRemoteUniformScore(null);
    }
  }, [materialId]);

  useEffect(() => {
    advanceLockRef.current = false;
  }, [currentIndex, phase]);

  useEffect(() => {
    if (user) {
      setParticipantName((prev) =>
        prev.trim() ? prev : (profile?.name ?? user.displayName ?? '').slice(0, 80),
      );
    } else {
      setRemoteStatus('unknown');
      setRemoteQuizTitle(null);
      setRemoteQuestionCount(null);
      setRemoteMaxScore(null);
      setRemoteUniformScore(null);
      setCloudAttempts([]);
    }
  }, [user, profile?.name]);

  useEffect(() => {
    if (authReady && user) {
      void checkRemoteQuiz();
    }
  }, [authReady, user, checkRemoteQuiz]);

  const loadCloudHistory = useCallback(
    async (uid: string) => {
      setLoadingHistory(true);
      setHistoryError(null);
      try {
        const list = await fetchUserQuizAttempts(uid, activeQuizId);
        setCloudAttempts(list);
      } catch {
        setHistoryError(
          'Gagal memuat riwayat dari Cloud Firestore. Silakan coba lagi.',
        );
      } finally {
        setLoadingHistory(false);
      }
    },
    [activeQuizId],
  );

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const currentFeedback = currentQuestion
    ? feedbackByQuestion[currentQuestion.questionId] ?? null
    : null;
  const locked = Boolean(currentFeedback);
  const lastQuestion = currentIndex === totalQuestions - 1;

  const scoreSummary = useMemo(() => {
    const maxScore = questions.reduce(
      (sum, q) => sum + (q.score > 0 ? q.score : POINTS_PER_CORRECT),
      0,
    );
    let correctCount = 0;
    let answeredCount = 0;
    let score = 0;

    for (const q of questions) {
      const fb = feedbackByQuestion[q.questionId];
      if (fb) {
        answeredCount += 1;
        if (fb.isCorrect) {
          correctCount += 1;
          score += fb.pointsEarned;
        }
      }
    }

    const wrongCount = totalQuestions - correctCount;
    const evaluation = getQuizEvaluation(score, maxScore || 100);

    return {
      totalQuestions,
      answeredCount,
      correctCount,
      wrongCount,
      score,
      maxScore: maxScore || 100,
      evaluationTitle: evaluation.title,
      evaluationMessage: evaluation.message,
    };
  }, [feedbackByQuestion, questions, totalQuestions]);

  const correctOption = currentQuestion?.options.find(
    (opt) => opt.key === currentFeedback?.correctAnswer,
  );

  const scrollToQuiz = () => {
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await loginWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Login dibatalkan sebelum selesai.');
      } else {
        setAuthError('Gagal masuk dengan Google. Pastikan pop-up tidak diblokir.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await logout();
      setSeedMessage(null);
      setActiveSource('local');
    } catch {
      setAuthError('Gagal keluar dari akun. Coba lagi sebentar.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSeedDatabase = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setSeedMessage(null);
    setActionError(null);
    try {
      const result = await seedDefaultQuizToFirestore();
      setSeedMessage(
        result.seeded
          ? 'Data kuis berhasil diinisialisasi ke Cloud Firestore.'
          : 'Data kuis sudah tersedia di Cloud Firestore.',
      );
      await checkRemoteQuiz();
    } catch {
      setSeedMessage(
        'Gagal menginisialisasi data kuis. Periksa izin admin dan aturan Firestore.',
      );
    } finally {
      setSeeding(false);
    }
  };

  const startSession = useCallback(
    async (keepExistingQuestions = false) => {
      setActionError(null);
      setSaveError(null);
      setSavedAttempt(null);
      setShowHistory(false);
      setCurrentIndex(0);
      setSelectedKey(null);
      setFeedbackByQuestion({});
      submitLockRef.current = false;
      advanceLockRef.current = false;
      saveLockRef.current = false;
      startedAtMsRef.current = Date.now();

      if (keepExistingQuestions && questions.length > 0) {
        setPhase('active');
        scrollToQuiz();
        return;
      }

      if (user) {
        setLoadingQuiz(true);
        try {
          const remote = await fetchQuizFromFirestore(targetQuizId);
          if (remote && remote.questions.length > 0) {
            const loaded: DisplayQuestion[] = remote.questions.map(
              (q: RemoteQuizQuestion) => ({
                questionId: q.questionId,
                quizId: q.quizId,
                order: q.order,
                topic: q.topic,
                questionText: q.questionText,
                options: q.options,
                score: q.score > 0 ? q.score : POINTS_PER_CORRECT,
              }),
            );
            setQuestions(loaded);
            setActiveQuizId(remote.meta.quizId);
            setActiveSource('firestore');
            setRemoteStatus('ready');
            setRemoteQuizTitle(remote.meta.title);
            setPhase('active');
            scrollToQuiz();
            return;
          }
          setRemoteStatus('empty');
        } catch {
          setRemoteStatus('error');
          setActionError(
            'Tidak dapat mengambil soal dari Cloud Firestore saat ini. Kuis dilanjutkan dengan data sementara.',
          );
        } finally {
          setLoadingQuiz(false);
        }
      }

      // Fallback to temporary practice data
      setQuestions(LOCAL_DISPLAY_QUESTIONS);
      setActiveQuizId(DEFAULT_QUIZ_ID);
      setActiveSource('local');
      setPhase('active');
      scrollToQuiz();
    },
    [questions.length, targetQuizId, user],
  );

  const handleSelectOption = (key: QuizOptionKey) => {
    if (locked || submittingAnswer || submitLockRef.current) return;
    setSelectedKey(key);
    setActionError(null);
  };

  const handleSubmit = async () => {
    if (
      !currentQuestion ||
      !selectedKey ||
      locked ||
      submittingAnswer ||
      submitLockRef.current
    ) {
      return;
    }
    submitLockRef.current = true;
    setActionError(null);

    try {
      if (activeSource === 'firestore' && user) {
        setSubmittingAnswer(true);
        try {
          const unlocked = await submitAnswerAndUnlockFeedback({
            userId: user.uid,
            quizId: activeQuizId,
            questionId: currentQuestion.questionId,
            selectedAnswer: selectedKey,
            questionScore: currentQuestion.score,
          });
          setFeedbackByQuestion((prev) =>
            prev[currentQuestion.questionId]
              ? prev
              : {
                  ...prev,
                  [currentQuestion.questionId]: unlocked,
                },
          );
        } catch {
          setActionError(
            'Gagal memeriksa jawaban di Cloud Firestore. Pastikan akun Anda sudah terverifikasi lalu coba kirim ulang.',
          );
        } finally {
          setSubmittingAnswer(false);
        }
        return;
      }

      // Local temporary practice scoring
      const localQ = QUIZ_QUESTIONS.find((q) => q.id === currentQuestion.questionId);
      if (!localQ) return;
      const checked = checkQuizAnswer(localQ, selectedKey);
      const localFeedback: UnlockedQuestionFeedback = {
        questionId: localQ.id,
        selectedAnswer: selectedKey,
        correctAnswer: checked.correctKey,
        explanation: localQ.explanation,
        isCorrect: checked.isCorrect,
        pointsEarned: checked.pointsEarned,
      };
      setFeedbackByQuestion((prev) =>
        prev[localQ.id]
          ? prev
          : {
              ...prev,
              [localQ.id]: localFeedback,
            },
      );
    } finally {
      submitLockRef.current = false;
    }
  };

  const persistAttempt = useCallback(async () => {
    if (saveLockRef.current || savedAttempt) return;
    saveLockRef.current = true;
    const cleanName = sanitizeParticipantName(participantName);

    try {
      if (activeSource === 'firestore' && user) {
        setSavingAttempt(true);
        setSaveError(null);
        const durationSeconds = Math.max(
          0,
          Math.round((Date.now() - startedAtMsRef.current) / 1000),
        );
        try {
          const saved = await saveQuizAttemptToFirestore({
            quizId: activeQuizId,
            userId: user.uid,
            participantName: cleanName,
            totalScore: scoreSummary.score,
            maxScore: scoreSummary.maxScore,
            correctAnswers: scoreSummary.correctCount,
            incorrectAnswers: scoreSummary.wrongCount,
            durationSeconds,
          });
          setSavedAttempt(saved);
          setCloudAttempts((prev) => [saved, ...prev]);
        } catch {
          setSaveError(
            'Gagal menyimpan hasil ke Cloud Firestore. Tekan tombol Coba Simpan Lagi.',
          );
        } finally {
          setSavingAttempt(false);
        }
        return;
      }

      // Local temporary session record (never claimed as persisted to Firestore)
      const tempRecord: QuizAttemptRecord = {
        attemptId: generateSafeAttemptId(),
        quizId: activeQuizId,
        participantName: cleanName,
        totalScore: scoreSummary.score,
        maxScore: scoreSummary.maxScore,
        correctAnswers: scoreSummary.correctCount,
        incorrectAnswers: scoreSummary.wrongCount,
        completedAt: new Date().toISOString(),
        source: 'local',
      };
      setSavedAttempt(tempRecord);
      setLocalAttempts((prev) => [tempRecord, ...prev]);
    } finally {
      saveLockRef.current = false;
    }
  }, [
    activeQuizId,
    activeSource,
    participantName,
    savedAttempt,
    scoreSummary.correctCount,
    scoreSummary.maxScore,
    scoreSummary.score,
    scoreSummary.wrongCount,
    user,
  ]);

  const handleNext = async () => {
    if (phase !== 'active' || !locked || advanceLockRef.current) return;
    advanceLockRef.current = true;
    setActionError(null);

    if (lastQuestion) {
      // Anti-skip invariant: ensure every question has a submitted answer before finishing
      const firstUnansweredIndex = questions.findIndex(
        (q) => !feedbackByQuestion[q.questionId],
      );
      if (firstUnansweredIndex !== -1) {
        advanceLockRef.current = false;
        setCurrentIndex(firstUnansweredIndex);
        setSelectedKey(null);
        setActionError('Selesaikan seluruh pertanyaan terlebih dahulu sebelum melihat hasil.');
        scrollToQuiz();
        return;
      }
      setPhase('result');
      scrollToQuiz();
      await persistAttempt();
    } else {
      setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
      setSelectedKey(null);
      scrollToQuiz();
    }
  };

  const handleOpenHistory = () => {
    setShowHistory(true);
    if (user) {
      void loadCloudHistory(user.uid);
    }
    scrollToQuiz();
  };

  const progressRatio =
    phase === 'result'
      ? 1
      : totalQuestions > 0
        ? (currentIndex + (locked ? 1 : 0)) / totalQuestions
        : 0;

  const displayedAttempts = user ? [...cloudAttempts, ...localAttempts] : localAttempts;

  return (
    <section
      ref={sectionRef}
      id="kuis-interaktif"
      aria-labelledby="quiz-heading"
      className="mt-12 scroll-mt-32 border-t border-[var(--border-line)] pt-10"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)]">
        {/* Top Progress Strip (Active & Result) */}
        {phase !== 'intro' && !showHistory && (
          <div className="h-1 w-full bg-[var(--border-line)]" aria-hidden="true">
            <div
              className="h-full origin-left bg-[var(--accent)] transition-transform duration-300"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        )}

        <div className="p-5 sm:p-8">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--accent-text)]">
                {phase === 'result' && !showHistory ? (
                  <Award className="h-5 w-5" aria-hidden="true" />
                ) : showHistory ? (
                  <History className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h2
                  id="quiz-heading"
                  className="font-display text-xl font-medium text-[var(--text-ink)] sm:text-2xl"
                >
                  Interactive Quiz
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {remoteQuizTitle && activeSource === 'firestore'
                    ? remoteQuizTitle
                    : 'Uji pemahaman materi pembelajaran umum'}
                </p>
              </div>
            </div>

            {phase === 'active' && !showHistory && (
              <p className="tabular-nums hidden shrink-0 whitespace-nowrap text-sm font-medium text-[var(--text-secondary)] sm:block">
                Skor:{' '}
                <strong className="font-semibold text-[var(--text-ink)]">
                  {scoreSummary.score}
                </strong>{' '}
                / {scoreSummary.maxScore}
              </p>
            )}
          </div>

          {/* HISTORY VIEW */}
          {showHistory && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)] pb-4">
                <div>
                  <h3 className="font-display text-lg font-medium text-[var(--text-ink)]">
                    Riwayat Hasil Kuis
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {user
                      ? 'Menampilkan hasil tersimpan di Cloud Firestore untuk akun Anda.'
                      : 'Masuk dengan Google untuk melihat riwayat tersimpan di Cloud Firestore.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {user && (
                    <button
                      type="button"
                      onClick={() => void loadCloudHistory(user.uid)}
                      disabled={loadingHistory}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)] disabled:opacity-50"
                    >
                      {loadingHistory ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      Muat Ulang
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                  >
                    Kembali
                  </button>
                </div>
              </div>

              {historyError && (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
                  {historyError}
                </p>
              )}

              {loadingHistory ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memuat riwayat pengerjaan...
                </div>
              ) : displayedAttempts.length === 0 ? (
                <div className="mt-5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-10 text-center">
                  <p className="text-sm font-medium text-[var(--text-ink)]">
                    Belum ada hasil kuis yang tercatat
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Selesaikan satu sesi kuis untuk melihat skor dan riwayat pengerjaan di sini.
                  </p>
                </div>
              ) : (
                <ul className="mt-5 divide-y divide-[var(--border-line)] rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)]">
                  {displayedAttempts.map((item) => (
                    <li
                      key={item.attemptId}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text-ink)]">
                          {item.participantName ?? 'Peserta'}
                          <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                            · {item.source === 'firestore' ? 'Cloud Firestore' : 'Sementara'}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {formatAttemptDate(item.completedAt)} · {item.correctAnswers} benar,{' '}
                          {item.incorrectAnswers} salah
                        </p>
                      </div>
                      <p className="tabular-nums font-display shrink-0 text-xl font-medium text-[var(--text-ink)]">
                        {item.totalScore}
                        <span className="text-xs font-normal text-[var(--text-muted)]">
                          {' '}
                          / {item.maxScore ?? 100}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* INTRO VIEW */}
          {!showHistory && phase === 'intro' && (
            <div className="mt-6">
              {/* Auth & Cloud Firestore Status Bar */}
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-4">
                {!user ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      <CloudOff
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <span>
                        Masuk ke akun Anda (Email atau Google) untuk mengambil soal langsung dari{' '}
                        <strong className="font-medium text-[var(--text-ink)]">
                          Cloud Firestore
                        </strong>{' '}
                        dan menyimpan riwayat skor. Anda tetap dapat menguji kuis
                        sekarang menggunakan data sementara.
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onNavigate && (
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'login' })}
                          className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)]"
                        >
                          Masuk / Daftar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleSignIn()}
                        disabled={authBusy}
                        className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
                      >
                        {authBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <LogIn className="h-3.5 w-3.5" />
                        )}
                        Masuk dengan Google
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <Cloud
                          className="h-4 w-4 shrink-0 text-[var(--accent-text)]"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          Masuk sebagai{' '}
                          <strong className="font-medium text-[var(--text-ink)]">
                            {user.displayName ?? user.email}
                          </strong>
                          {' · '}
                          {remoteStatus === 'checking'
                            ? 'Memeriksa database...'
                            : remoteStatus === 'ready'
                              ? 'Soal Cloud Firestore siap'
                              : remoteStatus === 'error'
                                ? 'Gagal terhubung ke Cloud Firestore'
                                : 'Data kuis belum diinisialisasi'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSignOut()}
                        disabled={authBusy}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-ink)] disabled:opacity-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar
                      </button>
                    </div>

                    {remoteStatus === 'error' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] pt-3">
                        <p className="text-xs text-rose-700 dark:text-rose-400">
                          Koneksi ke Cloud Firestore gagal. Periksa jaringan atau aturan keamanan, lalu coba lagi.
                        </p>
                        <button
                          type="button"
                          onClick={() => void checkRemoteQuiz()}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Coba Lagi
                        </button>
                      </div>
                    )}

                    {isAdmin && remoteStatus === 'empty' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] pt-3">
                        <p className="text-xs text-[var(--text-secondary)]">
                          Anda masuk sebagai admin. Klik tombol ini sekali untuk
                          mengisi koleksi <code className="font-mono">quizzes</code>,{' '}
                          <code className="font-mono">questions</code>, dan{' '}
                          <code className="font-mono">question_answers</code>.
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleSeedDatabase()}
                          disabled={seeding}
                          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                        >
                          {seeding ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Database className="h-3.5 w-3.5" />
                          )}
                          Inisialisasi Data Kuis
                        </button>
                      </div>
                    )}

                    {seedMessage && (
                      <p className="text-xs font-medium text-[var(--accent-text)]">
                        {seedMessage}
                      </p>
                    )}
                  </div>
                )}

                {authError && (
                  <p className="mt-2.5 text-xs text-rose-700 dark:text-rose-400">
                    {authError}
                  </p>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                Kerjakan kuis singkat ini untuk mengukur pemahaman Anda terhadap
                beberapa konsep pembelajaran umum yang bermanfaat sehari-hari.
              </p>

              {/* Optional participant name */}
              <div className="mt-5 max-w-sm">
                <label
                  htmlFor="quiz-participant-name"
                  className="block text-xs font-medium text-[var(--text-ink)]"
                >
                  Nama Peserta <span className="font-normal text-[var(--text-muted)]">(opsional)</span>
                </label>
                <input
                  id="quiz-participant-name"
                  type="text"
                  maxLength={80}
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>

              <div className="mt-5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-[var(--text-ink)]">
                  Petunjuk Pengerjaan
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)] marker:text-[var(--accent-text)]">
                  <li>
                    Kuis terdiri dari{' '}
                    {remoteStatus === 'ready' && remoteQuestionCount
                      ? remoteQuestionCount
                      : QUIZ_QUESTIONS.length}{' '}
                    pertanyaan pilihan ganda dengan 4 pilihan jawaban (A, B, C, dan D).
                  </li>
                  <li>
                    Setiap pertanyaan ditampilkan satu per satu dan hanya
                    memiliki satu jawaban yang benar.
                  </li>
                  <li>
                    {remoteStatus === 'ready' && remoteMaxScore
                      ? remoteUniformScore
                        ? `Setiap jawaban benar bernilai ${remoteUniformScore} poin (skor maksimal ${remoteMaxScore} poin), dan jawaban salah bernilai 0 poin.`
                        : `Setiap jawaban benar mendapatkan poin sesuai bobot soal (skor maksimal ${remoteMaxScore} poin), dan jawaban salah bernilai 0 poin.`
                      : `Setiap jawaban benar bernilai ${POINTS_PER_CORRECT} poin (skor maksimal ${QUIZ_QUESTIONS.length * POINTS_PER_CORRECT} poin), dan jawaban salah bernilai 0 poin.`}
                  </li>
                  <li>
                    Setelah menekan tombol <strong>Kirim Jawaban</strong>,
                    pilihan pada pertanyaan tersebut tidak dapat diubah.
                  </li>
                  <li>
                    Kunci jawaban tidak dimuat ke perangkat sebelum Anda
                    mengirim jawaban pada mode Cloud Firestore.
                  </li>
                </ul>
              </div>

              {actionError && (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
                  {actionError}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void startSession(false)}
                  disabled={loadingQuiz}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 sm:w-auto"
                >
                  {loadingQuiz ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memuat Soal...
                    </>
                  ) : (
                    <>
                      Mulai Kuis
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenHistory}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] sm:w-auto"
                >
                  <History className="h-4 w-4" aria-hidden="true" />
                  Riwayat Hasil
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE QUESTION VIEW */}
          {!showHistory && phase === 'active' && currentQuestion && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-line)] pb-4 text-xs text-[var(--text-muted)]">
                <span className="tabular-nums font-medium text-[var(--text-ink)]">
                  Pertanyaan {currentIndex + 1} dari {totalQuestions}
                </span>
                <span className="hidden sm:inline">
                  {currentQuestion.topic} ·{' '}
                  {activeSource === 'firestore' ? 'Cloud Firestore' : 'Mode Sementara'}
                </span>
                <span className="tabular-nums font-medium text-[var(--text-secondary)] sm:hidden">
                  Skor:{' '}
                  <strong className="font-semibold text-[var(--text-ink)]">
                    {scoreSummary.score}
                  </strong>{' '}
                  / {scoreSummary.maxScore}
                </span>
              </div>

              <p className="mt-4 text-xs font-medium text-[var(--accent-text)] sm:hidden">
                {currentQuestion.topic} ·{' '}
                {activeSource === 'firestore' ? 'Cloud Firestore' : 'Mode Sementara'}
              </p>

              <h3 className="font-display mt-1.5 text-lg leading-snug font-medium text-[var(--text-ink)] sm:mt-5 sm:text-xl">
                {currentQuestion.questionText}
              </h3>

              <div
                role="radiogroup"
                aria-label={`Pilihan jawaban untuk pertanyaan ${currentIndex + 1}`}
                className="mt-5 space-y-3"
              >
                {currentQuestion.options.map((option) => {
                  const isSelected = selectedKey === option.key;
                  const isCorrectOption =
                    locked && currentFeedback?.correctAnswer === option.key;
                  const isWrongSelected =
                    locked &&
                    currentFeedback?.selectedAnswer === option.key &&
                    !currentFeedback.isCorrect;

                  let containerClasses =
                    'border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--text-ink)] hover:border-[var(--accent-soft-blue)] hover:bg-[var(--bg-muted)]';
                  let keyBadgeClasses =
                    'border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-secondary)]';

                  if (!locked && isSelected) {
                    containerClasses =
                      'border-[var(--accent)] bg-[var(--bg-active)] text-[var(--text-ink)] ring-1 ring-[var(--accent)]';
                    keyBadgeClasses =
                      'border-[var(--accent)] bg-[var(--accent)] text-white';
                  } else if (locked && isCorrectOption) {
                    containerClasses =
                      'border-emerald-600/70 bg-emerald-50 text-emerald-950 dark:border-emerald-400/60 dark:bg-emerald-950/40 dark:text-emerald-100';
                    keyBadgeClasses =
                      'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-emerald-950';
                  } else if (isWrongSelected) {
                    containerClasses =
                      'border-rose-600/70 bg-rose-50 text-rose-950 dark:border-rose-400/60 dark:bg-rose-950/40 dark:text-rose-100';
                    keyBadgeClasses =
                      'border-rose-600 bg-rose-600 text-white dark:border-rose-400 dark:bg-rose-500 dark:text-rose-950';
                  } else if (locked) {
                    containerClasses =
                      'border-[var(--border-line)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-75';
                  }

                  return (
                    <button
                      key={option.key}
                      type="button"
                      role="radio"
                      aria-checked={
                        locked
                          ? currentFeedback?.selectedAnswer === option.key
                          : isSelected
                      }
                      disabled={locked || submittingAnswer}
                      onClick={() => handleSelectOption(option.key)}
                      className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm leading-relaxed transition-colors disabled:cursor-not-allowed ${containerClasses}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${keyBadgeClasses}`}
                      >
                        {option.key}
                      </span>
                      <span className="flex-1 pt-0.5">{option.text}</span>
                      {locked && isCorrectOption && (
                        <CheckCircle2
                          className="mt-1 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-label="Jawaban benar"
                        />
                      )}
                      {isWrongSelected && (
                        <XCircle
                          className="mt-1 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                          aria-label="Jawaban salah"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {actionError && (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-200">
                  {actionError}
                </p>
              )}

              {/* Feedback after submission */}
              {locked && currentFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mt-5 rounded-xl border px-4 py-4 sm:px-5 ${
                    currentFeedback.isCorrect
                      ? 'border-emerald-600/40 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/35 dark:text-emerald-100'
                      : 'border-rose-600/40 bg-rose-50/80 text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/35 dark:text-rose-100'
                  }`}
                >
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    {currentFeedback.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        Jawaban Benar (+{currentFeedback.pointsEarned} poin)
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        Jawaban Salah (0 poin)
                      </>
                    )}
                  </p>
                  {!currentFeedback.isCorrect && correctOption && (
                    <p className="mt-1.5 text-sm font-medium">
                      Jawaban yang benar: {correctOption.key}. {correctOption.text}
                    </p>
                  )}
                  <p className="mt-2 text-sm leading-relaxed opacity-90">
                    {currentFeedback.explanation}
                  </p>
                </div>
              )}

              {/* Quiz Action Bar */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--text-muted)]">
                  {locked
                    ? 'Jawaban telah dikunci untuk pertanyaan ini.'
                    : selectedKey
                      ? `Pilihan Anda: ${selectedKey}`
                      : 'Pilih salah satu jawaban (A, B, C, atau D).'}
                </p>

                {!locked ? (
                  <button
                    type="button"
                    disabled={!selectedKey || submittingAnswer}
                    onClick={() => void handleSubmit()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                  >
                    {submittingAnswer ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Memeriksa...
                      </>
                    ) : (
                      'Kirim Jawaban'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleNext()}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
                  >
                    {lastQuestion ? 'Lihat Hasil' : 'Pertanyaan Berikutnya'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* RESULT VIEW */}
          {!showHistory && phase === 'result' && (
            <div className="mt-6">
              <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)] px-5 py-7 text-center sm:px-8">
                <p className="text-xs font-medium tracking-wide text-[var(--text-muted)]">
                  Hasil Akhir Kuis
                </p>
                <p className="font-display tabular-nums mt-2 text-5xl font-medium tracking-tight text-[var(--text-ink)] sm:text-6xl">
                  {scoreSummary.score}
                  <span className="text-2xl font-normal text-[var(--text-muted)] sm:text-3xl">
                    {' '}
                    / {scoreSummary.maxScore}
                  </span>
                </p>
                <h3 className="font-display mt-4 text-xl font-medium text-[var(--text-ink)] sm:text-2xl">
                  {scoreSummary.evaluationTitle}
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                  {scoreSummary.evaluationMessage}
                </p>

                <div className="mx-auto mt-7 grid max-w-md grid-cols-3 divide-x divide-[var(--border-line)] rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] py-4">
                  <div className="px-2">
                    <p className="tabular-nums font-display text-2xl font-medium text-emerald-700 dark:text-emerald-400">
                      {scoreSummary.correctCount}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">Benar</p>
                  </div>
                  <div className="px-2">
                    <p className="tabular-nums font-display text-2xl font-medium text-rose-700 dark:text-rose-400">
                      {scoreSummary.wrongCount}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">Salah</p>
                  </div>
                  <div className="px-2">
                    <p className="tabular-nums font-display text-2xl font-medium text-[var(--text-ink)]">
                      {scoreSummary.totalQuestions}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">Total Soal</p>
                  </div>
                </div>

                {/* Honest Persistence Status */}
                <div className="mx-auto mt-5 max-w-md text-xs text-[var(--text-muted)]">
                  {savingAttempt && (
                    <p className="inline-flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Menyimpan hasil ke Cloud Firestore...
                    </p>
                  )}
                  {!savingAttempt && savedAttempt?.source === 'firestore' && (
                    <p className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <Cloud className="h-3.5 w-3.5" />
                      Hasil tersimpan di Cloud Firestore ({savedAttempt.attemptId})
                    </p>
                  )}
                  {!savingAttempt && saveError && (
                    <div className="space-y-2">
                      <p className="text-rose-700 dark:text-rose-400">{saveError}</p>
                      <button
                        type="button"
                        onClick={() => void persistAttempt()}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:bg-[var(--bg-muted)]"
                      >
                        Coba Simpan Lagi
                      </button>
                    </div>
                  )}
                  {!savingAttempt &&
                    !saveError &&
                    savedAttempt?.source === 'local' && (
                      <p>
                        Hasil ini disimpan sementara di sesi browser (belum
                        tersimpan di Cloud Firestore).
                      </p>
                    )}
                </div>

                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void startSession(true)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Ulangi Kuis
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenHistory}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] sm:w-auto"
                  >
                    <History className="h-4 w-4" aria-hidden="true" />
                    Lihat Riwayat Hasil
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
