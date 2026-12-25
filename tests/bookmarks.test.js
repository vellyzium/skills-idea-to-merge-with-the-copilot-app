import test from 'node:test';
import assert from 'node:assert/strict';

import {
  formatBookmark,
  normalizeUrl,
  parseStoredBookmarks,
} from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https:// to the same value', () => {
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
  assert.equal(normalizeUrl('https://example.com'), 'https://example.com/');
});

test('returns no normalized URL for an empty or invalid value', () => {
  assert.equal(normalizeUrl(''), null);
  assert.equal(normalizeUrl('not a url'), null);
});

test('recovers from empty stored values', () => {
  assert.deepEqual(parseStoredBookmarks(''), []);
  assert.deepEqual(parseStoredBookmarks(null), []);
});

test('recovers from corrupted stored JSON', () => {
  assert.deepEqual(parseStoredBookmarks('{not-json'), []);
});

test('recovers from legacy and non-array stored values', () => {
  assert.deepEqual(parseStoredBookmarks('{"url":"https://example.com","slug":"mona-abc"}'), []);
  assert.deepEqual(parseStoredBookmarks('https://example.com'), []);
});

test('drops malformed entries and keeps valid bookmark objects', () => {
  const stored = JSON.stringify([
    { url: 'https://example.com', slug: 'mona-7fk2' },
    null,
    { url: 42, slug: 'mona-bad' },
    { url: 'https://example.org', slug: 'not-prefixed' },
  ]);

  assert.deepEqual(parseStoredBookmarks(stored), [
    { url: 'https://example.com/', slug: 'mona-7fk2' },
  ]);
});

test('canonicalizes a scheme-less stored URL', () => {
  const stored = JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2' },
  ]);

  assert.deepEqual(parseStoredBookmarks(stored), [
    { url: 'https://example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
