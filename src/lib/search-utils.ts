import type { DictionaryEntry, SearchFilters } from '@/types/dictionary';

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[\u2018\u2019\u02BC\u0060]/g, "'")
    .toLocaleLowerCase('it-IT');
}

export function searchDictionaryEntries(
  entries: DictionaryEntry[],
  query: string,
  filters: SearchFilters,
  isLetterFilter = false
): DictionaryEntry[] {
  if (!query.trim()) return [];
  const normalizedQuery = normalizeSearchText(query.trim());

  return entries.filter(entry => {
    if (filters.category && entry.category !== filters.category) return false;

    const matchFn = isLetterFilter
      ? (text: string) => normalizeSearchText(text).startsWith(normalizedQuery)
      : (text: string) => normalizeSearchText(text).includes(normalizedQuery);

    const matchesDialect = matchFn(entry.dialectWord);
    const matchesItalian = matchFn(entry.italianWord);
    const matchesExamples = isLetterFilter
      ? false
      : entry.examples?.some(example => normalizeSearchText(example).includes(normalizedQuery));
    const matchesDefinition = isLetterFilter
      ? false
      : normalizeSearchText(entry.definition ?? '').includes(normalizedQuery);

    switch (filters.searchDirection) {
      case 'dialect-to-italian':
        return matchesDialect || matchesExamples;
      case 'italian-to-dialect':
        return matchesItalian || matchesDefinition;
      default:
        return matchesDialect || matchesItalian || matchesExamples || matchesDefinition;
    }
  });
}

export function getAvailableSearchLetters(words: string[]): string[] {
  return [...new Set(
    words
      .map(word => normalizeSearchText(word.trim()).match(/^\p{L}/u)?.[0])
      .filter((letter): letter is string => Boolean(letter) && letter !== 'h' && letter !== 'k')
  )].sort((first, second) => first.localeCompare(second, 'it-IT'));
}
