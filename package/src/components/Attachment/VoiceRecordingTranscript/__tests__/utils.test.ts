import { TRANSCRIPT_CHARACTER_LIMIT, truncateTranscript } from '../utils';

describe('truncateTranscript', () => {
  it('keeps a transcript within the limit, trimmed', () => {
    expect(truncateTranscript('  Quick update on the brief.  ')).toEqual({
      isTruncated: false,
      text: 'Quick update on the brief.',
    });
    const atLimit = 'a'.repeat(TRANSCRIPT_CHARACTER_LIMIT);
    expect(truncateTranscript(atLimit)).toEqual({ isTruncated: false, text: atLimit });
  });

  it('cuts a longer transcript at the last whole word and ends it with an ellipsis', () => {
    // the limit falls inside "jumps"
    expect(truncateTranscript('The quick brown fox jumps', 22)).toEqual({
      isTruncated: true,
      text: 'The quick brown fox…',
    });
  });

  it('keeps the word that ends exactly at the limit', () => {
    expect(truncateTranscript('The quick brown fox jumps', 19)).toEqual({
      isTruncated: true,
      text: 'The quick brown fox…',
    });
  });

  it('drops the space before the ellipsis', () => {
    expect(truncateTranscript('The quick brown fox jumps', 20)).toEqual({
      isTruncated: true,
      text: 'The quick brown fox…',
    });
  });

  it('cuts a single word longer than the limit at the limit', () => {
    expect(truncateTranscript('Supercalifragilistic', 5)).toEqual({
      isTruncated: true,
      text: 'Super…',
    });
  });

  it('uses 400 characters by default', () => {
    const words = Array.from({ length: 100 }, (_, i) => `word${i}`).join(' ');
    const { isTruncated, text } = truncateTranscript(words);
    expect(isTruncated).toBe(true);
    expect(text.length).toBeLessThanOrEqual(TRANSCRIPT_CHARACTER_LIMIT + 1);
    expect(words.startsWith(text.slice(0, -1))).toBe(true);
    expect(text.endsWith(' …')).toBe(false);
  });
});
