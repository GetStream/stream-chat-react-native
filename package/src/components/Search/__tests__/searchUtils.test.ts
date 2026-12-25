import type { ChannelResponse, SearchSource } from 'stream-chat';

import { getDirectChatUser, getResponseMemberCount } from '../utils/channelResponse';
import type { GetHighlightedTextOptions } from '../utils/getHighlightedText';
import { getHighlightedText } from '../utils/getHighlightedText';
import { getSearchResultKey } from '../utils/getSearchResultKey';
import { getMaxQueryLength, limitQuery } from '../utils/queryLength';
import { runFirstPageQueryAgain } from '../utils/runSearchSourceQuery';

const matches = (text: string, query: string, options?: GetHighlightedTextOptions) =>
  getHighlightedText(text, query, options)
    .filter(({ isMatch }) => isMatch)
    .map((part) => part.text);

const source = (overrides: Partial<SearchSource>) =>
  ({ isActive: true, ...overrides }) as SearchSource;

describe('getHighlightedText', () => {
  it('matches whole words only, ignoring case and accents', () => {
    expect(matches('Send TEST to the tester', 'test')).toEqual(['TEST']);
    expect(matches('Un café crème', 'cafe')).toEqual(['café']);
    expect(matches('Ping me, Mateo!', 'mateo ping')).toEqual(['Ping', 'Mateo']);
  });

  it('marks only the start of a word that starts with the query when asked to', () => {
    const options = { matchesWordStart: true };
    expect(matches("Mateo's Farewell", 'mat', options)).toEqual(['Mat']);
    expect(matches('@mateo.ruiz', 'mateo ru', options)).toEqual(['mateo', 'ru']);
    expect(matches('Mateo Alvarez', 'ma mate', options)).toEqual(['Mate']);
    expect(matches('Alvarez', 'varez', options)).toEqual([]);
    expect(matches('Mateo', 'mateos', options)).toEqual([]);
    expect(matches('Mateo', 'mat')).toEqual([]);
  });

  it('keeps an accent with its letter when only the start of a word is marked', () => {
    const options = { matchesWordStart: true };
    expect(matches('José Ruiz', 'jose', options)).toEqual(['José']);
    expect(matches('Josélito'.normalize('NFD'), 'jose', options)).toEqual([
      'José'.normalize('NFD'),
    ]);
    const parts = getHighlightedText('Élodie and Eli', 'el', options);
    expect(parts.map(({ text }) => text).join('')).toBe('Élodie and Eli');
    expect(parts.filter(({ isMatch }) => isMatch).map(({ text }) => text)).toEqual(['Él', 'El']);
  });

  it('keeps the text in order when it is split', () => {
    const parts = getHighlightedText('the test and the test', 'test');
    expect(parts.map(({ text }) => text).join('')).toBe('the test and the test');
    expect(parts.filter(({ isMatch }) => isMatch)).toHaveLength(2);
  });

  it('cuts the start so the first match stays in a one line row', () => {
    const parts = getHighlightedText('one two three four match end', 'match', {
      wordsBeforeMatch: 2,
    });
    expect(parts.map(({ text }) => text).join('')).toBe('… three four match end');
  });

  it('keeps fewer words when they are too long', () => {
    const parts = getHighlightedText('one extraordinary incomprehensibilities match', 'match', {
      charsBeforeMatch: 18,
      wordsBeforeMatch: 2,
    });
    expect(parts.map(({ text }) => text).join('')).toBe('… match');
  });

  it('returns the text unchanged without a match', () => {
    expect(getHighlightedText('hello', '')).toEqual([{ isMatch: false, text: 'hello' }]);
    expect(getHighlightedText('hello', '!?')).toEqual([{ isMatch: false, text: 'hello' }]);
    expect(getHighlightedText('hello', 'bye')).toEqual([{ isMatch: false, text: 'hello' }]);
  });
});

describe('query length', () => {
  it('uses the smallest limit of the active sources', () => {
    expect(
      getMaxQueryLength([
        source({ maxQueryLength: 80 }),
        source({ maxQueryLength: 40 }),
        source({ isActive: false, maxQueryLength: 10 }),
        source({}),
      ]),
    ).toBe(40);
    expect(getMaxQueryLength([source({})])).toBeUndefined();
  });

  it('counts an emoji as one character and never splits it', () => {
    expect(limitQuery('😀😀😀', 2)).toBe('😀😀');
    expect(limitQuery('😀😀', 2)).toBe('😀😀');
    expect(limitQuery('long text', undefined)).toBe('long text');
  });
});

describe('getSearchResultKey', () => {
  it('tells apart messages of one channel and channels that share an id', () => {
    expect(getSearchResultKey({ cid: 'messaging:a', id: '1' }, 0)).not.toBe(
      getSearchResultKey({ cid: 'messaging:a', id: '2' }, 0),
    );
    expect(getSearchResultKey({ cid: 'messaging:a', id: 'a' }, 0)).not.toBe(
      getSearchResultKey({ cid: 'team:a', id: 'a' }, 0),
    );
    expect(getSearchResultKey({}, 3)).toBe('3');
  });
});

describe('channel results', () => {
  const channel = (memberIds: string[], memberCount?: number) =>
    ({
      cid: 'messaging:a',
      member_count: memberCount,
      members: memberIds.map((id) => ({ user: { id }, user_id: id })),
    }) as unknown as ChannelResponse;

  it('finds the other user of a direct chat only', () => {
    expect(getDirectChatUser(channel(['me', 'sam'], 2), 'me')?.id).toBe('sam');
    expect(getDirectChatUser(channel(['me', 'sam'], 12), 'me')).toBeUndefined();
    expect(getDirectChatUser(channel(['me'], 1), 'me')).toBeUndefined();
  });

  it('counts the members that came along when the count is missing', () => {
    expect(getResponseMemberCount(channel(['me', 'sam', 'kim']))).toBe(3);
  });
});

describe('runFirstPageQueryAgain', () => {
  it('skips the typing pause when the source can', async () => {
    const executeQuery = jest.fn();
    const search = jest.fn();
    await runFirstPageQueryAgain(
      source({ executeQuery, search, searchQuery: 'abc' } as unknown as SearchSource),
    );
    expect(executeQuery).toHaveBeenCalledWith('abc');
    expect(search).not.toHaveBeenCalled();
  });

  it('searches a custom source that has no immediate query', async () => {
    const search = jest.fn();
    await runFirstPageQueryAgain(source({ search, searchQuery: 'abc' } as unknown as SearchSource));
    expect(search).toHaveBeenCalledWith('abc');
  });
});
