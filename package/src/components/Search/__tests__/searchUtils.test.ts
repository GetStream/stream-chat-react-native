import type { SearchSource } from 'stream-chat';

import { getSearchResultKey } from '../utils/getSearchResultKey';
import { getMaxQueryLength, limitQuery } from '../utils/queryLength';
import { runFirstPageQueryAgain } from '../utils/runSearchSourceQuery';

const source = (overrides: Partial<SearchSource>) =>
  ({ isActive: true, ...overrides }) as SearchSource;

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
