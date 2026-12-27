import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/quiz';
import {
  SAFE_ID_PATTERN,
  generateSafeAttemptId,
  optionsArrayToMap,
  optionsMapToArray,
  sanitizeParticipantName,
} from './quizRepository';

test('generateSafeAttemptId produces Firestore rule-compliant IDs', () => {
  const id = generateSafeAttemptId();
  assert.ok(id.length >= 1 && id.length <= 128);
  assert.match(id, SAFE_ID_PATTERN);
});

test('sanitizeParticipantName trims whitespace, handles empty, and caps at 80 chars', () => {
  assert.equal(sanitizeParticipantName('   '), undefined);
  assert.equal(sanitizeParticipantName('  Budi Santoso  '), 'Budi Santoso');
  const longName = 'A'.repeat(120);
  const sanitized = sanitizeParticipantName(longName);
  assert.ok(sanitized);
  assert.equal(sanitized.length, 80);
});

test('optionsArrayToMap and optionsMapToArray round-trip A-D options accurately', () => {
  const original = QUIZ_QUESTIONS[0].options;
  const map = optionsArrayToMap(original);
  assert.deepEqual(Object.keys(map), ['A', 'B', 'C', 'D']);
  const restored = optionsMapToArray(map);
  assert.deepEqual(restored, original);
});
