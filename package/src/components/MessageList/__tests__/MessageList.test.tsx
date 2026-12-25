import type React from 'react';
import { useEffect } from 'react';

import { FlatList, StyleSheet } from 'react-native';

import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react-native';
import type { LocalMessage, StreamChat as StreamChatClient, UserResponse } from 'stream-chat';

import { msToNs, Thread } from 'stream-chat';

import { WithAnimations } from '../../../contexts/animationsContext/AnimationsContext';
import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import { useMessageComposerAPIContext } from '../../../contexts/messageComposerContext/MessageComposerAPIContext';
import { useMessageComposer } from '../../../contexts/messageInputContext/hooks/useMessageComposer';
import { useMessageInputContext } from '../../../contexts/messageInputContext/MessageInputContext';
import { OverlayProvider } from '../../../contexts/overlayContext/OverlayProvider';
import { type ChannelActions, useChannelActions } from '../../../hooks/actions/useChannelActions';
import { getOrCreateChannelApi } from '../../../mock-builders/api/getOrCreateChannel';

import { useMockedApis } from '../../../mock-builders/api/useMockedApis';
import dispatchMessageNewEvent from '../../../mock-builders/event/messageNew';
import dispatchTypingEvent from '../../../mock-builders/event/typing';
import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMember } from '../../../mock-builders/generator/member';
import { generateMessage } from '../../../mock-builders/generator/message';
import { generateUser } from '../../../mock-builders/generator/user';
import { getTestClientWithUser } from '../../../mock-builders/mock';
import { primitives } from '../../../theme';
import { transitions } from '../../../utils/animations/transitions';
import { Channel } from '../../Channel/Channel';
import { Chat } from '../../Chat/Chat';
import { MessageComposer } from '../../MessageInput/MessageComposer';

import { Thread as ThreadComponent } from '../../Thread/Thread';
import { SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME } from '../hooks/useScrollToBottomAccessibilityAction';
import { MessageList } from '../MessageList';

describe('MessageList', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  it('should add new message at bottom of the list', async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    // Time-ordered seed so the channel opens at its latest set (hasMoreHead=false) and the
    // scroll-to-bottom button stays hidden — a random-order page can leave it unsettled.
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages: [
        generateMessage({ timestamp: new Date(base), user: user1 }),
        generateMessage({ timestamp: new Date(base + 1000), user: user1 }),
      ],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByText, queryAllByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    // The message paginator's ingest filter keys on the message's `cid`, so a cid-less message.new
    // is dropped and never reaches the list. Stamp the channel cid onto the new message.
    const newMessage = generateMessage({ cid: channel.cid, user: user2 });
    act(() => dispatchMessageNewEvent(chatClient, newMessage, mockedChannel.channel));

    await waitFor(() => {
      expect(queryAllByTestId('scroll-to-bottom-button')).toHaveLength(0);
      expect(getByText(newMessage.text as string)).toBeTruthy();
    });
  }, 10000);

  // Only the newest row in the list carries the last-bubble spacing, so a message arriving below it
  // takes the spacing over.
  it('moves the last-bubble spacing to a newly arrived message', async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const first = generateMessage({ timestamp: new Date(base), user: user1 });
    const second = generateMessage({ timestamp: new Date(base + 1000), user: user1 });
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages: [first, second],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    const lastBubbleSpacing = (messageId: string) =>
      StyleSheet.flatten(
        within(getByTestId(`message-list-item-${messageId}`)).getByTestId('message-wrapper').props
          .style,
      ).marginBottom;

    await waitFor(() => expect(lastBubbleSpacing(second.id)).toBe(primitives.spacingSm));
    expect(lastBubbleSpacing(first.id)).not.toBe(primitives.spacingSm);

    const third = generateMessage({
      cid: channel.cid,
      timestamp: new Date(base + 2000),
      user: user2,
    });
    act(() => dispatchMessageNewEvent(chatClient, third, mockedChannel.channel));

    await waitFor(() => expect(lastBubbleSpacing(third.id)).toBe(primitives.spacingSm));
    expect(lastBubbleSpacing(second.id)).not.toBe(primitives.spacingSm);
  }, 10000);

  it('should render a system message in the list', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: [
        generateMessage({ user: user1 }),
        generateMessage({ type: 'system', user: undefined }),
        generateMessage({ user: user1 }),
      ],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    // debug()
    await waitFor(() => {
      expect(getByTestId('message-system')).toBeTruthy();
    });
  });

  it('should render deleted message in the list', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: [
        generateMessage({ type: 'deleted', user: user1 }),
        generateMessage({ type: 'system', user: undefined }),
        generateMessage({ user: user1 }),
      ],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByTestId, queryByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('message-deleted')).toBeTruthy();
      expect(queryByTestId('only-visible-to-you')).toBeNull();
    });
  });

  it('should render the typing indicator when typing object is non empty', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: [generateMessage({ user: user1 })],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByTestId, queryAllByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    act(() => {
      dispatchTypingEvent(chatClient, user1, mockedChannel.channel);
    });

    await waitFor(() => {
      expect(queryAllByTestId('message-system')).toHaveLength(0);
      expect(getByTestId('typing-indicator')).toBeTruthy();
    });
  });

  it.each([
    ['the default transition', undefined, transitions.layout200],
    [
      'its own key turned off',
      { transitions: { scheduledMessagesBanner: { layout: null } } },
      undefined,
    ],
  ])(
    'animates the scheduled messages banner with %s from the animations context',
    async (_, overrides, expectedLayout) => {
      const mockedChannel = generateChannelResponse({
        members: [generateMember({ user: generateUser() })],
        messages: [],
      });
      const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();

      const list = (
        <Channel channel={channel}>
          <MessageList />
        </Channel>
      );
      const { getByTestId } = render(
        <OverlayProvider>
          <Chat client={chatClient}>
            {overrides ? <WithAnimations overrides={overrides}>{list}</WithAnimations> : list}
          </Chat>
        </OverlayProvider>,
      );

      await waitFor(() =>
        expect(getByTestId('scheduled-messages-banner-container').props.layout).toBe(
          expectedLayout,
        ),
      );
    },
  );

  it('should render the EmptyStateIndicator when no messages loaded', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: [],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('empty-state')).toBeTruthy();
    });
  });

  it('should render client notifications in the message list notification host', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: [generateMessage({ user: user1 })],
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getByText } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    act(() => {
      chatClient.notifications.add({
        message: 'Message list notification',
        options: { severity: 'warning' },
        origin: { emitter: 'MessageListTest' },
      });
    });

    await waitFor(() => {
      expect(getByText('Message list notification')).toBeTruthy();
    });
  });

  describe('the connection banner', () => {
    const renderConnected = async () => {
      const user1 = generateUser();
      const mockedChannel = generateChannelResponse({
        members: [generateMember({ user: user1 })],
        messages: [generateMessage({ user: user1 })],
      });

      const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
      // A socket drop is held back by `offlineNotificationDisplayDelayMs` (5s by default) so a
      // sub-second flap never reaches the screen. These tests are about WHICH banner renders, not
      // about the wait, so they opt out of it — the wait itself is covered in
      // `useSettledWSConnectionHealth`'s own tests.
      chatClient.config.set({
        client: { wsConnection: { offlineNotificationDisplayDelayMs: 0 } },
      });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();

      const utils = render(
        <OverlayProvider>
          <Chat client={chatClient}>
            <Channel channel={channel}>
              <MessageList />
            </Channel>
          </Chat>
        </OverlayProvider>,
      );

      return { chatClient, ...utils };
    };

    it('shows nothing while the socket is up and the network is merely unknown', async () => {
      // `undefined` network is the normal React Native state until NetInfo reports. A guard written
      // as `!isOnline` would render the banner here and never clear it.
      const { queryByTestId } = await renderConnected();

      await waitFor(() => expect(queryByTestId('error-notification')).toBeNull());
    });

    it('says Reconnecting when the socket drops on a working network', async () => {
      const { chatClient, getByTestId, getByText } = await renderConnected();

      act(() => {
        chatClient.networkConnection.setStatus(true);
        // eslint-disable-next-line no-underscore-dangle
        chatClient.wsConnection._setStatus({ isHealthy: false });
      });

      await waitFor(() => {
        expect(getByTestId('error-notification')).toBeTruthy();
        expect(getByText('Reconnecting...')).toBeTruthy();
      });
    });

    it('says Waiting for network when the device itself is offline', async () => {
      // The whole point of the split: this used to read as "Reconnecting" too, blaming the socket
      // for something the device did.
      const { chatClient, getByTestId, getByText } = await renderConnected();

      act(() => {
        chatClient.networkConnection.setStatus(false);
      });

      await waitFor(() => {
        expect(getByTestId('error-notification')).toBeTruthy();
        expect(getByText('Waiting for network...')).toBeTruthy();
      });
    });
  });

  it('should scroll to a message even if out of the loaded window', async () => {
    const user1 = generateUser();

    // A long, time-ordered list so a target near the oldest end sits far outside the FlatList's
    // initially rendered window. Ordered timestamps keep the paginator's position deterministic (a
    // tight `new Date()` loop yields near-identical timestamps and a scrambled sort order).
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedLongMessagesList = Array.from({ length: 151 }, (_, i) =>
      generateMessage({
        id: `${i}`,
        text: `message-${i}`,
        timestamp: new Date(base + i * 1000),
        user: user1,
      }),
    );
    // An old message (near the oldest end) — index 3 lands at index 147 of the newest-first list,
    // deep outside the ~10 rows the headless FlatList renders on mount.
    const targetedMessageId = mockedLongMessagesList[3].id;

    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: mockedLongMessagesList,
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    // The paginator's focus signal (emitted by jump-to-message) drives the scroll. Spy on the
    // FlatList's scrollToIndex — a no-op in the headless renderer — to assert the list positions
    // itself on the far-off target rather than checking rendered rows (v10 scrolls to the target
    // after render; it no longer seeds it into the initial window).
    const scrollToIndexMock = jest
      .spyOn(FlatList.prototype, 'scrollToIndex')
      .mockImplementation(() => {});

    channel.messagePaginator.emitMessageFocusSignal({
      messageId: targetedMessageId,
      reason: 'jump-to-message',
      ttlMs: 3000,
    });

    render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(scrollToIndexMock).toHaveBeenCalledWith({
        animated: true,
        index: 147,
        viewPosition: 0.5,
      });
    });
  });

  it("should render the unread messages notification when there's unread messages", async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    // Time-ordered messages so the paginator seed reaches its own head/tail (matching a real server
    // response); a randomly-ordered page leaves hasMore* flags unsettled.
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({ id: `${i}`, text: `message-${i}`, timestamp: new Date(base + i * 1000) }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages,
      // Own read boundary: last read at message '5', five messages unread. The paginator derives its
      // `unreadStateSnapshot` (the v10 source of truth for unread UI) from this on channel open.
      read: [
        {
          user: user1,
          last_read: msToNs(base + 5000),
          last_read_message_id: '5',
          unread_messages: 5,
        },
      ] as unknown as NonNullable<Parameters<typeof generateChannelResponse>[0]>['read'],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    // Accessibility enabled so the notification's affordances expose their a11y labels (the SDK skips
    // the i18n lookup for those when accessibility is off).
    const { getByTestId, queryByLabelText } = render(
      <OverlayProvider accessibility={{ enabled: true }}>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    // The sticky unread notification opens from viewability (the last-read message scrolled out of
    // view with newer messages below). The headless FlatList never fires viewability on its own, so
    // drive it directly with a window of messages newer than the last-read boundary.
    act(() => {
      getByTestId('message-flat-list').props.onViewableItemsChanged({
        viewableItems: [
          { item: { message: messages[6] } },
          { item: { message: messages[7] } },
          { item: { message: messages[8] } },
        ],
      });
    });

    await waitFor(() => {
      expect(queryByLabelText('Dismiss unread messages')).toBeTruthy();
    });
  });

  it("should render the InlineUnreadIndicator when there's unread messages", async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    // Time-ordered messages so the paginator seeds a settled head/tail and the unread boundary is
    // derived from real created_at ordering (matching a server response).
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({ id: `${i}`, text: `message-${i}`, timestamp: new Date(base + i * 1000) }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages,
      // Own read boundary at message '5': everything created after it is unread-from-another. The
      // paginator derives its `unreadStateSnapshot` from this on channel open, which drives the
      // inline separator above the first unread row — independent of viewability (unlike the floating
      // notification test above, which must scroll the last-read message out of view).
      read: [
        {
          user: user1,
          last_read: msToNs(base + 5000),
          last_read_message_id: '5',
          unread_messages: 4,
        },
      ] as unknown as NonNullable<Parameters<typeof generateChannelResponse>[0]>['read'],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { queryByLabelText } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(queryByLabelText('Inline unread indicator')).toBeTruthy();
    });
  });

  it('clears the unread separator of an open channel marked read from its channel actions', async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({ id: `${i}`, text: `message-${i}`, timestamp: new Date(base + i * 1000) }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages,
      read: [
        {
          user: user1,
          last_read: msToNs(base + 5000),
          last_read_message_id: '5',
          unread_messages: 4,
        },
      ] as unknown as NonNullable<Parameters<typeof generateChannelResponse>[0]>['read'],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    // The read request resolves without its read event, so only the action can clear the separator,
    // as when a channel list next to the open channel marks it read.
    jest.spyOn(channel, 'markReadViaReporter').mockResolvedValue(null);

    const channelActions: { current?: ChannelActions } = {};
    const ChannelActionsProbe = () => {
      channelActions.current = useChannelActions(channel);
      return null;
    };

    const { queryByLabelText } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <ChannelActionsProbe />
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(queryByLabelText('Inline unread indicator')).toBeTruthy();
    });

    await act(async () => {
      await channelActions.current?.markRead();
    });

    await waitFor(() => {
      expect(queryByLabelText('Inline unread indicator')).toBeNull();
    });
  });

  // Messages 0-5 are read (boundary at '5'); `authors` sets who wrote 6, 7 and 8.
  const renderWithUnreadAfterOwn = async (authors: Array<'own' | 'other'>) => {
    const user1 = generateUser();
    const user2 = generateUser();
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const messages = Array.from({ length: 6 + authors.length }, (_, i) =>
      generateMessage({
        id: `${i}`,
        text: `message-${i}`,
        timestamp: new Date(base + i * 1000),
        user: i > 5 && authors[i - 6] === 'own' ? user1 : user2,
      }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages,
      read: [
        {
          user: user1,
          last_read: msToNs(base + 5000),
          last_read_message_id: '5',
          unread_messages: authors.filter((a) => a === 'other').length,
        },
      ] as unknown as NonNullable<Parameters<typeof generateChannelResponse>[0]>['read'],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    return render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );
  };

  it('should render the InlineUnreadIndicator above the first unread message when own messages sent elsewhere follow the last read one', async () => {
    const { getAllByLabelText, getByTestId } = await renderWithUnreadAfterOwn([
      'own',
      'other',
      'other',
    ]);

    await waitFor(() => {
      expect(getAllByLabelText('Inline unread indicator')).toHaveLength(1);
      expect(
        within(getByTestId('message-list-item-6')).queryByLabelText('Inline unread indicator'),
      ).toBeTruthy();
    });
  });

  it('should render a single InlineUnreadIndicator when own messages sit between unread ones', async () => {
    const { getAllByLabelText, getByTestId } = await renderWithUnreadAfterOwn([
      'other',
      'own',
      'other',
    ]);

    await waitFor(() => {
      expect(getAllByLabelText('Inline unread indicator')).toHaveLength(1);
      expect(
        within(getByTestId('message-list-item-6')).queryByLabelText('Inline unread indicator'),
      ).toBeTruthy();
    });
  });

  it('should render the InlineUnreadIndicator below the date separator of the first unread message', async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    // Messages 0-5 (read) on one day, 6-9 (unread) on the next, so the first unread row carries a
    // date separator.
    const dayOne = new Date('2020-01-01T00:00:00.000Z').getTime();
    const dayTwo = new Date('2020-01-02T00:00:00.000Z').getTime();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({
        id: `${i}`,
        text: `message-${i}`,
        timestamp: new Date((i < 6 ? dayOne : dayTwo) + i * 1000),
        user: user2,
      }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
      messages,
      read: [
        {
          user: user1,
          last_read: msToNs(dayOne + 5000),
          last_read_message_id: '5',
          unread_messages: 4,
        },
      ] as unknown as NonNullable<Parameters<typeof generateChannelResponse>[0]>['read'],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { getAllByLabelText, getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(getAllByLabelText('Inline unread indicator')).toHaveLength(1);
      expect(
        within(getByTestId('message-list-item-6'))
          .queryAllByTestId(/^(date-separator|inline-unread-indicator|message-wrapper)$/)
          .map((node) => node.props.testID),
      ).toEqual(['date-separator', 'inline-unread-indicator', 'message-wrapper']);
    });
  });

  it("should not render the UnreadMessagesIndicator when there's no unread messages", async () => {
    const user1 = generateUser();
    const user2 = generateUser();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({ id: `${i}`, text: `message-${i}` }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 }), generateMember({ user: user2 })],
    });

    const chatClient = await getTestClientWithUser({ id: user1.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    channel.state.partialNext({ read: {} });
    channel.messagePaginator.state.partialNext({ items: messages });

    const { queryByLabelText } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(queryByLabelText('Inline unread indicator')).not.toBeTruthy();
    });
  });

  it('should call markRead function when message.new event is dispatched and new messages are received', async () => {
    const user = generateUser();
    // Seed a small initial page so the paginator has a live head interval; the source's markRead gate
    // (`!hasReadLastMessage`) compares the latest loaded message id against the own read boundary.
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user })],
      messages: Array.from({ length: 3 }, (_, i) =>
        generateMessage({ id: `${i}`, timestamp: new Date(base + i * 1000), user }),
      ),
    });

    const chatClient = await getTestClientWithUser({ id: user.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const user2 = generateUser();
    const newMessage = generateMessage({ user: user2 });

    const markReadFn = jest.fn();

    render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList markRead={markReadFn} />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    // Auto-mark-read only fires while the user is viewing the live (latest) window. Viewability — the
    // signal that sets this — never fires in the headless renderer, so mark it explicitly.
    act(() => {
      channel.messagePaginator.setViewingLive(true);
    });
    act(() => dispatchMessageNewEvent(chatClient, newMessage, mockedChannel.channel));

    await waitFor(() => {
      expect(markReadFn).toHaveBeenCalledTimes(1);
    });
  });

  it("should scroll to the targeted message if it's present in the list", async () => {
    const user = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user })],
    });

    const messages = Array.from({ length: 30 }, (_, i) =>
      generateMessage({ id: `${i}`, text: `message-${i}` }),
    );

    const chatClient = await getTestClientWithUser({ id: user.id } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const targetedMessage = messages[15].id;

    channel.state.partialNext({ read: {} });
    channel.messagePaginator.state.partialNext({ items: messages });

    const flatListRefMock = jest
      .spyOn(FlatList.prototype, 'scrollToIndex')
      .mockImplementation(() => {});

    // Targeting is driven by the paginator's messageFocusSignal now (not a prop): emitting it makes
    // the list scroll to the focused message.
    channel.messagePaginator.emitMessageFocusSignal({
      messageId: targetedMessage,
      reason: 'jump-to-message',
      ttlMs: 3000,
    });

    render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => {
      expect(flatListRefMock).toHaveBeenCalledWith({
        animated: true,
        index: 14,
        viewPosition: 0.5,
      });
    });
  });
});

describe('MessageList loading state', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  const renderList = (channel: ReturnType<StreamChatClient['channel']>) =>
    render(
      <OverlayProvider>
        <Chat client={channel.getClient()}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

  const setup = async () => {
    const user1 = generateUser();
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: Array.from({ length: 5 }, (_, i) =>
        generateMessage({ text: `message-${i}`, timestamp: new Date(base + i * 1000) }),
      ),
    });
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    return channel;
  };

  // `loading` is selected off the paginator inside the list now, not handed down from <Channel>.
  // It means "querying with nothing to show yet", so a query over a loaded list must NOT blank it.
  it('shows the loading indicator while querying an empty list', async () => {
    const channel = await setup();
    channel.messagePaginator.state.partialNext({ isLoading: true, items: undefined });

    const { queryByTestId } = await renderList(channel);

    await waitFor(() => expect(queryByTestId('loading')).toBeTruthy());
  });

  it('keeps the list rendered while querying over loaded messages', async () => {
    const channel = await setup();

    const { getByTestId, queryByTestId } = await renderList(channel);
    await waitFor(() => expect(getByTestId('message-flat-list')).toBeTruthy());

    act(() => {
      channel.messagePaginator.state.partialNext({ isLoading: true });
    });

    await waitFor(() => expect(getByTestId('message-flat-list')).toBeTruthy());
    expect(queryByTestId('loading')).toBeNull();
  });
});

describe('MessageList message targeting', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  it('highlights only the focused row, and follows the signal when it moves', async () => {
    const user1 = generateUser();
    const messages = Array.from({ length: 5 }, (_, i) =>
      generateMessage({ text: `message-${i}`, user: user1 }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages,
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    channel.state.partialNext({ read: {} });
    channel.messagePaginator.state.partialNext({ items: messages });

    // `isTargetedMessage` is read per-row off the paginator's focus signal now, not handed down
    // through ChannelContext — so capture it at the component that actually consumes it.
    const targeted = new Map<string, boolean>();
    // `isTargetedMessage` reaches `Message` as a PROP from MessageWrapper, so swap the component
    // out and read the prop — a MessageContext consumer would need the real Message to provide it.
    const CaptureMessage = ({
      isTargetedMessage,
      message,
    }: {
      isTargetedMessage?: boolean;
      message: LocalMessage;
    }) => {
      targeted.set(message.id, !!isTargetedMessage);
      return null;
    };

    render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <WithComponents overrides={{ Message: CaptureMessage }}>
            <Channel channel={channel}>
              <MessageList />
            </Channel>
          </WithComponents>
        </Chat>
      </OverlayProvider>,
    );

    await waitFor(() => expect(targeted.size).toBeGreaterThan(0));
    expect([...targeted.values()].every((value) => value === false)).toBe(true);

    act(() => {
      channel.messagePaginator.emitMessageFocusSignal({
        messageId: messages[2].id,
        reason: 'jump-to-message',
        ttlMs: 3000,
      });
    });

    await waitFor(() => expect(targeted.get(messages[2].id)).toBe(true));
    expect(targeted.get(messages[1].id)).toBe(false);
    expect(targeted.get(messages[3].id)).toBe(false);

    act(() => {
      channel.messagePaginator.emitMessageFocusSignal({
        messageId: messages[4].id,
        reason: 'jump-to-message',
        ttlMs: 3000,
      });
    });

    await waitFor(() => expect(targeted.get(messages[4].id)).toBe(true));
    expect(targeted.get(messages[2].id)).toBe(false);
  });

  // A send right after a jump swaps in the latest messages before the jump's scroll runs. The
  // scroll must not reach the new list with the index the target had in the old one.
  it('does not scroll the list that replaced the jumped-to messages before the scroll ran', async () => {
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    const mockedChannel = generateChannelResponse({ messages: [] });
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    const toMessages = (prefix: string) =>
      Array.from({ length: 10 }, (_, i) =>
        channel.state.formatMessage(generateMessage({ id: `${prefix}-${i}` })),
      ) as LocalMessage[];
    const olderMessages = toMessages('older');
    const latestMessages = toMessages('latest');
    channel.messagePaginator.state.partialNext({ hasMoreHead: false, items: latestMessages });

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );
    await waitFor(() => expect(getByTestId('message-flat-list')).toBeTruthy());
    const scrollToIndex = jest.spyOn(FlatList.prototype, 'scrollToIndex');

    // Neither update lets the scroll's timer run in between.
    act(() => {
      channel.messagePaginator.state.partialNext({ hasMoreHead: true, items: olderMessages });
      channel.messagePaginator.emitMessageFocusSignal({
        messageId: olderMessages[3].id,
        reason: 'jump-to-message',
      });
    });
    act(() => {
      channel.messagePaginator.state.partialNext({ hasMoreHead: false, items: latestMessages });
    });
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));

    expect(scrollToIndex).not.toHaveBeenCalled();
    scrollToIndex.mockRestore();
  });
});

describe('MessageList pagination', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  const renderMessageListForScrollToBottom = async ({
    additionalFlatListProps,
    accessibility = { enabled: true },
    staleChannelState = false,
  }: {
    additionalFlatListProps?: React.ComponentProps<typeof MessageList>['additionalFlatListProps'];
    accessibility?: React.ComponentProps<typeof OverlayProvider>['accessibility'];
    staleChannelState?: boolean;
  } = {}) => {
    const user1 = generateUser();
    // Time-ordered so the seeded page reaches its own head (hasMoreHead=false): the channel opens at
    // the latest set, so the scroll-to-bottom button starts hidden (a random-order page leaves
    // hasMoreHead unsettled and the button would show on open).
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: Array.from({ length: 10 }, (_, i) =>
        generateMessage({ text: `message-${i}`, timestamp: new Date(base + i * 1000) }),
      ),
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    if (staleChannelState) {
      channel.state.partialNext({
        members: Object.fromEntries(
          Array.from({ length: 10 }, (_, i) => [i, generateMember({ user_id: String(i) })]),
        ),
      });
      // hasMoreHead:true = the loaded window is NOT the latest set (the user jumped to an older
      // window), so "go to latest" reloads the channel (loadLatestMessages) instead of just
      // scrolling — that reload is what these accessibility-action tests assert.
      channel.messagePaginator.state.partialNext({
        hasMoreHead: true,
        items: Array.from({ length: 10 }, (_, i) => generateMessage({ id: String(i) })),
      });
    }

    return {
      ...render(
        <OverlayProvider accessibility={accessibility}>
          <Chat client={chatClient}>
            <Channel channel={channel}>
              <MessageList additionalFlatListProps={additionalFlatListProps} />
            </Channel>
          </Chat>
        </OverlayProvider>,
      ),
      channel,
    };
  };

  it('should load more recent messages when the user scrolls to the start of the list', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: Array.from({ length: 100 }, (_, i) => generateMessage({ text: `message-${i}` })),
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    // Newer messages exist past the loaded window, so the newest edge has something to load.
    act(() => channel.messagePaginator.state.partialNext({ hasMoreHead: true }));
    const toHead = jest.spyOn(channel.messagePaginator, 'toHead').mockResolvedValue(undefined);

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    act(() => {
      // scroll to the top of the list
      const flatList = getByTestId('message-flat-list');
      fireEvent(flatList, 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { y: 0 }, // Scroll position at the top
          contentSize: { height: 2000, width: 200 }, // Total content size
          layoutMeasurement: { height: 400, width: 200 }, // Visible area size
        },
      });
    });

    await waitFor(() => {
      expect(toHead).toHaveBeenCalledTimes(1);
    });
  });

  it('should load more messages when the user scrolls to the end of the list', async () => {
    const user1 = generateUser();
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages: Array.from({ length: 100 }, (_, i) => generateMessage({ text: `message-${i}` })),
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    act(() => channel.messagePaginator.state.partialNext({ hasMoreTail: true }));
    const toTail = jest.spyOn(channel.messagePaginator, 'toTail').mockResolvedValue(undefined);

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    act(() => {
      // scroll to the top of the list
      const flatList = getByTestId('message-flat-list');
      fireEvent(flatList, 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { y: 1900 }, // Scroll position at the top
          contentSize: { height: 2000, width: 200 }, // Total content size
          layoutMeasurement: { height: 400, width: 200 }, // Visible area size
        },
      });
    });

    await waitFor(() => {
      expect(toTail).toHaveBeenCalledTimes(1);
    });
  });

  // The list used to remember each list length it had requested older messages at, so a page that
  // failed left the top edge dead until a new message changed the length.
  it('requests older messages again at the same list length after a failed page', async () => {
    const mockedChannel = generateChannelResponse({
      messages: Array.from({ length: 20 }, (_, i) => generateMessage({ text: `message-${i}` })),
    });
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    act(() => channel.messagePaginator.state.partialNext({ hasMoreTail: true }));
    const toTail = jest
      .spyOn(channel.messagePaginator, 'toTail')
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue(undefined);

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    const scrollToOldestEnd = () =>
      fireEvent(getByTestId('message-flat-list'), 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });

    act(scrollToOldestEnd);
    await waitFor(() => expect(toTail).toHaveBeenCalledTimes(1));
    // Let the failed request settle before reaching the edge again.
    await act(async () => {
      await Promise.resolve();
    });

    act(scrollToOldestEnd);
    await waitFor(() => expect(toTail).toHaveBeenCalledTimes(2));
  });

  // FLAKY (~20% of runs, pre-existing on V10 — this body is byte-identical there). Fails as
  // "Exceeded timeout of 5000 ms": the test intermittently stalls 5-15s and then completes, so a
  // raised timeout makes it pass (measured: 16s vs a 1.9s baseline). Ruled out: cold jest cache (a
  // 15.9s cold run passed all 21) and network retries (no retry/error noise in the logs). Also note
  // the `fireEvent.press` below sits inside `waitFor`, whose callback is retried — hoisting the
  // press out is correct but did NOT change the failure rate, so it is not the cause. Not skipped
  // on purpose: it should keep failing visibly until the stall is understood.
  it('should call load latest messages when the scroll to bottom button is pressed', async () => {
    const user1 = generateUser();
    const messages = Array.from({ length: 10 }, (_, i) =>
      generateMessage({ text: `message-${i}` }),
    );
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: user1 })],
      messages,
    });

    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    channel.state.partialNext({
      members: Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [i, generateMember({ user_id: String(i) })]),
      ),
    });
    channel.messagePaginator.state.partialNext({
      // an older window than the newest messages, so "go to latest" has to jump
      hasMoreHead: true,
      items: Array.from({ length: 10 }, (_, i) => generateMessage({ id: String(i) })),
    });

    // "Go to latest" is the paginator's own jump now — the list calls it directly rather than
    // going through a callback handed down from <Channel>.
    const jumpToTheLatestMessage = jest
      .spyOn(channel.messagePaginator, 'jumpToTheLatestMessage')
      .mockResolvedValue(undefined as never);

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    act(() => {
      // scroll to the top of the list
      const flatList = getByTestId('message-flat-list');
      fireEvent(flatList, 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 }, // Scroll position at the top
          contentSize: { height: 2000, width: 200 }, // Total content size
          layoutMeasurement: { height: 400, width: 200 }, // Visible area size
        },
      });
    });

    await waitFor(() => {
      const scrollToBottomButton = getByTestId('scroll-to-bottom-button');
      expect(scrollToBottomButton).toBeTruthy();

      fireEvent.press(scrollToBottomButton);

      expect(jumpToTheLatestMessage).toHaveBeenCalledTimes(1);
    });
  });

  // The latest set replaces an older, disconnected window rather than extending it, so the list
  // keeps the offset it had there unless it scrolls to the bottom once the latest set renders.
  it('scrolls to the bottom once the scroll to bottom button swapped in the latest set', async () => {
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    const mockedChannel = generateChannelResponse({ messages: [] });
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const { findByTestId, getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );

    const toMessages = (prefix: string) =>
      Array.from({ length: 10 }, (_, i) =>
        channel.state.formatMessage(generateMessage({ id: `${prefix}-${i}` })),
      ) as LocalMessage[];
    // Jumped away after the channel opened, e.g. to a quoted message in an older set.
    act(() =>
      channel.messagePaginator.state.partialNext({ hasMoreHead: true, items: toMessages('older') }),
    );
    jest.spyOn(channel.messagePaginator, 'jumpToTheLatestMessage').mockImplementation(() => {
      channel.messagePaginator.state.partialNext({
        hasMoreHead: false,
        items: toMessages('latest'),
      });
      return Promise.resolve(true);
    });
    await findByTestId('scroll-to-bottom-button');
    const scrollToOffset = jest.spyOn(FlatList.prototype, 'scrollToOffset');

    fireEvent.press(getByTestId('scroll-to-bottom-button'));

    await waitFor(() =>
      expect(scrollToOffset).toHaveBeenCalledWith({ animated: false, offset: 0 }),
    );
  });

  it('should not expose the scroll to bottom accessibility action when hidden', async () => {
    const { getByTestId, queryByTestId } = await renderMessageListForScrollToBottom();

    await waitFor(() => {
      expect(queryByTestId('scroll-to-bottom-button')).toBeFalsy();
      expect(getByTestId('message-flat-list').props.accessibilityActions).toBeUndefined();
    });
  });

  it('should not expose the SDK scroll to bottom action when SDK accessibility is disabled', async () => {
    const { getByTestId, queryByTestId } = await renderMessageListForScrollToBottom({
      accessibility: { enabled: false },
      staleChannelState: true,
    });

    act(() => {
      fireEvent(getByTestId('message-flat-list'), 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });
    });

    await waitFor(() => {
      expect(queryByTestId('scroll-to-bottom-button')).toBeTruthy();
      expect(getByTestId('message-flat-list').props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME,
          }),
        ]),
      );
    });
  });

  it('should preserve additional message list accessibility actions when scroll to bottom is hidden', async () => {
    const { getByTestId, queryByTestId } = await renderMessageListForScrollToBottom({
      additionalFlatListProps: {
        accessibilityActions: [{ label: 'Custom action', name: 'customAction' }],
      },
    });

    await waitFor(() => {
      expect(queryByTestId('scroll-to-bottom-button')).toBeFalsy();
      expect(getByTestId('message-flat-list').props.accessibilityActions).toEqual([
        { label: 'Custom action', name: 'customAction' },
      ]);
    });
  });

  it('should expose scroll to bottom as a message list accessibility action when visible', async () => {
    const { channel, getByTestId } = await renderMessageListForScrollToBottom({
      staleChannelState: true,
    });
    const jumpToTheLatestMessage = jest
      .spyOn(channel.messagePaginator, 'jumpToTheLatestMessage')
      .mockResolvedValue(undefined as never);

    act(() => {
      fireEvent(getByTestId('message-flat-list'), 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });
    });

    await waitFor(() => {
      expect(getByTestId('message-flat-list').props.accessibilityActions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            label: expect.stringContaining('Scroll to bottom'),
            name: SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME,
          }),
        ]),
      );
    });

    await act(async () => {
      await getByTestId('message-flat-list').props.onAccessibilityAction({
        nativeEvent: { actionName: SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME },
      });
    });

    expect(jumpToTheLatestMessage).toHaveBeenCalledTimes(1);
  });

  it('should preserve additional message list accessibility actions', async () => {
    const onAccessibilityAction = jest.fn();

    const { channel, getByTestId } = await renderMessageListForScrollToBottom({
      additionalFlatListProps: {
        accessibilityActions: [{ label: 'Custom action', name: 'customAction' }],
        onAccessibilityAction,
      },
      staleChannelState: true,
    });
    const jumpToTheLatestMessage = jest
      .spyOn(channel.messagePaginator, 'jumpToTheLatestMessage')
      .mockResolvedValue(undefined as never);

    act(() => {
      fireEvent(getByTestId('message-flat-list'), 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });
    });

    await waitFor(() => {
      expect(getByTestId('message-flat-list').props.accessibilityActions).toEqual(
        expect.arrayContaining([
          { label: 'Custom action', name: 'customAction' },
          expect.objectContaining({
            label: expect.stringContaining('Scroll to bottom'),
            name: SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME,
          }),
        ]),
      );
    });

    act(() => {
      getByTestId('message-flat-list').props.onAccessibilityAction({
        nativeEvent: { actionName: 'customAction' },
      });
    });
    expect(onAccessibilityAction).toHaveBeenCalledTimes(1);

    await act(async () => {
      await getByTestId('message-flat-list').props.onAccessibilityAction({
        nativeEvent: { actionName: SCROLL_TO_BOTTOM_ACCESSIBILITY_ACTION_NAME },
      });
    });

    expect(jumpToTheLatestMessage).toHaveBeenCalledTimes(1);
    expect(onAccessibilityAction).toHaveBeenCalledTimes(1);
  });
});

// A thread list renders the thread's replies, so everything it reads or drives has to be the
// thread's paginator. It used to drive the channel's, moving the hidden channel list and leaving the
// channel's unread state wrong after the thread closed.
describe('MessageList in a thread', () => {
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  const setup = async () => {
    const mockedChannel = generateChannelResponse({
      messages: Array.from({ length: 5 }, (_, i) => generateMessage({ text: `message-${i}` })),
    });
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const parentMessage = channel.state.formatMessage(generateMessage({ text: 'parent' }));
    const threadInstance = new Thread({ channel, client: chatClient, parentMessage });
    const replies = Array.from({ length: 5 }, (_, i) =>
      channel.state.formatMessage(
        generateMessage({ parent_id: parentMessage.id, text: `reply-${i}` }),
      ),
    ) as LocalMessage[];
    // Seeded as the thread seeds `latest_replies`: one complete page, which is the newest one.
    act(() =>
      threadInstance.messagePaginator.setItems({
        valueOrFactory: replies,
        isFirstPage: true,
        isLastPage: true,
      }),
    );

    const utils = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <ThreadComponent thread={threadInstance}>
            <MessageList />
          </ThreadComponent>
        </Chat>
      </OverlayProvider>,
    );
    await waitFor(() => expect(utils.getByText('reply-4')).toBeTruthy());

    return { ...utils, channel, chatClient, replies, threadInstance };
  };

  it("leaves the channel's viewing-live flag as the channel list reported it", async () => {
    const { channel, unmount } = await setup();
    act(() => channel.messagePaginator.setViewingLive(true));

    unmount();

    expect(channel.messagePaginator.isViewingLive).toBe(true);
  });

  it('jumps the thread, not the channel, to its latest replies from the scroll to bottom button', async () => {
    const { channel, getByTestId, threadInstance } = await setup();
    // The thread was opened at an older reply, so newer replies exist past its loaded window.
    act(() => threadInstance.messagePaginator.state.partialNext({ hasMoreHead: true }));
    const jumpThread = jest
      .spyOn(threadInstance.messagePaginator, 'jumpToTheLatestMessage')
      .mockResolvedValue(true);
    const jumpChannel = jest
      .spyOn(channel.messagePaginator, 'jumpToTheLatestMessage')
      .mockResolvedValue(true);

    act(() => {
      fireEvent(getByTestId('message-flat-list'), 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });
    });
    const button = await waitFor(() => getByTestId('scroll-to-bottom-button'));
    await act(() => {
      fireEvent.press(button);
      return Promise.resolve();
    });

    await waitFor(() => expect(jumpThread).toHaveBeenCalledTimes(1));
    expect(jumpChannel).not.toHaveBeenCalled();
  });
  it('does not mark the channel read from the scroll to bottom button', async () => {
    const { channel, chatClient, getByTestId } = await setup();
    const throttledMarkRead = jest.spyOn(chatClient.messageDeliveryReporter, 'throttledMarkRead');
    const markReadLocally = jest.spyOn(channel, 'markReadLocally');

    act(() => {
      fireEvent(getByTestId('message-flat-list'), 'scroll', {
        nativeEvent: {
          contentOffset: { y: 1900 },
          contentSize: { height: 2000, width: 200 },
          layoutMeasurement: { height: 400, width: 200 },
        },
      });
    });
    const button = await waitFor(() => getByTestId('scroll-to-bottom-button'));
    await act(async () => {
      fireEvent.press(button);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(throttledMarkRead).not.toHaveBeenCalledWith(channel);
    expect(markReadLocally).not.toHaveBeenCalled();
  });

  // The LLC seeds the thread's snapshot from the channel's read state, which says nothing about the
  // replies, so a thread draws no separator from either snapshot.
  it('draws no unread separator in a thread', async () => {
    const { channel, queryAllByLabelText, replies, threadInstance } = await setup();

    act(() =>
      channel.messagePaginator.unreadStateSnapshot.partialNext({
        firstUnreadMessageId: replies[2].id,
        unreadCount: 3,
      }),
    );
    expect(queryAllByLabelText('Inline unread indicator')).toHaveLength(0);

    // The first reply too, whose separator row would be the parent message.
    for (const firstUnread of [replies[0], replies[3]]) {
      await act(async () => {
        threadInstance.messagePaginator.unreadStateSnapshot.partialNext({
          firstUnreadMessageId: firstUnread.id,
          unreadCount: 2,
        });
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(queryAllByLabelText('Inline unread indicator')).toHaveLength(0);
    }

    // The live boundary, from the read time rather than a frozen first-unread ID.
    await act(async () => {
      threadInstance.messagePaginator.unreadStateSnapshot.next({
        firstUnreadMessageId: null,
        lastReadAt: replies[1].created_at,
        lastReadMessageId: replies[1].id,
        unreadCount: 3,
      });
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(queryAllByLabelText('Inline unread indicator')).toHaveLength(0);
  });

  // A thread opened without its replies shows only its parent message until the first page lands.
  // Autoscroll has to be on by then, or the list keeps the parent in view and the replies render out
  // of view below it.
  it('autoscrolls to the replies that arrive after the thread opened empty', async () => {
    const mockedChannel = generateChannelResponse();
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    const parentMessage = channel.state.formatMessage(generateMessage({ text: 'parent' }));
    const threadInstance = new Thread({ channel, client: chatClient, parentMessage });
    // The replies arrive from the test below, not from a query.
    jest.spyOn(threadInstance, 'reload').mockResolvedValue(undefined);
    jest.spyOn(threadInstance.messagePaginator, 'toTail').mockResolvedValue(undefined);
    const { getByTestId, getByText } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <ThreadComponent thread={threadInstance}>
            <MessageList />
          </ThreadComponent>
        </Chat>
      </OverlayProvider>,
    );
    const autoscrollThreshold = () =>
      getByTestId('message-flat-list').props.maintainVisibleContentPosition
        ?.autoscrollToTopThreshold;
    await waitFor(() => expect(autoscrollThreshold()).toBeDefined());

    const replies = Array.from({ length: 3 }, (_, i) =>
      channel.state.formatMessage(
        generateMessage({ parent_id: parentMessage.id, text: `reply-${i}` }),
      ),
    ) as LocalMessage[];
    act(() =>
      threadInstance.messagePaginator.setItems({
        valueOrFactory: replies,
        isFirstPage: true,
        isLastPage: true,
      }),
    );

    await waitFor(() => expect(getByText('reply-2')).toBeTruthy());
    expect(autoscrollThreshold()).toBeDefined();
  });

  it.each([
    ['scrolls to', 'testID', 1],
    ['does not scroll to', 'other-user', 0],
  ])(
    '%s the latest reply when a new reply is the user’s own (%s)',
    async (_, userId, expectedScrolls) => {
      const { channel, chatClient, getByText, threadInstance } = await setup();
      const scrollToOffset = jest.spyOn(FlatList.prototype, 'scrollToOffset');

      const reply = channel.state.formatMessage(
        generateMessage({
          cid: channel.cid,
          parent_id: threadInstance.id,
          text: 'new reply',
          timestamp: new Date(),
          user: generateUser({ id: userId }),
        }),
      ) as LocalMessage;
      await act(async () => {
        threadInstance.messagePaginator.ingestItem(reply);
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      await waitFor(() => expect(getByText('new reply')).toBeTruthy());
      expect(chatClient.userId).toBe('testID');
      expect(scrollToOffset).toHaveBeenCalledTimes(expectedScrolls);
      if (expectedScrolls) {
        expect(scrollToOffset).toHaveBeenCalledWith({ animated: true, offset: 0 });
      }
    },
  );
});

// Pressing a quote goes to the quoted message. A quoted reply that lives only in another thread is
// not in this list, so its thread is opened at it instead.
describe('MessageList quote press', () => {
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  const setup = async ({ quoteThreadOnlyReply }: { quoteThreadOnlyReply: boolean }) => {
    const user = generateUser();
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const parentMessage = generateMessage({ timestamp: new Date(base), user });
    const quotedMessage = generateMessage({
      parent_id: quoteThreadOnlyReply ? parentMessage.id : undefined,
      text: 'quoted text',
      timestamp: new Date(base + 1000),
      user,
    });
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user })],
      messages: [
        parentMessage,
        generateMessage({
          quoted_message: quotedMessage,
          quoted_message_id: quotedMessage.id,
          timestamp: new Date(base + 2000),
          user,
        }),
      ],
    });
    const chatClient = await getTestClientWithUser({ id: 'testID' } as UserResponse);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    const thread = chatClient.threads.ensure({
      channel,
      parentMessage: channel.state.formatMessage(parentMessage),
    });
    const jumpToMessage = jest
      .spyOn(channel.messagePaginator, 'jumpToMessage')
      .mockResolvedValue(true);
    const onAlsoSentToChannelHeaderPress = jest.fn();

    const utils = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel
            channel={channel}
            onAlsoSentToChannelHeaderPress={onAlsoSentToChannelHeaderPress}
          >
            <MessageList />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );
    return { ...utils, jumpToMessage, onAlsoSentToChannelHeaderPress, quotedMessage, thread };
  };

  it('opens the thread of a quoted reply that lives only in that thread', async () => {
    const { findByText, jumpToMessage, onAlsoSentToChannelHeaderPress, quotedMessage, thread } =
      await setup({ quoteThreadOnlyReply: true });

    fireEvent.press(await findByText('quoted text'));

    await waitFor(() =>
      expect(onAlsoSentToChannelHeaderPress).toHaveBeenCalledWith({
        targetedMessageId: quotedMessage.id,
        thread,
      }),
    );
    expect(jumpToMessage).not.toHaveBeenCalled();
  });

  it('jumps to a quoted message that is in the channel', async () => {
    const { findByText, jumpToMessage, onAlsoSentToChannelHeaderPress, quotedMessage } =
      await setup({ quoteThreadOnlyReply: false });

    fireEvent.press(await findByText('quoted text'));

    await waitFor(() =>
      expect(jumpToMessage).toHaveBeenCalledWith(quotedMessage.id, expect.anything()),
    );
    expect(onAlsoSentToChannelHeaderPress).not.toHaveBeenCalled();
  });
});

describe('MessageList optimistic edit', () => {
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  // A UI renders `i18n.<language>_text` in place of `text`, so an optimistic edit that kept the
  // translations of the old text showed the "Edited" label over the old message until the server
  // responded (or, offline, until the edit was replayed).
  it('shows an edit of an auto-translated message before the request resolves', async () => {
    const me = generateUser({ id: 'testID' });
    const mine = generateMessage({
      i18n: { en_text: 'before edit', es_text: 'antes de editar', language: 'en' },
      text: 'before edit',
      user: me,
    });
    const mockedChannel = generateChannelResponse({
      members: [generateMember({ user: me })],
      messages: [mine],
    });
    mine.cid = mockedChannel.channel.cid;

    const chatClient = await getTestClientWithUser(me);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    // Never settles, so whatever is on screen is the optimistic state.
    const updateMessage = jest
      .spyOn(chatClient, 'updateMessage')
      .mockImplementation(() => new Promise(() => undefined));

    let startEditing: (message: LocalMessage) => void = () => undefined;
    let submit: () => Promise<void> = () => Promise.resolve();
    let composer: ReturnType<typeof useMessageComposer> | undefined;
    const EditDriver = () => {
      const { setEditingState } = useMessageComposerAPIContext();
      const { sendMessage } = useMessageInputContext();
      const messageComposer = useMessageComposer();
      useEffect(() => {
        startEditing = setEditingState;
        submit = sendMessage;
        composer = messageComposer;
      });
      return null;
    };

    const { getByTestId } = render(
      <OverlayProvider>
        <Chat client={chatClient}>
          <Channel channel={channel}>
            <MessageList />
            <MessageComposer />
            <EditDriver />
          </Channel>
        </Chat>
      </OverlayProvider>,
    );
    await waitFor(() =>
      expect(
        within(getByTestId(`message-list-item-${mine.id}`)).getByText('before edit'),
      ).toBeTruthy(),
    );

    act(() => startEditing(channel.messagePaginator.getItem(mine.id) as LocalMessage));
    await waitFor(() => expect(composer?.editedMessage?.id).toBe(mine.id));
    act(() => composer?.textComposer.setText('after edit'));
    act(() => {
      void submit();
    });

    await waitFor(() => expect(updateMessage).toHaveBeenCalled());
    await waitFor(() => {
      const row = within(getByTestId(`message-list-item-${mine.id}`));
      expect(row.getByText('after edit')).toBeTruthy();
      expect(row.queryByText('before edit')).toBeNull();
    });
  }, 15000);
});
