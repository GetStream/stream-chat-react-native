// The variation selector after an emoji is a combining mark, so it is matched on its own.
const WORD_SEPARATORS = /(?:[^\p{L}\p{M}\p{N}_]|\p{Variation_Selector})+/u;
const CAPTURED_WORD_SEPARATORS = /((?:[^\p{L}\p{M}\p{N}_]|\p{Variation_Selector})+)/u;
// Latin, Greek and Cyrillic accents only, since the vowel signs of other scripts are marks too.
const COMBINING_DIACRITICS = /[\u0300-\u036f]/g;

const foldWord = (word: string) =>
  word.normalize('NFD').replace(COMBINING_DIACRITICS, '').toLocaleLowerCase();

export type HighlightedTextPart = {
  isMatch: boolean;
  text: string;
};

export type GetHighlightedTextOptions = {
  /** The most characters kept before the first match when the start of the text is cut. */
  charsBeforeMatch?: number;
  /**
   * The most words kept before the first match. The words before them are replaced with an ellipsis,
   * so a one line row still shows the match.
   */
  wordsBeforeMatch?: number;
};

/**
 * Splits the text into parts that match a word of the query and parts that do not. Only whole words
 * match, case and accents ignored, which is how the server matches them.
 *
 * @param text The text to split.
 * @param query The searched text.
 * @param options How much of the text to keep before the first match.
 * @returns The parts in order.
 */
export const getHighlightedText = (
  text: string,
  query?: string,
  { charsBeforeMatch, wordsBeforeMatch }: GetHighlightedTextOptions = {},
): HighlightedTextPart[] => {
  const unchanged = [{ isMatch: false, text }];
  if (!text || !query) return unchanged;
  const queryWords = new Set(query.split(WORD_SEPARATORS).filter(Boolean).map(foldWord));
  if (queryWords.size === 0) return unchanged;

  // The separators are captured, so the words sit at even indexes.
  const split = text.split(CAPTURED_WORD_SEPARATORS);
  const isMatch = (part: string, index: number) =>
    index % 2 === 0 && queryWords.has(foldWord(part));
  const firstMatch = split.findIndex(isMatch);
  if (firstMatch === -1) return unchanged;

  const wordCountBeforeMatch = firstMatch / 2 - (split[0] === '' ? 1 : 0);
  let start = 0;
  if (typeof wordsBeforeMatch === 'number' && wordCountBeforeMatch > wordsBeforeMatch) {
    start = firstMatch - 2 * wordsBeforeMatch;
    const getLengthBeforeMatch = () => Array.from(split.slice(start, firstMatch).join('')).length;
    while (
      typeof charsBeforeMatch === 'number' &&
      start < firstMatch &&
      getLengthBeforeMatch() > charsBeforeMatch
    ) {
      start += 2;
    }
  }

  const parts: HighlightedTextPart[] = start > 0 ? [{ isMatch: false, text: '… ' }] : [];
  for (let index = start; index < split.length; index++) {
    const part = split[index];
    if (!part) continue;
    const matches = isMatch(part, index);
    const previous = parts[parts.length - 1];
    if (previous && previous.isMatch === matches) previous.text += part;
    else parts.push({ isMatch: matches, text: part });
  }
  return parts;
};
