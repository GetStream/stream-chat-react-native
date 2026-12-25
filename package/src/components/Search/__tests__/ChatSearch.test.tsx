import { AccessibilityInfo, BackHandler, FlatList, Keyboard, Text } from 'react-native';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import {
  ChannelSearchSource,
  MessageSearchSource,
  SearchController,
  StreamAPIError,
  UserSearchSource,
} from 'stream-chat';
import type { Channel, StreamChat } from 'stream-chat';

import { OverlayProvider } from '../../../contexts';
import { DEFAULT_CHANNEL_ROW_SETTINGS } from '../../../contexts/channelsContext/channelRowDefaults';
import type { ChannelsContextValue } from '../../../contexts/channelsContext/ChannelsContext';
import {
  ChannelsProvider,
  useChannelsContext,
} from '../../../contexts/channelsContext/ChannelsContext';
import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import { mergeThemes } from '../../../contexts/themeContext/ThemeContext';
import {
  buildSearch,
  buildUser,
  createSearchClient,
  renderSearch,
  settle,
  typeQuery,
} from '../../../mock-builders/search';
import type { ChannelPreviewViewProps } from '../../ChannelPreview/ChannelPreviewView';
import { ChannelPreviewView } from '../../ChannelPreview/ChannelPreviewView';
import { Chat } from '../../Chat/Chat';
import { SearchBar } from '../SearchBar';
import { SearchContent } from '../SearchContent';
import type { SearchSourceResultListProps } from '../SearchResults/SearchSourceResultList';
import { SearchSourceResultList } from '../SearchResults/SearchSourceResultList';
import { SearchResultsAnnouncer } from '../SearchResultsAnnouncer';
import { SearchRoot } from '../SearchRoot';
import * as highlightedText from '../utils/getHighlightedText';

const networkError = () => Object.assign(new Error('Network Error'), { isAxiosError: true });

describe('ChatSearch', () => {
  let client: StreamChat;
  let channels: Channel[];
  let queryChannels: jest.SpyInstance;

  beforeEach(async () => {
    ({ channels, client } = await createSearchClient(['team', 'travel']));
    queryChannels = jest.spyOn(client, 'queryChannelsAndHydrate').mockResolvedValue(channels);
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('keeps the children on screen until text is typed', async () => {
    renderSearch({ client });
    await settle();
    expect(screen.queryByTestId('search-cancel-button')).toBeNull();

    fireEvent(screen.getByTestId('search-bar-input'), 'focus', {});
    expect(screen.getByTestId('search-cancel-button')).toBeTruthy();
    expect(screen.getByText('The channel list')).toBeTruthy();
    expect(screen.queryByTestId('search-results')).toBeNull();

    await typeQuery('team');
    expect(screen.getByTestId('search-results')).toBeTruthy();
    // Hidden from the screen reader, not unmounted.
    expect(screen.queryByText('The channel list')).toBeNull();
    expect(screen.getByText('The channel list', { includeHiddenElements: true })).toBeTruthy();
  });

  it('has the background of the app, so the screen does not show through the bar', async () => {
    renderSearch({ client });
    await settle();
    const { semantics } = mergeThemes({ scheme: 'light' });
    expect(screen.getByTestId('search')).toHaveStyle({
      backgroundColor: semantics.backgroundCoreApp,
    });
  });

  it('shows the typing hint when it has no children', async () => {
    renderSearch({ children: null, client });
    await settle();
    fireEvent(screen.getByTestId('search-bar-input'), 'focus', {});
    expect(screen.getByText('Start typing to search')).toBeTruthy();
  });

  it('searches channels only by default, once per typing pause', async () => {
    const queryUsers = jest.spyOn(client, 'queryUsers');
    const search = jest.spyOn(client, 'search');
    renderSearch({ client });
    await settle();

    const input = screen.getByTestId('search-bar-input');
    fireEvent(input, 'focus', {});
    ['t', 'te', 'tea', 'team'].forEach((text) => fireEvent.changeText(input, text));
    await settle();

    expect(queryChannels).toHaveBeenCalledTimes(1);
    expect(queryChannels.mock.calls[0][0].filter_conditions).toMatchObject({
      name: { $autocomplete: 'team' },
    });
    expect(queryUsers).not.toHaveBeenCalled();
    expect(search).not.toHaveBeenCalled();
    expect(screen.queryByTestId('search-results-header')).toBeNull();
    expect(screen.getAllByTestId('channel-preview-button')).toHaveLength(2);
  });

  it('opens a channel result right away, without a request of its own', async () => {
    const onChannelSelect = jest.fn();
    const ingestChannel = jest.spyOn(client.channelManager, 'ingestChannel');
    const watch = jest.spyOn(channels[1], 'watch');
    renderSearch({ client, onChannelSelect });
    await settle();
    await typeQuery('team');

    fireEvent.press(screen.getAllByTestId('channel-preview-button')[1]);
    expect(onChannelSelect).toHaveBeenCalledTimes(1);
    expect(onChannelSelect.mock.calls[0][0]).toBe(channels[1]);
    expect(ingestChannel).toHaveBeenCalledWith(channels[1]);
    await settle();
    expect(watch).not.toHaveBeenCalled();
  });

  it('opens a channel that is not loaded, and adds it to the lists once it is', async () => {
    const channel = client.channel('messaging', 'unloaded');
    queryChannels.mockResolvedValue([channel]);
    const onChannelSelect = jest.fn();
    const ingestChannel = jest.spyOn(client.channelManager, 'ingestChannel');
    renderSearch({ client, onChannelSelect });
    await settle();
    await typeQuery('team');

    fireEvent.press(screen.getByTestId('channel-preview-button'));
    expect(onChannelSelect.mock.calls[0][0]).toBe(channel);
    expect(ingestChannel).not.toHaveBeenCalled();

    act(() => {
      channel.initialized = true;
    });
    expect(ingestChannel).toHaveBeenCalledTimes(1);
    expect(ingestChannel).toHaveBeenCalledWith(channel);
    act(() => {
      channel.initialized = false;
      channel.initialized = true;
    });
    expect(ingestChannel).toHaveBeenCalledTimes(1);
  });

  it('gives custom rows and their parts the channels context', async () => {
    const onChannelSelect = jest.fn();
    const seenByPart = jest.fn();
    const Title = () => {
      seenByPart(useChannelsContext());
      return null;
    };
    const Row = (props: ChannelPreviewViewProps) => {
      const { onSelect } = useChannelsContext();
      return (
        <>
          <ChannelPreviewView {...props} />
          <Text onPress={() => onSelect?.(props.channel)}>{`Open ${props.channel.id}`}</Text>
        </>
      );
    };
    renderSearch({
      client,
      onChannelSelect,
      overrides: { ChannelPreview: Row, ChannelPreviewTitle: Title },
    });
    await settle();
    await typeQuery('team');

    expect(seenByPart).toHaveBeenCalledWith({
      ...DEFAULT_CHANNEL_ROW_SETTINGS,
      onSelect: expect.any(Function),
      swipeActionsEnabled: false,
    });
    fireEvent.press(screen.getByText(`Open ${channels[1].id}`));
    expect(onChannelSelect.mock.calls[0][0]).toBe(channels[1]);
  });

  it('uses the settings of search for its rows inside a channel list', async () => {
    const onListSelect = jest.fn();
    const onChannelSelect = jest.fn();
    render(
      <ChannelsProvider value={{ onSelect: onListSelect } as unknown as ChannelsContextValue}>
        {buildSearch({ client, onChannelSelect })}
      </ChannelsProvider>,
    );
    await settle();
    await typeQuery('team');

    fireEvent.press(screen.getAllByTestId('channel-preview-button')[0]);
    expect(onChannelSelect.mock.calls[0][0]).toBe(channels[0]);
    expect(onListSelect).not.toHaveBeenCalled();
  });

  it('stays in search when the text is cleared and leaves it on Cancel', async () => {
    renderSearch({ client });
    await settle();
    await typeQuery('team');

    fireEvent.press(screen.getByTestId('search-clear-button'));
    expect(screen.getByTestId('search-bar-input').props.value).toBe('');
    expect(screen.queryByTestId('search-results')).toBeNull();
    expect(screen.getByText('The channel list')).toBeTruthy();
    expect(screen.getByTestId('search-cancel-button')).toBeTruthy();

    await typeQuery('team');
    fireEvent.press(screen.getByTestId('search-cancel-button'));
    expect(screen.queryByTestId('search-results')).toBeNull();
    expect(screen.queryByTestId('search-cancel-button')).toBeNull();
    expect(screen.getByTestId('search-bar-input').props.value).toBe('');
  });

  it('clears the text while a search runs and ignores its late answer', async () => {
    let answer: (found: Channel[]) => void = () => undefined;
    queryChannels.mockImplementation(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    expect(queryChannels).toHaveBeenCalledTimes(1);

    // `fireEvent` presses a disabled gesture handler button too, so this is checked on its own.
    expect(screen.getByTestId('search-clear-button').props.enabled).toBe(true);
    fireEvent.press(screen.getByTestId('search-clear-button'));
    expect(screen.getByTestId('search-bar-input').props.value).toBe('');
    expect(screen.queryByTestId('search-results')).toBeNull();

    answer(channels);
    await settle();
    expect(screen.queryByTestId('search-results')).toBeNull();
    expect(screen.queryByTestId('channel-preview-button')).toBeNull();
    expect(screen.getByText('The channel list')).toBeTruthy();
  });

  it('shows the results of a new text while the retry of the old one still runs', async () => {
    queryChannels.mockRejectedValueOnce(networkError());
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    queryChannels.mockImplementationOnce(() => new Promise(() => undefined));
    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(screen.getByText("Couldn't load results")).toBeTruthy();

    await typeQuery('travel');
    expect(screen.queryByText("Couldn't load results")).toBeNull();
    expect(screen.getAllByTestId('channel-preview-button')).toHaveLength(2);
  });

  it('shows the empty state when nothing was found', async () => {
    queryChannels.mockResolvedValue([]);
    renderSearch({ client });
    await settle();
    await typeQuery('nothing');
    expect(screen.getByText('No results found')).toBeTruthy();
  });

  it('retries a failed search', async () => {
    queryChannels.mockRejectedValueOnce(networkError());
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    expect(screen.getByText("Couldn't load results")).toBeTruthy();

    fireEvent.press(screen.getByText('Try again'));
    await settle();
    expect(queryChannels).toHaveBeenCalledTimes(2);
    expect(screen.getAllByTestId('channel-preview-button')).toHaveLength(2);
  });

  it('offers no retry for an error that a retry cannot fix', async () => {
    queryChannels.mockRejectedValue(
      new StreamAPIError('Not allowed', { code: 17, response: {} as never, status: 403 }),
    );
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    expect(screen.getByText("Couldn't load results")).toBeTruthy();
    expect(screen.queryByText('Try again')).toBeNull();
  });

  it('switches between sources with the filter buttons', async () => {
    const queryUsers = jest
      .spyOn(client, 'queryUsers')
      .mockResolvedValue({ users: [buildUser('sam', 'Sam')] } as never);
    const searchController = new SearchController({
      client,
      sources: [
        new ChannelSearchSource(client),
        new UserSearchSource(client),
        new MessageSearchSource(client),
      ],
    });
    renderSearch({ client, searchController });
    await settle();
    await typeQuery('sam');
    expect(queryUsers).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('People'));
    await settle();
    expect(queryUsers).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('search-section-user-item').props.accessibilityLabel).toBe(
      'Sam, @Sam',
    );
    expect(screen.queryByTestId('channel-preview-button')).toBeNull();
  });

  it('keeps the results until the new ones arrive', async () => {
    const renderRow = jest.fn();
    const Row = ({ channel }: ChannelPreviewViewProps) => {
      renderRow();
      return <Text testID='row'>{channel.id}</Text>;
    };
    const renderResults = jest.fn();
    const Results = (props: SearchSourceResultListProps) => {
      renderResults();
      return <SearchSourceResultList {...props} />;
    };
    renderSearch({
      client,
      overrides: { ChannelPreview: Row, SearchSourceResultList: Results },
    });
    await settle();
    await typeQuery('team');
    expect(screen.getAllByTestId('row')).toHaveLength(2);

    let answer: (found: Channel[]) => void = () => undefined;
    queryChannels.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    renderRow.mockClear();
    renderResults.mockClear();
    for (const text of ['teams', 'teams ', 'teams o']) {
      fireEvent.changeText(screen.getByTestId('search-bar-input'), text);
      expect(screen.getAllByTestId('row')).toHaveLength(2);
      await settle(200);
      expect(screen.getAllByTestId('row')).toHaveLength(2);
    }
    expect(renderRow).not.toHaveBeenCalled();
    expect(renderResults).not.toHaveBeenCalled();
    expect(queryChannels).toHaveBeenCalledTimes(1);

    await settle();
    expect(queryChannels).toHaveBeenCalledTimes(2);
    expect(screen.getAllByTestId('row')).toHaveLength(2);
    expect(
      screen.queryByTestId('search-section-skeleton', { includeHiddenElements: true }),
    ).toBeNull();
    expect(renderRow).not.toHaveBeenCalled();

    answer([channels[0]]);
    await settle();
    expect(screen.getAllByTestId('row')).toHaveLength(1);
  });

  it('shows loading only when there is nothing to keep', async () => {
    queryChannels.mockImplementation(() => new Promise(() => undefined));
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    expect(
      screen.getByTestId('search-section-skeleton', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it('does not load more of the old results while the new ones load', async () => {
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    let answer: (found: Channel[]) => void = () => undefined;
    queryChannels.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    await typeQuery('teams');
    fireEvent(screen.getByTestId('search-result-list'), 'onEndReached');
    await settle();
    expect(queryChannels).toHaveBeenCalledTimes(2);

    answer([channels[0]]);
    await settle();
    expect(screen.getAllByTestId('channel-preview-button')).toHaveLength(1);
  });

  it('shows the new results from the top', async () => {
    const scrollToOffset = jest
      .spyOn(FlatList.prototype, 'scrollToOffset')
      .mockImplementation(() => undefined);
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    fireEvent.scroll(screen.getByTestId('search-result-list'), {
      nativeEvent: {
        contentOffset: { x: 0, y: 200 },
        contentSize: { height: 5000, width: 400 },
        layoutMeasurement: { height: 600, width: 400 },
      },
    });
    expect(scrollToOffset).not.toHaveBeenCalled();

    queryChannels.mockResolvedValue([channels[0]]);
    await typeQuery('teams');
    expect(scrollToOffset).toHaveBeenCalledTimes(1);
    expect(scrollToOffset).toHaveBeenCalledWith({ animated: false, offset: 0 });
  });

  it('keeps the empty state until the new results arrive', async () => {
    queryChannels.mockResolvedValue([]);
    renderSearch({ client });
    await settle();
    await typeQuery('nothing');
    fireEvent.changeText(screen.getByTestId('search-bar-input'), 'nothing here');
    await settle(100);
    expect(screen.getByText('No results found')).toBeTruthy();
    queryChannels.mockImplementation(() => new Promise(() => undefined));
    await settle();
    expect(queryChannels).toHaveBeenCalledTimes(2);
    expect(screen.getByText('No results found')).toBeTruthy();
  });

  it('keeps the highlight of the shown results while typing', async () => {
    jest
      .spyOn(client, 'queryUsers')
      .mockResolvedValue({ users: [buildUser('sam', 'Sam')] } as never);
    const renderHighlight = jest.spyOn(highlightedText, 'getHighlightedText');
    const searchController = new SearchController({
      client,
      sources: [new UserSearchSource(client)],
    });
    renderSearch({ client, searchController });
    await settle();
    await typeQuery('sam');
    renderHighlight.mockClear();
    fireEvent.changeText(screen.getByTestId('search-bar-input'), 'samantha');
    await settle(100);
    expect(screen.getAllByText('Sam')).toHaveLength(2);
    expect(renderHighlight).not.toHaveBeenCalled();
  });

  it('searches again for a filter whose results are of an older text', async () => {
    jest
      .spyOn(client, 'queryUsers')
      .mockResolvedValue({ users: [buildUser('sam', 'Sam')] } as never);
    const searchController = new SearchController({
      client,
      sources: [new ChannelSearchSource(client), new UserSearchSource(client)],
    });
    renderSearch({ client, searchController });
    await settle();
    await typeQuery('team');
    fireEvent.press(screen.getByTestId('search-source-filter-users'));
    await settle();
    await typeQuery('sam');
    expect(queryChannels).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByTestId('search-source-filter-channels'));
    await settle();
    expect(queryChannels).toHaveBeenCalledTimes(2);
    expect(queryChannels.mock.calls[1][0].filter_conditions).toMatchObject({
      name: { $autocomplete: 'sam' },
    });
    expect(screen.getAllByTestId('channel-preview-button')).toHaveLength(2);

    fireEvent.press(screen.getByTestId('search-source-filter-users'));
    await settle();
    expect(client.queryUsers).toHaveBeenCalledTimes(2);
  });

  it('takes the props of the field from a SearchBar override', async () => {
    const overrides = {
      SearchBar: () => (
        <SearchBar disabled inputProps={{ maxLength: 10 }} placeholder='Find a chat' />
      ),
    };
    renderSearch({ client, overrides });
    await settle();
    expect(screen.getByTestId('search-bar-input').props).toMatchObject({
      editable: false,
      maxLength: 10,
      placeholder: 'Find a chat',
    });
  });

  it('works in a layout of its own, with the snackbars inside the content', async () => {
    const onChannelSelect = jest.fn();
    render(
      <WithComponents overrides={{ NotificationList: () => <Text>snackbars</Text> }}>
        <OverlayProvider>
          <Chat client={client}>
            <SearchRoot onChannelSelect={onChannelSelect}>
              <SearchContent>
                <Text>The channel list</Text>
              </SearchContent>
              <Text>My toolbar</Text>
              <SearchBar />
            </SearchRoot>
          </Chat>
        </OverlayProvider>
      </WithComponents>,
    );
    await settle();
    expect(screen.queryByText('snackbars')).toBeNull();

    await typeQuery('team');
    const content = within(screen.getByTestId('search-content'));
    expect(content.getByText('snackbars')).toBeTruthy();
    expect(content.queryByTestId('search-bar')).toBeNull();
    expect(screen.queryByText('The channel list')).toBeNull();
    fireEvent.press(content.getAllByTestId('channel-preview-button')[1]);
    expect(onChannelSelect.mock.calls[0][0]).toBe(channels[1]);

    fireEvent.press(screen.getByTestId('search-cancel-button'));
    expect(screen.queryByTestId('search-results')).toBeNull();
    expect(screen.queryByText('snackbars')).toBeNull();
    expect(screen.getByText('The channel list')).toBeTruthy();
  });

  it('leaves search with the Android back button only when asked to', async () => {
    const remove = jest.fn();
    const addEventListener = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockReturnValue({ remove } as never);
    const { unmount } = renderSearch({ client });
    await settle();
    addEventListener.mockClear();
    await typeQuery('team');
    expect(addEventListener).not.toHaveBeenCalled();
    unmount();

    renderSearch({ client, handleHardwareBackPress: true });
    await settle();
    addEventListener.mockClear();
    await typeQuery('team');
    expect(addEventListener).toHaveBeenCalledTimes(1);
    remove.mockClear();
    act(() => {
      expect(addEventListener.mock.calls[0][1](undefined as never)).toBe(true);
    });
    expect(screen.queryByTestId('search-cancel-button')).toBeNull();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('tells a screen reader the result count without rendering the results again', async () => {
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => undefined);
    const renderHeader = jest.fn(() => null);
    renderSearch({
      accessibility: { enabled: true },
      client,
      overrides: { SearchResultsHeader: renderHeader },
    });
    await settle();
    await typeQuery('team');
    await settle(1000);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('Channels, 2 results. All results loaded');

    renderHeader.mockClear();
    queryChannels.mockResolvedValue([channels[0]]);
    await typeQuery('travel');
    await settle(1000);
    expect(announce).toHaveBeenCalledTimes(2);
    expect(announce).toHaveBeenLastCalledWith('Channels, 1 result. All results loaded');
    expect(renderHeader).not.toHaveBeenCalled();
  });

  it('tells a screen reader the same outcome again for a new search and for a retry', async () => {
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => undefined);
    announce.mockClear();
    const announced = () => announce.mock.calls.splice(0).map(([message]) => message);
    renderSearch({ accessibility: { enabled: true }, client });
    await settle();
    queryChannels.mockResolvedValue([]);
    for (const text of ['one', 'two']) {
      await typeQuery(text);
      await settle(1000);
      expect(announced()).toEqual(['No search results found']);
    }

    queryChannels.mockRejectedValue(networkError());
    await typeQuery('three');
    await settle(1000);
    const [failure, ...others] = announced();
    expect(failure).toMatch(/^Couldn't load/);
    expect(others).toEqual([]);
    fireEvent.press(screen.getByText('Try again'));
    await settle(1000);
    expect(announced()).toEqual([failure]);
  });

  it('tells a screen reader nothing about the last results while a slow search runs', async () => {
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => undefined);
    announce.mockClear();
    const announced = () => announce.mock.calls.splice(0).map(([message]) => message);
    renderSearch({ accessibility: { enabled: true }, client });
    await settle();
    for (const [text, results, announcement] of [
      ['one', [], 'No search results found'],
      ['two', channels, 'Channels, 2 results. All results loaded'],
      ['three', [channels[0]], 'Channels, 1 result. All results loaded'],
      ['four', [], 'No search results found'],
    ] as const) {
      queryChannels.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(results), 2000)),
      );
      await typeQuery(text);
      await settle(1000);
      expect(announced()).toEqual([]);
      await settle(1000);
      await settle();
      expect(announced()).toEqual([announcement]);
    }
  });

  it('has no announcer while accessibility is off', async () => {
    renderSearch({ client });
    await settle();
    await typeQuery('team');
    expect(screen.getByTestId('search-results')).toBeTruthy();
    expect(screen.UNSAFE_queryByType(SearchResultsAnnouncer)).toBeNull();
  });

  it('leaves the keyboard to an app that sets its own dismiss mode', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    const onScrollBeginDrag = jest.fn();
    const overrides = {
      SearchSourceResultList: () => (
        <SearchSourceResultList
          additionalFlatListProps={{ keyboardDismissMode: 'none', onScrollBeginDrag }}
        />
      ),
    };
    renderSearch({ client, overrides });
    await settle();
    await typeQuery('team');
    dismiss.mockClear();
    fireEvent(screen.getByTestId('search-result-list'), 'scrollBeginDrag', {});
    expect(onScrollBeginDrag).toHaveBeenCalledTimes(1);
    expect(dismiss).not.toHaveBeenCalled();
  });

  it('draws the overrides of the bar, the rows and the empty state', async () => {
    const overrides = {
      ChannelSearchResultItem: ({ item }: { item: Channel }) => <Text>{`custom ${item.id}`}</Text>,
      SearchSourceResultsEmpty: () => <Text>custom empty</Text>,
    };
    renderSearch({ client, overrides });
    await settle();
    await typeQuery('team');
    expect(screen.getByText('custom team')).toBeTruthy();

    queryChannels.mockResolvedValue([]);
    await typeQuery('nothing');
    await waitFor(() => expect(screen.getByText('custom empty')).toBeTruthy());
  });
});
