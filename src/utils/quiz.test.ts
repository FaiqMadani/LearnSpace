import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/quiz';
import {
  POINTS_PER_CORRECT,
  calculateQuizResult,
  checkQuizAnswer,
  getQuizEvaluation,
  isQuestionAnswered,
} from './quiz';
import { QuizOptionKey } from '../types/learning';

test('quiz contains exactly 5 questions with 4 unique options (A-D) and 1 valid answer', () => {
  assert.equal(QUIZ_QUESTIONS.length, 5);
  const expectedKeys: QuizOptionKey[] = ['A', 'B', 'C', 'D'];

  for (const q of QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.deepEqual(
      q.options.map((opt) => opt.key),
      expectedKeys,
    );
    assert.ok(expectedKeys.includes(q.correctKey));
    assert.ok(q.question.trim().length > 10);
    assert.ok(q.explanation.trim().length > 15);
  }
});

test('checkQuizAnswer awards 20 points for correct answer and 0 for wrong answer', () => {
  assert.equal(POINTS_PER_CORRECT, 20);
  const q = QUIZ_QUESTIONS[0];

  const right = checkQuizAnswer(q, q.correctKey);
  assert.equal(right.isCorrect, true);
  assert.equal(right.pointsEarned, 20);
  assert.equal(right.correctKey, q.correctKey);

  const wrongKey = q.options.find((opt) => opt.key !== q.correctKey)!.key;
  const wrong = checkQuizAnswer(q, wrongKey);
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.pointsEarned, 0);
  assert.equal(wrong.correctKey, q.correctKey);
});

test('isQuestionAnswered locks question only after answer submission', () => {
  const qId = QUIZ_QUESTIONS[0].id;
  assert.equal(isQuestionAnswered({}, qId), false);
  assert.equal(isQuestionAnswered({ [qId]: 'B' }, qId), true);
});

test('calculateQuizResult computes exact score out of 100, correct count, and wrong count', () => {
  const allCorrect: Partial<Record<string, QuizOptionKey>> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctKey;
  }
  const perfect = calculateQuizResult(QUIZ_QUESTIONS, allCorrect);
  assert.equal(perfect.totalQuestions, 5);
  assert.equal(perfect.correctCount, 5);
  assert.equal(perfect.wrongCount, 0);
  assert.equal(perfect.score, 100);
  assert.equal(perfect.maxScore, 100);

  const threeCorrect: Partial<Record<string, QuizOptionKey>> = {};
  QUIZ_QUESTIONS.forEach((q, idx) => {
    threeCorrect[q.id] =
      idx < 3
        ? q.correctKey
        : q.options.find((opt) => opt.key !== q.correctKey)!.key;
  });
  const partial = calculateQuizResult(QUIZ_QUESTIONS, threeCorrect);
  assert.equal(partial.correctCount, 3);
  assert.equal(partial.wrongCount, 2);
  assert.equal(partial.score, 60);
  assert.equal(partial.maxScore, 100);

  const noneCorrect: Partial<Record<string, QuizOptionKey>> = {};
  QUIZ_QUESTIONS.forEach((q) => {
    noneCorrect[q.id] = q.options.find((opt) => opt.key !== q.correctKey)!.key;
  });
  const zero = calculateQuizResult(QUIZ_QUESTIONS, noneCorrect);
  assert.equal(zero.correctCount, 0);
  assert.equal(zero.wrongCount, 5);
  assert.equal(zero.score, 0);
  assert.equal(zero.maxScore, 100);
});

test('getQuizEvaluation returns distinct Indonesian feedback messages across score tiers', () => {
  const t100 = getQuizEvaluation(100, 100);
  const t80 = getQuizEvaluation(80, 100);
  const t60 = getQuizEvaluation(60, 100);
  const t20 = getQuizEvaluation(20, 100);
  const t0 = getQuizEvaluation(0, 100);

  const titles = new Set([t100.title, t80.title, t60.title, t20.title, t0.title]);
  assert.equal(titles.size, 5);
});
