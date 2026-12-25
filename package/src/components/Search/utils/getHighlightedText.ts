// The variation selector after an emoji is a combining mark, so it is matched on its own.
const WORD_SEPARATORS = /(?:[^\p{L}\p{M}\p{N}_]|\p{Variation_Selector})+/u;
const CAPTURED_WORD_SEPARATORS = /((?:[^\p{L}\p{M}\p{N}_]|\p{Variation_Selector})+)/u;
// Latin, Greek and Cyrillic accents only, since the vowel signs of other scripts are marks too.
const COMBINING_DIACRITICS = /[\u0300-\u036f]/g;

const foldWord = (word: string) =>
  word.normalize('NFD').replace(COMBINING_DIACRITICS, '').toLocaleLowerCase();

const isCombiningMark = (character: string) => /^\p{M}$/u.test(character);

/**
 * How much of the word a searched word covers when the word starts with it. The whole word counts
 * once its letters are used up, since folding a letter can change its length.
 */
const getMatchedStartLength = (word: string, queryWord: string) => {
  if (!foldWord(word).startsWith(queryWord)) return 0;
  const characters = Array.from(word);
  let count = 0;
  while (
    count < characters.length &&
    foldWord(characters.slice(0, count).join('')).length < queryWord.length
  ) {
    count++;
  }
  while (count < characters.length && isCombiningMark(characters[count])) count++;
  return characters.slice(0, count).join('').length;
};

export type HighlightedTextPart = {
  isMatch: boolean;
  text: string;
};

export type GetHighlightedTextOptions = {
  /** The most characters kept before the first match when the start of the text is cut. */
  charsBeforeMatch?: number;
  /**
   * Whether a word also matches when it only starts with a word of the query, which is how the
   * server finds people and channels. Then only that start is marked.
   */
  matchesWordStart?: boolean;
  /**
   * The most words kept before the first match. The words before them are replaced with an ellipsis,
   * so a one line row still shows the match.
   */
  wordsBeforeMatch?: number;
};

/**
 * Splits the text into parts that match a word of the query and parts that do not, case and accents
 * ignored. Only whole words match by default, which is how the server matches messages.
 *
 * @param text The text to split.
 * @param query The searched text.
 * @param options How much of the text to keep before the first match.
 * @returns The parts in order.
 */
export const getHighlightedText = (
  text: string,
  query?: string,
  { charsBeforeMatch, matchesWordStart, wordsBeforeMatch }: GetHighlightedTextOptions = {},
): HighlightedTextPart[] => {
  const unchanged = [{ isMatch: false, text }];
  if (!text || !query) return unchanged;
  const queryWords = new Set(query.split(WORD_SEPARATORS).filter(Boolean).map(foldWord));
  if (queryWords.size === 0) return unchanged;

  // The separators are captured, so the words sit at even indexes.
  const split = text.split(CAPTURED_WORD_SEPARATORS);
  const getMatchLength = (part: string, index: number) => {
    if (index % 2 !== 0) return 0;
    if (!matchesWordStart) return queryWords.has(foldWord(part)) ? part.length : 0;
    return Math.max(...Array.from(queryWords, (word) => getMatchedStartLength(part, word)));
  };
  const firstMatch = split.findIndex((part, index) => getMatchLength(part, index) > 0);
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
  const addPart = (text: string, isMatch: boolean) => {
    if (!text) return;
    const previous = parts[parts.length - 1];
    if (previous && previous.isMatch === isMatch) previous.text += text;
    else parts.push({ isMatch, text });
  };
  for (let index = start; index < split.length; index++) {
    const part = split[index];
    const matchLength = getMatchLength(part, index);
    addPart(part.slice(0, matchLength), true);
    addPart(part.slice(matchLength), false);
  }
  return parts;
};
