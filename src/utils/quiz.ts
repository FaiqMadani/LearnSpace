import {
  QuizCheckResult,
  QuizOptionKey,
  QuizQuestion,
  QuizResultSummary,
} from '../types/learning';

export const POINTS_PER_CORRECT = 20;

export function checkQuizAnswer(
  question: QuizQuestion,
  selectedKey: QuizOptionKey,
): QuizCheckResult {
  const isCorrect = selectedKey === question.correctKey;
  return {
    isCorrect,
    pointsEarned: isCorrect ? POINTS_PER_CORRECT : 0,
    correctKey: question.correctKey,
  };
}

export function isQuestionAnswered(
  submittedAnswers: Partial<Record<string, QuizOptionKey>>,
  questionId: string,
): boolean {
  return submittedAnswers[questionId] !== undefined;
}

export function getQuizEvaluation(
  score: number,
  maxScore: number,
): { title: string; message: string } {
  const ratio = maxScore > 0 ? score / maxScore : 0;

  if (ratio === 1) {
    return {
      title: 'Sempurna! Penguasaan Materi Sangat Baik',
      message:
        'Semua pertanyaan berhasil Anda jawab dengan tepat. Pertahankan kebiasaan belajar dan berpikir kritis Anda.',
    };
  }
  if (ratio >= 0.8) {
    return {
      title: 'Bagus Sekali! Pemahaman Anda Kuat',
      message:
        'Anda sudah memahami sebagian besar konsep penting. Tinjau kembali satu soal yang terlewat agar semakin mantap.',
    };
  }
  if (ratio >= 0.6) {
    return {
      title: 'Cukup Baik! Terus Tingkatkan',
      message:
        'Dasar pemahaman Anda sudah terbentuk dengan baik. Coba baca kembali penjelasan dan ulangi kuis untuk hasil maksimal.',
    };
  }
  if (ratio > 0) {
    return {
      title: 'Perlu Mengulas Materi Kembali',
      message:
        'Jangan khawatir, masih ada ruang untuk berkembang. Pelajari lagi penjelasan tiap soal lalu coba kerjakan ulang kuis ini.',
    };
  }
  return {
    title: 'Jangan Menyerah! Coba Pelajari Lagi',
    message:
      'Setiap kesalahan adalah bagian dari proses belajar. Baca kembali ringkasan materi dan mulai ulang kuis kapan saja.',
  };
}

export function calculateQuizResult(
  questions: QuizQuestion[],
  submittedAnswers: Partial<Record<string, QuizOptionKey>>,
): QuizResultSummary {
  const totalQuestions = questions.length;
  const maxScore = totalQuestions * POINTS_PER_CORRECT;

  let correctCount = 0;
  for (const question of questions) {
    const chosen = submittedAnswers[question.id];
    if (chosen && chosen === question.correctKey) {
      correctCount += 1;
    }
  }

  const wrongCount = totalQuestions - correctCount;
  const score = correctCount * POINTS_PER_CORRECT;
  const { title, message } = getQuizEvaluation(score, maxScore);

  return {
    totalQuestions,
    correctCount,
    wrongCount,
    score,
    maxScore,
    evaluationTitle: title,
    evaluationMessage: message,
  };
}
