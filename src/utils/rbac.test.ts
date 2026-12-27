import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPostLoginPage,
  isSafeMediaUrl,
  mapFirebaseAuthError,
  slugifyId,
  validateLoginInput,
  validateRegisterInput,
} from './authValidation';
import { blocksToMarkdown, parseMarkdownToBlocks } from './contentParser';

test('validateLoginInput enforces valid email and required password', () => {
  assert.equal(validateLoginInput('', '').valid, false);
  assert.equal(validateLoginInput('not-an-email', 'secret123').valid, false);
  assert.equal(validateLoginInput('user@example.com', '').valid, false);
  assert.equal(validateLoginInput('user@example.com', 'secret123').valid, true);
});

test('validateRegisterInput enforces name, email, password length, and confirmation match', () => {
  assert.equal(validateRegisterInput('A', 'bad', '123', '456').valid, false);
  const mismatch = validateRegisterInput('Budi Santoso', 'budi@example.com', 'rahasia1', 'rahasia2');
  assert.equal(mismatch.valid, false);
  assert.ok(mismatch.errors.confirmPassword);

  const ok = validateRegisterInput('Budi Santoso', 'budi@example.com', 'rahasia1', 'rahasia1');
  assert.equal(ok.valid, true);
});

test('isSafeMediaUrl blocks javascript/data schemes and allows https or root-relative paths', () => {
  assert.equal(isSafeMediaUrl(''), true);
  assert.equal(isSafeMediaUrl('https://example.com/cover.jpg'), true);
  assert.equal(isSafeMediaUrl('/assets/aistudio/img.png'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeMediaUrl('//evil.example/x.js'), false);
});

test('slugifyId and getPostLoginPage produce deterministic safe outputs', () => {
  assert.equal(slugifyId('Dasar Web & HTML5 Modern!'), 'dasar-web-html5-modern');
  assert.equal(getPostLoginPage('ADMIN'), 'admin');
  assert.equal(getPostLoginPage('USER'), 'beranda');
});

test('mapFirebaseAuthError returns Indonesian guidance for common auth codes', () => {
  assert.match(mapFirebaseAuthError({ code: 'auth/invalid-credential' }), /tidak sesuai/i);
  assert.match(mapFirebaseAuthError({ code: 'auth/email-already-in-use' }), /sudah terdaftar/i);
  assert.match(mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }), /Firebase Console/i);
});

test('parseMarkdownToBlocks parses headings, paragraphs, lists, callouts, and code safely', () => {
  const md = [
    '## Pengenalan',
    '',
    'Ini paragraf pertama tentang web modern.',
    '',
    '- Satu',
    '- Dua',
    '',
    '1. Langkah pertama',
    '2. Langkah kedua',
    '',
    '> Catatan penting untuk pembaca.',
    '',
    '```html',
    '<h1>Halo</h1>',
    '```',
  ].join('\n');

  const blocks = parseMarkdownToBlocks(md);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'list');
  assert.equal(blocks[3].type, 'list');
  assert.equal(blocks[4].type, 'callout');
  assert.equal(blocks[5].type, 'code');

  const roundTrip = blocksToMarkdown(blocks);
  assert.match(roundTrip, /## Pengenalan/);
  assert.match(roundTrip, /<h1>Halo<\/h1>/);
});
