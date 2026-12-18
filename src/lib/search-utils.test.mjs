import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAvailableSearchLetters,
  normalizeSearchText,
  searchDictionaryEntries,
} from './search-utils.ts';

test('normalizes accents and apostrophe variants for searches', () => {
  assert.equal(normalizeSearchText('abadàr'), 'abadar');
  assert.equal(normalizeSearchText('S’CÈT'), "s'cet");
  assert.equal(normalizeSearchText("s'cet"), normalizeSearchText('S’CÈT'));
});

test('returns only letters that begin an available word', () => {
  assert.deepEqual(
    getAvailableSearchLetters(['abadàr', 'Abito', 'S’CÈT', 'città', 'Hotel', 'Kasa', '  ', '123']),
    ['a', 'c', 's']
  );
});

test('searches without accents and accepts apostrophe variants', () => {
  const entries = [
    { dialectWord: 'abadàr', italianWord: 'osare', category: 'verbo' },
    { dialectWord: 'S’CÈT', italianWord: 'asciutto', category: 'aggettivo' },
  ];

  assert.deepEqual(
    searchDictionaryEntries(entries, 'abadar', { searchDirection: 'both' }),
    [entries[0]]
  );
  assert.deepEqual(
    searchDictionaryEntries(entries, "s'cet", { searchDirection: 'both' }),
    [entries[1]]
  );
});

test('applies category and letter filters to dictionary entries', () => {
  const entries = [
    { dialectWord: 'abadàr', italianWord: 'osare', category: 'verbo' },
    { dialectWord: 'bèl', italianWord: 'bello', category: 'aggettivo' },
    { dialectWord: 'albergo', italianWord: 'casa', category: 'sostantivo' },
  ];

  assert.deepEqual(
    searchDictionaryEntries(
      entries,
      'a',
      { searchDirection: 'both', category: 'verbo' },
      true
    ),
    [entries[0]]
  );
  assert.deepEqual(
    searchDictionaryEntries(entries, 'b', { searchDirection: 'italian-to-dialect' }, true),
    [entries[1]]
  );
  assert.deepEqual(
    searchDictionaryEntries(entries, 'el', { searchDirection: 'both' }, true),
    []
  );
  assert.deepEqual(
    searchDictionaryEntries(entries, 'c', { searchDirection: 'both' }, true),
    []
  );
  assert.deepEqual(
    searchDictionaryEntries(entries, 'c', { searchDirection: 'italian-to-dialect' }, true),
    []
  );
});

test('letter filter returns dialect words beginning with the selected letter only', () => {
  const entries = [
    { dialectWord: 'cagnina', italianWord: 'cagnolina', category: 'sostantivo' },
    { dialectWord: 'casa', italianWord: 'dimora', category: 'sostantivo' },
    { dialectWord: 'albergo', italianWord: 'casa', category: 'sostantivo' },
  ];

  assert.deepEqual(
    searchDictionaryEntries(entries, 'c', { searchDirection: 'both' }, true),
    entries.slice(0, 2)
  );
});
