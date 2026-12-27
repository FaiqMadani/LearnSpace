import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { QUIZ_QUESTIONS } from '../data/quiz';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import { QuizOption, QuizOptionKey } from '../types/learning';
import { POINTS_PER_CORRECT } from './quiz';

export const DEFAULT_QUIZ_ID = 'kuis-umum-learnspace';

export const DEFAULT_QUIZ_META = {
  quizId: DEFAULT_QUIZ_ID,
  title: 'Interactive Quiz — Pembelajaran Umum',
  description:
    'Kuis singkat 5 pertanyaan pilihan ganda untuk menguji pemahaman konsep pembelajaran umum sehari-hari.',
  category: 'Pengetahuan Umum',
  materialId: '',
  duration: 10,
  totalQuestions: QUIZ_QUESTIONS.length,
  status: 'published' as const,
  isPublished: true,
};

export interface FirestoreQuizMeta {
  quizId: string;
  title: string;
  description: string;
  category: string;
  materialId?: string;
  duration?: number;
  totalQuestions: number;
  isPublished: boolean;
  createdAt?: string | null;
}

/** Participant-safe question loaded from `questions` collection (NO answer key). */
export interface RemoteQuizQuestion {
  questionId: string;
  quizId: string;
  order: number;
  topic: string;
  questionText: string;
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
  score: number;
}

export interface UnlockedQuestionFeedback {
  questionId: string;
  selectedAnswer: QuizOptionKey;
  correctAnswer: QuizOptionKey;
  explanation: string;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface QuizAttemptRecord {
  attemptId: string;
  quizId: string;
  userId?: string;
  participantName?: string;
  totalScore: number;
  maxScore?: number;
  correctAnswers: number;
  incorrectAnswers: number;
  durationSeconds?: number;
  completedAt: string;
  source: 'firestore' | 'local';
}

export const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeParticipantName(raw: string): string | undefined {
  const trimmed = raw.trim().slice(0, 80);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function generateSafeAttemptId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `att_${Date.now()}_${randomPart}`;
}

export function optionsArrayToMap(
  options: [QuizOption, QuizOption, QuizOption, QuizOption],
): Record<QuizOptionKey, string> {
  return {
    A: options[0].text.slice(0, 240),
    B: options[1].text.slice(0, 240),
    C: options[2].text.slice(0, 240),
    D: options[3].text.slice(0, 240),
  };
}

export function optionsMapToArray(
  optionsMap: Record<QuizOptionKey, string>,
): [QuizOption, QuizOption, QuizOption, QuizOption] {
  return [
    { key: 'A', text: optionsMap.A },
    { key: 'B', text: optionsMap.B },
    { key: 'C', text: optionsMap.C },
    { key: 'D', text: optionsMap.D },
  ];
}

function formatTimestampValue(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export async function seedDefaultQuizToFirestore(): Promise<{
  seeded: boolean;
  quizId: string;
}> {
  const quizRef = doc(db, 'quizzes', DEFAULT_QUIZ_ID);
  const quizPath = `quizzes/${DEFAULT_QUIZ_ID}`;

  let existingSnap;
  try {
    existingSnap = await getDoc(quizRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, quizPath);
  }

  if (existingSnap.exists()) {
    return { seeded: false, quizId: DEFAULT_QUIZ_ID };
  }

  try {
    const batch = writeBatch(db);
    batch.set(quizRef, {
      ...DEFAULT_QUIZ_META,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    QUIZ_QUESTIONS.forEach((q, idx) => {
      const questionRef = doc(db, 'questions', q.id);
      batch.set(questionRef, {
        questionId: q.id,
        quizId: DEFAULT_QUIZ_ID,
        order: idx + 1,
        topic: q.topic.slice(0, 80),
        questionText: q.question.slice(0, 500),
        options: optionsArrayToMap(q.options),
        score: POINTS_PER_CORRECT,
        isPublished: true,
        createdAt: serverTimestamp(),
      });

      const answerRef = doc(db, 'question_answers', q.id);
      batch.set(answerRef, {
        questionId: q.id,
        quizId: DEFAULT_QUIZ_ID,
        correctAnswer: q.correctKey,
        explanation: q.explanation.slice(0, 600),
      });
    });

    await batch.commit();
    return { seeded: true, quizId: DEFAULT_QUIZ_ID };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, quizPath);
  }
}

export async function fetchQuizFromFirestore(
  quizId: string = DEFAULT_QUIZ_ID,
): Promise<{
  meta: FirestoreQuizMeta;
  questions: RemoteQuizQuestion[];
} | null> {
  const quizPath = `quizzes/${quizId}`;
  let quizSnap;
  try {
    quizSnap = await getDoc(doc(db, 'quizzes', quizId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, quizPath);
  }

  if (!quizSnap.exists()) {
    return null;
  }

  const rawMeta = quizSnap.data();
  const meta: FirestoreQuizMeta = {
    quizId: String(rawMeta.quizId ?? quizId),
    title: String(rawMeta.title ?? DEFAULT_QUIZ_META.title),
    description: String(rawMeta.description ?? DEFAULT_QUIZ_META.description),
    category: String(rawMeta.category ?? DEFAULT_QUIZ_META.category),
    materialId: typeof rawMeta.materialId === 'string' ? rawMeta.materialId : undefined,
    duration: Number(rawMeta.duration ?? 10),
    totalQuestions: Number(rawMeta.totalQuestions ?? 5),
    isPublished: Boolean(rawMeta.isPublished),
    createdAt: rawMeta.createdAt ? formatTimestampValue(rawMeta.createdAt) : null,
  };

  const questionsPath = 'questions';
  try {
    const q = query(
      collection(db, questionsPath),
      where('quizId', '==', quizId),
      where('isPublished', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    const questions: RemoteQuizQuestion[] = snap.docs
      .map((d) => {
        const data = d.data();
        const opts = data.options as Partial<Record<QuizOptionKey, unknown>> | undefined;
        if (
          !opts ||
          typeof opts.A !== 'string' ||
          typeof opts.B !== 'string' ||
          typeof opts.C !== 'string' ||
          typeof opts.D !== 'string'
        ) {
          return null;
        }
        return {
          questionId: String(data.questionId ?? d.id),
          quizId: String(data.quizId ?? quizId),
          order: Number(data.order ?? 1),
          topic: String(data.topic ?? 'Umum'),
          questionText: String(data.questionText ?? ''),
          options: optionsMapToArray({
            A: opts.A,
            B: opts.B,
            C: opts.C,
            D: opts.D,
          }),
          score: Number(data.score ?? POINTS_PER_CORRECT),
        };
      })
      .filter((item): item is RemoteQuizQuestion => item !== null && item.questionText.trim().length > 0)
      .sort((a, b) => a.order - b.order);

    if (questions.length === 0) {
      return null;
    }

    return { meta, questions };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, questionsPath);
  }
}

export async function findPublishedQuizByMaterial(
  materialId: string,
): Promise<string | null> {
  try {
    const q = query(
      collection(db, 'quizzes'),
      where('materialId', '==', materialId),
      where('isPublished', '==', true),
      limit(1),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].id;
  } catch {
    return null;
  }
}

export async function submitAnswerAndUnlockFeedback(params: {
  userId: string;
  quizId: string;
  questionId: string;
  selectedAnswer: QuizOptionKey;
  questionScore?: number;
}): Promise<UnlockedQuestionFeedback> {
  const { userId, quizId, questionId, selectedAnswer } = params;
  const weight = params.questionScore && params.questionScore > 0 ? params.questionScore : POINTS_PER_CORRECT;
  const submissionId = `${userId}__${questionId}`;
  const submissionPath = `question_submissions/${submissionId}`;

  try {
    const existingSubmission = await getDoc(doc(db, 'question_submissions', submissionId));
    if (!existingSubmission.exists()) {
      await setDoc(doc(db, 'question_submissions', submissionId), {
        submissionId,
        userId,
        quizId,
        questionId,
        selectedAnswer,
        submittedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, submissionPath);
  }

  const answerPath = `question_answers/${questionId}`;
  try {
    const answerSnap = await getDoc(doc(db, 'question_answers', questionId));
    if (!answerSnap.exists()) {
      throw new Error('Kunci jawaban tidak ditemukan di database.');
    }
    const answerData = answerSnap.data();
    const correctAnswer = answerData.correctAnswer as QuizOptionKey;
    const explanation = String(answerData.explanation ?? '');
    const isCorrect = selectedAnswer === correctAnswer;

    return {
      questionId,
      selectedAnswer,
      correctAnswer,
      explanation,
      isCorrect,
      pointsEarned: isCorrect ? weight : 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, answerPath);
  }
}

export async function saveQuizAttemptToFirestore(params: {
  quizId: string;
  userId: string;
  participantName?: string;
  totalScore: number;
  maxScore?: number;
  correctAnswers: number;
  incorrectAnswers: number;
  durationSeconds?: number;
}): Promise<QuizAttemptRecord> {
  const attemptId = generateSafeAttemptId();
  const attemptPath = `quiz_attempts/${attemptId}`;
  const cleanName = params.participantName
    ? sanitizeParticipantName(params.participantName)
    : undefined;

  const payload: Record<string, unknown> = {
    attemptId,
    quizId: params.quizId,
    userId: params.userId,
    totalScore: Math.round(params.totalScore),
    correctAnswers: Math.round(params.correctAnswers),
    incorrectAnswers: Math.round(params.incorrectAnswers),
    completedAt: serverTimestamp(),
  };
  if (cleanName) payload.participantName = cleanName;
  if (typeof params.maxScore === 'number' && params.maxScore > 0) {
    payload.maxScore = Math.round(params.maxScore);
  }
  if (typeof params.durationSeconds === 'number' && params.durationSeconds >= 0) {
    payload.durationSeconds = Math.round(params.durationSeconds);
  }

  try {
    await setDoc(doc(db, 'quiz_attempts', attemptId), payload);
    return {
      attemptId,
      quizId: params.quizId,
      userId: params.userId,
      participantName: cleanName,
      totalScore: Math.round(params.totalScore),
      maxScore: params.maxScore ? Math.round(params.maxScore) : undefined,
      correctAnswers: Math.round(params.correctAnswers),
      incorrectAnswers: Math.round(params.incorrectAnswers),
      durationSeconds: params.durationSeconds ? Math.round(params.durationSeconds) : undefined,
      completedAt: new Date().toISOString(),
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, attemptPath);
  }
}

export async function fetchUserQuizAttempts(
  userId: string,
  quizId: string = DEFAULT_QUIZ_ID,
): Promise<QuizAttemptRecord[]> {
  const path = 'quiz_attempts';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      where('quizId', '==', quizId),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapAttemptDoc(d.id, d.data(), userId, quizId))
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllUserQuizAttempts(
  userId: string,
): Promise<QuizAttemptRecord[]> {
  const path = 'quiz_attempts';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapAttemptDoc(d.id, d.data(), userId, DEFAULT_QUIZ_ID))
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllQuizAttemptsAdmin(): Promise<QuizAttemptRecord[]> {
  const path = 'quiz_attempts';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapAttemptDoc(d.id, d.data(), '', DEFAULT_QUIZ_ID))
      .sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function mapAttemptDoc(
  id: string,
  data: Record<string, unknown>,
  fallbackUserId: string,
  fallbackQuizId: string,
): QuizAttemptRecord {
  return {
    attemptId: String(data.attemptId ?? id),
    quizId: String(data.quizId ?? fallbackQuizId),
    userId: String(data.userId ?? fallbackUserId),
    participantName:
      typeof data.participantName === 'string' && data.participantName.trim()
        ? data.participantName
        : undefined,
    totalScore: Number(data.totalScore ?? 0),
    maxScore: typeof data.maxScore === 'number' ? data.maxScore : undefined,
    correctAnswers: Number(data.correctAnswers ?? 0),
    incorrectAnswers: Number(data.incorrectAnswers ?? 0),
    durationSeconds:
      typeof data.durationSeconds === 'number' ? data.durationSeconds : undefined,
    completedAt: formatTimestampValue(data.completedAt),
    source: 'firestore',
  };
}
