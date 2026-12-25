import type React from 'react';
import { type ComponentProps, useContext, useEffect } from 'react';
import type { AppStateStatus } from 'react-native';
import { AppState, View } from 'react-native';

import { act, cleanup, render, waitFor } from '@testing-library/react-native';
import type { Channel as ChannelType, StreamChat as StreamChatType } from 'stream-chat';

import { asTimestampNS, ChannelWatchStatus, StreamChat } from 'stream-chat';

import type { ChannelContextValue } from '../../../contexts/channelContext/ChannelContext';
import { ChannelContext, ChannelProvider } from '../../../contexts/channelContext/ChannelContext';
import { WithComponents } from '../../../contexts/componentsContext/ComponentsContext';
import type { MessagesContextValue } from '../../../contexts/messagesContext/MessagesContext';
import {
  MessagesContext,
  MessagesProvider,
} from '../../../contexts/messagesContext/MessagesContext';

import {
  OwnCapabilitiesContext,
  type OwnCapabilitiesContextValue,
} from '../../../contexts/ownCapabilitiesContext/OwnCapabilitiesContext';
import type { ThreadContextValue } from '../../../contexts/threadContext/ThreadContext';
import { ThreadContext, ThreadProvider } from '../../../contexts/threadContext/ThreadContext';

import { getOrCreateChannelApi } from '../../../mock-builders/api/getOrCreateChannel';
import { useMockedApis } from '../../../mock-builders/api/useMockedApis';
import dispatchChannelDeletedEvent from '../../../mock-builders/event/channelDeleted';
import dispatchChannelUpdatedEvent from '../../../mock-builders/event/channelUpdated';
import dispatchConnectionChanged from '../../../mock-builders/event/connectionChanged';
import dispatchMessageNewEvent from '../../../mock-builders/event/messageNew';
import dispatchNotificationRemovedFromChannel from '../../../mock-builders/event/notificationRemovedFromChannel';
import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMember } from '../../../mock-builders/generator/member';
import { generateMessage } from '../../../mock-builders/generator/message';
import { convertDateToTimestamp } from '../../../mock-builders/generator/time';
import { generateUser } from '../../../mock-builders/generator/user';
import { getTestClientWithUser } from '../../../mock-builders/mock';
import { Attachment } from '../../Attachment/Attachment';
import { Chat } from '../../Chat/Chat';
import { MessageList } from '../../MessageList/MessageList';
import { Channel } from '../Channel';
import * as CreateChannelContext from '../hooks/useCreateChannelContext';

// This component is used for performing effects in a component that consumes ChannelContext,
// i.e. making use of the callbacks & values provided by the Channel component.
// the effect is called every time channelContext changes
const CallbackEffectWithContext = ({
  callback,
  context,
}: {
  callback: (ctx: unknown) => void;
  context: React.Context<unknown>;
}) => {
  const ctx = useContext(context);
  useEffect(() => {
    callback(ctx);
  }, [callback, ctx]);

  return <View />;
};

const ContextConsumer = ({
  context,
  fn,
}: {
  context: React.Context<unknown>;
  fn: (ctx: unknown) => void;
}) => {
  fn(useContext(context));
  return <View testID='children' />;
};

const channelType = 'messaging';
const channelId = 'test-channel';
const channelCid = `${channelType}:${channelId}`;
let chatClient: StreamChatType;
let channel: ChannelType;

const user = generateUser({ id: 'id', name: 'name' });
const messages = [generateMessage({ cid: channelCid, user })];

type RenderComponentProps = Partial<Omit<ComponentProps<typeof Channel>, 'channel'>> & {
  channel?: unknown;
  children?: React.ReactNode;
};

const renderComponent = (
  props: RenderComponentProps = {},
  callback: (ctx: unknown) => void = () => {},
  context: React.Context<unknown> = ChannelContext as React.Context<unknown>,
) =>
  render(
    <Chat client={chatClient}>
      <Channel {...(props as React.ComponentProps<typeof Channel>)}>
        {props.children}
        <CallbackEffectWithContext {...{ callback, context }} />
      </Channel>
    </Chat>,
  );

describe('Channel', () => {
  beforeEach(async () => {
    const members = [generateMember({ user })];
    const mockedChannel = generateChannelResponse({
      channel: { cid: channelCid },
      id: channelId,
      members,
      messages,
      type: channelType,
    });
    chatClient = await getTestClientWithUser(user);
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    channel = chatClient.channel('messaging', mockedChannel.channel.id);
    channel.cid = mockedChannel.channel.cid as string;
    // `channel.getConfig()` is gone; `serverConfig` is a getter over the client's store. Nothing here
    // asserts on the value, so seeding an empty config for this cid is enough to stand in for the spy.
    chatClient.channelServerConfigsStore.partialNext({
      configs: { ...chatClient.channelServerConfigs, [channel.cid]: {} as never },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  it('should render a simple text error if the channel id does not exist', async () => {
    const nullChannel = {
      ...channel,
      cid: null,
      countUnread: () => 0,
      off: () => {},
      on: () => ({
        unsubscribe: () => null,
      }),
      watch: () => {},
    };
    const { getByTestId } = renderComponent({ channel: nullChannel });

    await waitFor(() => {
      expect(getByTestId('no-channel')).toBeTruthy();
    });
  });

  it('should watch the current channel on mount', async () => {
    const watchSpy = jest.spyOn(channel, 'watch');
    renderComponent({ channel });

    await waitFor(() => expect(watchSpy).toHaveBeenCalledTimes(1));
  });

  it('does not watch, query or load a channel built from members', async () => {
    const draft = chatClient.channel('messaging', {
      members: [{ user_id: user.id }, { user_id: 'other' }],
    } as never);
    const watchSpy = jest.spyOn(draft, 'watch');
    const querySpy = jest.spyOn(draft, 'query');
    const seedSpy = jest.spyOn(draft.messagePaginator, 'reload');

    renderComponent({ channel: draft });
    // let the mount effect run to its end
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(draft.isProvisional).toBe(true);
    expect(draft.initialized).toBe(false);
    expect(watchSpy).not.toHaveBeenCalled();
    expect(querySpy).not.toHaveBeenCalled();
    expect(seedSpy).not.toHaveBeenCalled();
  });

  // A query creates a channel with an id the server doesn't have yet, and marks it initialized
  // without watching it, so an app that watches it on the first send would never do so.
  it('does not query a channel with initializeOnMount={false}', async () => {
    const fresh = chatClient.channel('messaging', 'not-created-yet');
    const watchSpy = jest.spyOn(fresh, 'watch');
    const getOrCreateSpy = jest.spyOn(fresh, 'getOrCreate');
    const seedSpy = jest.spyOn(fresh.messagePaginator, 'reload');

    renderComponent({ channel: fresh, initializeOnMount: false });
    // let the mount effect run to its end
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(fresh.initialized).toBe(false);
    expect(watchSpy).not.toHaveBeenCalled();
    expect(getOrCreateSpy).not.toHaveBeenCalled();
    expect(seedSpy).not.toHaveBeenCalled();
  });

  it('should set an error if channel watch fails and render a LoadingErrorIndicator', async () => {
    const watchError = new Error('channel watch fail');
    // Rejected persistently, at the API seam: an offline open fails the mount `watch()` AND the
    // paginator seed that follows it, and it is the paginator's own failed query that records
    // `lastQueryError` — the only error surface this component reads.
    jest.spyOn(channel, 'getOrCreate').mockRejectedValue(watchError);
    // No item window is seeded on purpose: a load that never succeeded leaves `items` undefined, and
    // the LoadingErrorIndicator has to render for that as much as for an empty array.

    const { getByTestId } = renderComponent({ channel });

    await waitFor(() => expect(getByTestId('loading-error')).toBeTruthy());
  });

  it('still seeds the paginator when the mount watch fails, so the failure is recorded', async () => {
    // `watch()` does not go through the paginator, so its throw records nothing. The seed is
    // therefore NOT skipped on a failed watch: the paginator issues its own query, and that query's
    // failure is what puts `lastQueryError` on the only error surface this component reads. Skip the
    // seed and an offline cold open renders an empty list instead of the retry screen.
    const watchError = new Error('channel watch fail');
    const getOrCreate = jest.spyOn(channel, 'getOrCreate').mockRejectedValue(watchError);

    renderComponent({ channel });

    await waitFor(() =>
      expect(channel.messagePaginator.state.getLatestValue().lastQueryError).toBe(watchError),
    );
    // Two calls, not one: the watch, then the paginator's own query. The second is the one that records.
    expect(getOrCreate.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Clearing is the paginator's own job, which is what the error screen's retry relies on.
    getOrCreate.mockRestore();
    await act(async () => {
      await channel.messagePaginator.reload();
    });

    expect(channel.messagePaginator.state.getLatestValue().lastQueryError).toBeUndefined();
  });

  it('should render children if a channel is set', async () => {
    const { getByTestId } = renderComponent({
      channel,
      children: <View testID='children' />,
    });

    await waitFor(() => expect(getByTestId('children')).toBeTruthy());
  });

  it('should add a connection recovery handler to the client on mount', async () => {
    const clientOnSpy = jest.spyOn(chatClient, 'on');
    renderComponent({ channel });

    await waitFor(() =>
      expect(clientOnSpy).toHaveBeenCalledWith('connection.recovered', expect.any(Function)),
    );
  });

  describe('connection.recovered', () => {
    const renderAndRecover = async () => {
      const markReadSpy = jest
        .spyOn(chatClient.messageDeliveryReporter, 'throttledMarkRead')
        .mockImplementation(() => undefined);
      renderComponent({ channel });
      await waitFor(() => expect(channel.initialized).toBe(true));
      markReadSpy.mockClear();

      act(() => {
        chatClient.dispatchEvent({ type: 'connection.recovered' });
      });

      return markReadSpy;
    };

    it('marks the channel read after a recovery', async () => {
      const markReadSpy = await renderAndRecover();

      expect(markReadSpy).toHaveBeenCalledWith(channel);
    });

    it('does not mark the channel read when recovery is disabled', async () => {
      chatClient.config.set({ client: { connectionRecovery: { enabled: false } } });

      const markReadSpy = await renderAndRecover();

      expect(markReadSpy).not.toHaveBeenCalled();
    });
  });

  const queryChannelWithNewMessages = (newMessages: ReturnType<typeof generateMessage>[]) =>
    // generate new channel mock from existing channel with new messages added
    getOrCreateChannelApi(
      generateChannelResponse({
        channel: {
          config: channel.serverConfig,
          id: channel.id,
          type: channel.type,
        },
        messages: newMessages,
      }),
    );

  it('should request the channel state to load more messages', async () => {
    const channelQuerySpy = jest.spyOn(channel, 'requestChannelState');

    const newMessages = [generateMessage()];

    renderComponent(
      { channel },
      () => {
        useMockedApis(chatClient, [queryChannelWithNewMessages(newMessages)]);
      },
      MessagesContext as React.Context<unknown>,
    );

    await waitFor(() => expect(channelQuerySpy).toHaveBeenCalled());
  });

  describe('ChannelContext', () => {
    it('renders children without crashing', async () => {
      const { getByTestId } = render(
        <ChannelProvider value={{} as ChannelContextValue}>
          <View testID='children' />
        </ChannelProvider>,
      );

      await waitFor(() => expect(getByTestId('children')).toBeTruthy());
    });

    it('exposes the channel context', async () => {
      let context: ChannelContextValue | undefined;

      const mockContext = {
        channel,
        client: chatClient,
      };

      render(
        <ChannelProvider value={mockContext as unknown as ChannelContextValue}>
          <ContextConsumer
            context={ChannelContext as React.Context<unknown>}
            fn={(ctx) => {
              context = ctx as ChannelContextValue;
            }}
          />
        </ChannelProvider>,
      );

      await waitFor(() => {
        expect(context).toBeInstanceOf(Object);
        const ctx = context as unknown as typeof mockContext;
        expect(ctx.channel).toBeInstanceOf(Object);
        expect(ctx.client).toBeInstanceOf(StreamChat);
      });
    });
  });

  describe('MessagesContext', () => {
    it('renders children without crashing', async () => {
      const { getByTestId } = render(
        <MessagesProvider value={{} as MessagesContextValue}>
          <View testID='children' />
        </MessagesProvider>,
      );

      await waitFor(() => expect(getByTestId('children')).toBeTruthy());
    });

    it('exposes the messages context', async () => {
      let context: MessagesContextValue | undefined;

      const mockContext = {
        Attachment,
        editing: false,
        messages,
        sendMessage: () => {},
      };

      render(
        <MessagesProvider value={mockContext as unknown as MessagesContextValue}>
          <ContextConsumer
            context={MessagesContext as React.Context<unknown>}
            fn={(ctx) => {
              context = ctx as MessagesContextValue;
            }}
          />
        </MessagesProvider>,
      );

      await waitFor(() => {
        expect(context).toBeInstanceOf(Object);
        const ctx = context as unknown as typeof mockContext;
        expect(ctx.Attachment).toBeInstanceOf(Function);
        expect(ctx.editing).toBe(false);
        expect(ctx.messages).toBeInstanceOf(Array);
        expect(ctx.sendMessage).toBeInstanceOf(Function);
      });
    });
  });

  describe('ThreadContext', () => {
    it('renders children without crashing', async () => {
      const { getByTestId } = render(
        <ThreadProvider value={{} as ThreadContextValue}>
          <View testID='children' />
        </ThreadProvider>,
      );

      await waitFor(() => expect(getByTestId('children')).toBeTruthy());
    });

    it('exposes the thread context', async () => {
      let context: ThreadContextValue | undefined;

      const mockContext = {
        allowThreadMessagesInChannel: true,
      };

      render(
        <ThreadProvider value={mockContext as unknown as ThreadContextValue}>
          <ContextConsumer
            context={ThreadContext as React.Context<unknown>}
            fn={(ctx) => {
              context = ctx as ThreadContextValue;
            }}
          />
        </ThreadProvider>,
      );

      await waitFor(() => {
        expect(context).toBeInstanceOf(Object);
        expect(context!.allowThreadMessagesInChannel).toBe(true);
      });
    });
  });

  // `activate()` returns the release for that one activation. A mount that never runs it leaves the
  // channel active for the rest of the session, which nothing else would surface.
  it('releases its activation when the channel prop changes and on unmount', async () => {
    const otherChannel = chatClient.channel('messaging', 'other-channel');
    const renderChannel = (target: ChannelType) => (
      <Chat client={chatClient}>
        <Channel channel={target} initializeOnMount={false} />
      </Chat>
    );

    const { rerender, unmount } = render(renderChannel(channel));
    await waitFor(() => expect(channel.active).toBe(true));

    rerender(renderChannel(otherChannel));
    await waitFor(() => expect(otherChannel.active).toBe(true));
    expect(channel.active).toBe(false);

    unmount();
    expect(otherChannel.active).toBe(false);
  });

  // A channel created from members whose first query finds its real cid already stored (e.g. by
  // `notification.added_to_channel`) gets no events from then on, so <Channel> moves to the stored one.
  describe('when the channel is superseded by the stored instance', () => {
    const setup = () => {
      const otherUser = generateUser({ id: 'other' });
      const draft = chatClient.channel('messaging', {
        members: [{ user_id: user.id }, { user_id: otherUser.id }],
      });
      const stored = chatClient.channel('messaging', '!members-xyz');
      useMockedApis(chatClient, [
        getOrCreateChannelApi(
          generateChannelResponse({
            id: '!members-xyz',
            members: [generateMember({ user }), generateMember({ user: otherUser })],
            type: channelType,
          }),
        ),
      ]);
      let contextChannel: ChannelType | undefined;
      renderComponent({ channel: draft, initializeOnMount: false }, (ctx) => {
        contextChannel = (ctx as ChannelContextValue).channel;
      });
      return { draft, getContextChannel: () => contextChannel, stored };
    };

    it('renders the stored instance, with what was typed', async () => {
      const { draft, getContextChannel, stored } = setup();
      await waitFor(() => expect(draft.active).toBe(true));
      draft.messageComposer.textComposer.setText('hello');

      await act(async () => {
        await draft.watch();
      });

      await waitFor(() => expect(getContextChannel()).toBe(stored));
      expect(draft.supersededBy).toBe(stored);
      expect(stored.active).toBe(true);
      expect(draft.active).toBe(false);
      expect(stored.messageComposer.textComposer.text).toBe('hello');
    });

    it('waits while the stored instance is open elsewhere and the composer holds a draft', async () => {
      const { draft, getContextChannel, stored } = setup();
      const releaseElsewhere = stored.activate();
      await waitFor(() => expect(draft.active).toBe(true));
      draft.messageComposer.textComposer.setText('hello');

      await act(async () => {
        await draft.watch();
      });

      expect(draft.supersededBy).toBe(stored);
      expect(getContextChannel()).toBe(draft);

      act(() => draft.messageComposer.clear());
      await waitFor(() => expect(getContextChannel()).toBe(stored));
      releaseElsewhere();
    });
  });

  it('does not re-render while the message list queries', async () => {
    // `Channel` subscribes to the paginator for `hasMessages` (what to show when a query errors).
    // That selector must not carry `isLoading` with it: nothing here reads it, but `useStateStore`
    // compares the selected keys, so it re-rendered Channel on every pagination, jump and reload.
    const base = new Date('2020-01-01T00:00:00.000Z').getTime();
    const mockedChannel = generateChannelResponse({
      channel: { cid: channelCid },
      id: channelId,
      members: [generateMember({ user })],
      messages: Array.from({ length: 5 }, (_, i) =>
        generateMessage({ timestamp: new Date(base + i * 1000) }),
      ),
      type: channelType,
    });
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel(channelType, channelId);
    await channel.watch();

    // `useCreateChannelContext` runs once per Channel render, so spying on it (without replacing it)
    // is an exact render counter for the component itself — its children cannot supply one, since
    // they are elements built by this test and do not re-render when Channel does.
    const renderSpy = jest.spyOn(CreateChannelContext, 'useCreateChannelContext');

    render(
      <Chat client={chatClient}>
        <Channel channel={channel} />
      </Chat>,
    );

    await waitFor(() => expect(renderSpy).toHaveBeenCalled());
    await act(async () => {
      await Promise.resolve();
    });
    const rendersBefore = renderSpy.mock.calls.length;

    await act(async () => {
      channel.messagePaginator.state.partialNext({ isLoading: true });
      await Promise.resolve();
      channel.messagePaginator.state.partialNext({ isLoading: false });
      await Promise.resolve();
    });

    // Guard against a vacuous pass: the flags really did move.
    expect(channel.messagePaginator.state.getLatestValue().isLoading).toBe(false);
    expect(renderSpy.mock.calls.length).toBe(rendersBefore);
  });

  it('does not re-render ChannelContext consumers while messages arrive', async () => {
    // Everything per-message was taken off this context (messages, loading, highlightedMessageId,
    // the load/reload callbacks). What is left changes on a channel or thread swap, not on traffic,
    // so a consumer must render exactly once no matter how much is said in the channel.
    const mockedChannel = generateChannelResponse({
      channel: { cid: channelCid },
      id: channelId,
      members: [generateMember({ user })],
      messages: [],
      type: channelType,
    });
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel(channelType, channelId);
    await channel.watch();

    const seen: unknown[] = [];
    render(
      <Chat client={chatClient}>
        <Channel channel={channel}>
          <ContextConsumer
            context={ChannelContext as React.Context<unknown>}
            fn={(ctx) => seen.push(ctx)}
          />
        </Channel>
      </Chat>,
    );

    await waitFor(() => expect(seen.length).toBeGreaterThan(0));
    const rendersBefore = seen.length;
    const itemsBefore = channel.messagePaginator.state.getLatestValue().items?.length ?? 0;

    // Time-ordered: `generateMessage` otherwise randomizes `created_at` into the past, and a message
    // landing behind the loaded interval's lower bound is dropped rather than inserted.
    const base = Date.now();
    await act(async () => {
      await Promise.resolve();
      for (let i = 0; i < 5; i++) {
        dispatchMessageNewEvent(
          chatClient,
          generateMessage({
            cid: channelCid,
            text: `incoming-${i}`,
            timestamp: new Date(base + i * 1000),
            user: generateUser(),
          }),
          channel.data,
        );
      }
    });

    // Guard against a vacuous pass: if the events never reached the paginator there was no traffic
    // to be stable against. (`generateMessage` randomizes `created_at` into the past by default, and
    // a message landing behind the loaded interval's lower bound is dropped rather than inserted.)
    expect(channel.messagePaginator.state.getLatestValue().items?.length ?? 0).toBe(
      itemsBefore + 5,
    );

    expect(seen.length).toBe(rendersBefore);
    expect(new Set(seen).size).toBe(1);
  });

  it.each([
    ['deleted', () => dispatchChannelDeletedEvent(chatClient, { cid: channel.cid })],
    [
      'left because the user was removed',
      () => dispatchNotificationRemovedFromChannel(chatClient, { cid: channel.cid }),
    ],
  ])('keeps rendering its messages once the channel is %s', async (_label, dispose) => {
    const { getByText } = renderComponent({ channel, children: <MessageList /> });
    await waitFor(() => expect(getByText(messages[0].text as string)).toBeTruthy());

    act(() => dispose());

    expect(channel.pendingDisposal).toBe(true);
    expect(getByText(messages[0].text as string)).toBeTruthy();
  });

  it('marks the channel context disabled when channel.updated freezes the channel', async () => {
    const seen: ChannelContextValue[] = [];
    render(
      <Chat client={chatClient}>
        <Channel channel={channel}>
          <ContextConsumer
            context={ChannelContext as React.Context<unknown>}
            fn={(ctx) => seen.push(ctx as ChannelContextValue)}
          />
        </Channel>
      </Chat>,
    );
    await waitFor(() => expect(channel.initialized).toBe(true));
    expect(seen.at(-1)?.disabled).toBe(false);

    act(() => dispatchChannelUpdatedEvent(chatClient, { ...channel.data, frozen: true }));

    await waitFor(() => expect(seen.at(-1)?.disabled).toBe(true));
  });

  it('does not re-render when channel.updated changes nothing it shows', async () => {
    const renderSpy = jest.spyOn(CreateChannelContext, 'useCreateChannelContext');
    render(
      <Chat client={chatClient}>
        <Channel channel={channel} />
      </Chat>,
    );
    await waitFor(() => expect(channel.initialized).toBe(true));
    await act(async () => {
      await Promise.resolve();
    });
    const rendersBefore = renderSpy.mock.calls.length;
    const capabilitiesBefore = channel.state.getLatestValue().ownCapabilities;
    const dataBefore = channel.data;

    act(() => dispatchChannelUpdatedEvent(chatClient, { ...channel.data }));

    // Guard against a vacuous pass: the update was applied. The capabilities did not change, so
    // the client keeps their array.
    expect(channel.data).not.toBe(dataBefore);
    expect(channel.state.getLatestValue().ownCapabilities).toBe(capabilitiesBefore);
    expect(renderSpy.mock.calls.length).toBe(rendersBefore);
  });

  it('rebuilds own capabilities when a different capability is overridden', async () => {
    let capabilities: OwnCapabilitiesContextValue | undefined;
    const renderChannel = (overrideOwnCapabilities: Partial<OwnCapabilitiesContextValue>) => (
      <Chat client={chatClient}>
        <Channel channel={channel} overrideOwnCapabilities={overrideOwnCapabilities}>
          <ContextConsumer
            context={OwnCapabilitiesContext as React.Context<unknown>}
            fn={(ctx) => {
              capabilities = ctx as OwnCapabilitiesContextValue;
            }}
          />
        </Channel>
      </Chat>
    );

    const { rerender } = render(renderChannel({ sendMessage: false }));
    await waitFor(() => expect(capabilities?.sendMessage).toBe(false));
    expect(capabilities?.uploadFile).toBe(true);

    rerender(renderChannel({ uploadFile: false }));

    await waitFor(() => expect(capabilities?.uploadFile).toBe(false));
    expect(capabilities?.sendMessage).toBe(true);
  });

  it.each([
    [true, 1],
    [false, 0],
  ])('when isTyping is %s, sends %i typing.stop on background', async (isTyping, sent) => {
    const mockedChannel = generateChannelResponse({
      channel: { cid: channelCid, own_capabilities: ['send-typing-events'] },
      id: channelId,
      members: [generateMember({ user })],
      messages,
      type: channelType,
    });
    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    await channel.watch();
    const sendEventSpy = jest.spyOn(channel, 'sendEvent').mockResolvedValue({} as never);
    const addEventListenerSpy = jest.spyOn(AppState, 'addEventListener');

    render(
      <Chat client={chatClient} closeConnectionOnBackground={false}>
        <Channel channel={channel} />
      </Chat>,
    );
    await waitFor(() => expect(addEventListenerSpy).toHaveBeenCalled());

    channel.isTyping = isTyping;
    act(() => {
      addEventListenerSpy.mock.calls.forEach(([, handler]) =>
        (handler as (state: AppStateStatus) => void)('background'),
      );
    });

    expect(sendEventSpy).toHaveBeenCalledTimes(sent);
    if (sent) {
      expect(sendEventSpy).toHaveBeenCalledWith({
        event: { parent_id: undefined, type: 'typing.stop' },
      });
    }
  });
});

describe('Channel initial load useEffect', () => {
  let chatClient: StreamChatType;

  const renderComponent = (props: RenderComponentProps = {}) =>
    render(
      <Chat client={chatClient}>
        <Channel {...(props as React.ComponentProps<typeof Channel>)}>{props.children}</Channel>
      </Chat>,
    );

  beforeEach(async () => {
    chatClient = await getTestClientWithUser(user);
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  it('should still call channel.watch if we are online and DB channels are loaded', async () => {
    const messages = Array.from({ length: 10 }, (_, i) => generateMessage({ id: String(i) }));
    const mockedChannel = generateChannelResponse({
      messages,
    });

    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();
    channel.offlineMode = true;
    // A DB-hydrated channel that hasn't been live-watched (initialized false) deterministically
    // re-watches on mount; the paginator's isActiveIntervalAtHead heuristic is timing-dependent
    // under mocked pagination, so drive the condition explicitly instead.
    channel.initialized = false;
    const watchSpy = jest.fn();
    channel.watch = watchSpy;

    // markReadOnMount off so the mount's async read request can't fire late and leak past teardown.
    renderComponent({ channel, markReadOnMount: false });

    await waitFor(() => expect(watchSpy).toHaveBeenCalledTimes(1));
  });

  it('should call channel.watch on mount for a non-offline channel that needs (re)initialization', async () => {
    const messages = Array.from({ length: 10 }, (_, i) => generateMessage({ id: String(i) }));
    const mockedChannel = generateChannelResponse({
      messages,
    });

    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    // Seed 10 members reactively on the real StateStore (channel.state is no longer a plain object).
    channel.state.partialNext({
      members: Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [i, generateMember({ user_id: String(i) })]),
      ),
    });
    const watchSpy = jest.fn();

    channel.offlineMode = false;
    // Force the mount re-watch deterministically (isActiveIntervalAtHead is timing-dependent under
    // mocked pagination).
    channel.initialized = false;
    channel.watch = watchSpy;

    // markReadOnMount off so the mount's async read request can't fire late and leak past teardown.
    renderComponent({ channel, markReadOnMount: false });

    await waitFor(() => expect(watchSpy).toHaveBeenCalled());
    // members now come reactively from channel.state (via the shim getter).
    await waitFor(() => expect(Object.keys(channel.state.members)).toHaveLength(10));
  });

  describe('watch on mount for an initialized channel at the head', () => {
    const mountLoadedChannel = async (watchStatus: ChannelWatchStatus) => {
      const messages = Array.from({ length: 10 }, (_, i) => generateMessage({ id: String(i) }));
      const mockedChannel = generateChannelResponse({ messages });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();
      jest.spyOn(channel.messagePaginator, 'isActiveIntervalAtHead', 'get').mockReturnValue(true);
      channel.watchStatus = watchStatus;
      const watchSpy = jest.fn();
      channel.watch = watchSpy;
      const seedSpy = jest.spyOn(channel.messagePaginator, 'seedUnreadSnapshot');

      renderComponent({ channel, markReadOnMount: false });
      // The seed runs after the watch decision, so the mount effect has made it by then.
      await waitFor(() => expect(seedSpy).toHaveBeenCalled());

      return watchSpy;
    };

    it('watches a channel that was loaded without a watch, such as a search result', async () => {
      const watchSpy = await mountLoadedChannel(ChannelWatchStatus.NotWatching);

      expect(watchSpy).toHaveBeenCalledTimes(1);
    });

    it('does not watch a channel that is already watched', async () => {
      const watchSpy = await mountLoadedChannel(ChannelWatchStatus.Watching);

      expect(watchSpy).not.toHaveBeenCalled();
    });

    it('leaves a channel whose watch dropped with the connection to the connection recovery', async () => {
      const watchSpy = await mountLoadedChannel(ChannelWatchStatus.WasWatching);

      expect(watchSpy).not.toHaveBeenCalled();
    });
  });

  describe('reopening a channel left on an older page', () => {
    const OLDER_PAGE_START = new Date('2020-01-01T00:00:00.000Z').getTime();

    // A watched channel whose newest messages are loaded, but whose list shows an older page, as it
    // does after a jump to a quoted, pinned or searched message.
    const setUpChannelOnOlderPage = async () => {
      const newestMessages = Array.from({ length: 10 }, (_, i) =>
        generateMessage({ id: `newest-${i}` }),
      );
      const mockedChannel = generateChannelResponse({ messages: newestMessages });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();

      const olderMessages = Array.from({ length: 5 }, (_, i) =>
        generateMessage({ id: `older-${i}`, timestamp: OLDER_PAGE_START + i * 1000 }),
      );
      channel.messagePaginator.ingestPage({
        page: olderMessages,
        policy: 'strict-overlap-only',
        setActive: true,
      });
      expect(channel.messagePaginator.isActiveIntervalAtHead).toBe(false);

      return channel;
    };

    it('shows the newest messages again', async () => {
      const channel = await setUpChannelOnOlderPage();

      renderComponent({ channel, markReadOnMount: false });

      await waitFor(() => expect(channel.messagePaginator.isActiveIntervalAtHead).toBe(true));
      expect(channel.messagePaginator.items?.map((message) => message.id)).toContain('newest-9');
    });

    it('keeps a jump the integrator already made to a loaded message', async () => {
      const channel = await setUpChannelOnOlderPage();
      // A deep link from the screen: the target is loaded, so the jump lands at once.
      await channel.messagePaginator.jumpToMessage('older-2', { focusReason: 'jump-to-message' });
      const seedSpy = jest.spyOn(channel.messagePaginator, 'seedUnreadSnapshot');

      renderComponent({ channel, markReadOnMount: false });

      await waitFor(() => expect(seedSpy).toHaveBeenCalled());
      expect(channel.messagePaginator.isActiveIntervalAtHead).toBe(false);
      expect(channel.messagePaginator.messageFocusSignal.getLatestValue().signal?.messageId).toBe(
        'older-2',
      );
    });

    it('leaves a jump that is still in flight alone', async () => {
      const channel = await setUpChannelOnOlderPage();
      // A deep link to a message that is not loaded: its query is in flight.
      jest.spyOn(channel.messagePaginator, 'isLoading', 'get').mockReturnValue(true);
      const jumpToTheLatestMessageSpy = jest.spyOn(
        channel.messagePaginator,
        'jumpToTheLatestMessage',
      );
      const seedSpy = jest.spyOn(channel.messagePaginator, 'seedUnreadSnapshot');

      renderComponent({ channel, markReadOnMount: false });

      await waitFor(() => expect(seedSpy).toHaveBeenCalled());
      expect(jumpToTheLatestMessageSpy).not.toHaveBeenCalled();
    });

    it('leaves the list alone when the app places its pages itself', async () => {
      const channel = await setUpChannelOnOlderPage();
      const jumpToTheLatestMessageSpy = jest.spyOn(
        channel.messagePaginator,
        'jumpToTheLatestMessage',
      );

      renderComponent({ channel, initializeOnMount: false, markReadOnMount: false });

      expect(jumpToTheLatestMessageSpy).not.toHaveBeenCalled();
      expect(channel.messagePaginator.isActiveIntervalAtHead).toBe(false);
    });

    it('leaves the jump to the first unread message to the initial load', async () => {
      const channel = await setUpChannelOnOlderPage();
      jest.spyOn(channel, 'countUnread').mockImplementation(() => 3);
      const jumpToTheFirstUnreadMessageSpy = jest
        .spyOn(channel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(undefined as never);
      const jumpToTheLatestMessageSpy = jest.spyOn(
        channel.messagePaginator,
        'jumpToTheLatestMessage',
      );

      renderComponent({
        channel,
        initialScrollToFirstUnreadMessage: true,
        markReadOnMount: false,
      });

      await waitFor(() => expect(jumpToTheFirstUnreadMessageSpy).toHaveBeenCalledTimes(1));
      expect(jumpToTheLatestMessageSpy).not.toHaveBeenCalled();
    });
  });

  describe('message page size', () => {
    const mountChannel = async () => {
      const mockedChannel = generateChannelResponse({ messages: [] });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      // Force the mount watch, so waiting for it proves the effect got past the page-size write.
      channel.initialized = false;
      const watchSpy = jest.fn();
      channel.watch = watchSpy;

      renderComponent({ channel, markReadOnMount: false });
      await waitFor(() => expect(watchSpy).toHaveBeenCalledTimes(1));

      return channel;
    };

    it('applies the SDK default when nothing was registered through client.config', async () => {
      const channel = await mountChannel();

      expect(channel.messagePaginator.pageSize).toBe(25);
    });

    it('keeps a page size registered under channel.messagePaginator', async () => {
      chatClient.config.set({ channel: { messagePaginator: { pageSize: 40 } } });

      const channel = await mountChannel();

      expect(channel.messagePaginator.pageSize).toBe(40);
    });

    it('keeps a page size registered under the general messagePaginator key', async () => {
      chatClient.config.set({ messagePaginator: { pageSize: 15 } });

      const channel = await mountChannel();

      expect(channel.messagePaginator.pageSize).toBe(15);
    });
  });

  it('leaves targeting to the caller — <Channel> no longer jumps on its own', async () => {
    // The `messageId` prop is gone. Jumping is the paginator's job, so nothing here should issue a
    // jump: the integrator calls `paginator.jumpToMessage(...)` themselves, from a `useLayoutEffect`
    // or before mount. See 'does not override a jump the integrator made before mount' for the other
    // half of the contract — that <Channel> then keeps its hands off it.
    const messages = Array.from({ length: 105 }, (_, i) => generateMessage({ id: String(i) }));
    const mockedChannel = generateChannelResponse({ messages });

    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    const jumpToMessageSpy = jest
      .spyOn(channel.messagePaginator, 'jumpToMessage')
      .mockResolvedValue(undefined as never);
    const seedSpy = jest.spyOn(channel.messagePaginator, 'seedUnreadSnapshot');

    renderComponent({ channel, markReadOnMount: false });

    // Gate on the initial-load effect reaching its decision point, so the negative below is not
    // just "it has not happened yet".
    await waitFor(() => {
      expect(seedSpy).toHaveBeenCalled();
    });
    expect(jumpToMessageSpy).not.toHaveBeenCalled();
  });

  describe('initialScrollToFirstUnreadMessage', () => {
    afterEach(() => {
      // Clear all mocks after each test. Deliberately not restoreAllMocks: that would also drop the
      // shared axios `request` mock, letting a still in-flight mount re-watch fall through to the
      // real HTTP adapter after the environment is torn down ("require a file after the Jest
      // environment has been torn down").
      jest.clearAllMocks();
      cleanup();
    });
    it("should not jump to the first unread message if channel's unread count is 0", async () => {
      const mockedChannel = generateChannelResponse({
        messages: Array.from({ length: 10 }, (_, i) => generateMessage({ text: `message-${i}` })),
      });

      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();
      const user = generateUser();
      const read_data: typeof channel.state.read = {};

      read_data[chatClient.user!.id] = {
        last_read: convertDateToTimestamp(),
        user,
      } as unknown as (typeof channel.state.read)[string];

      channel.state.partialNext({ read: read_data });
      jest.spyOn(channel, 'countUnread').mockImplementation(() => 0);

      const jumpToTheFirstUnreadMessageSpy = jest
        .spyOn(channel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(undefined as never);

      renderComponent({
        channel,
        initialScrollToFirstUnreadMessage: true,
        // Skip the incidental mark-read-on-mount so its async read request can't fire a real
        // HTTP call after this describe's afterEach restores the axios mock.
        markReadOnMount: false,
      });

      await waitFor(() => {
        expect(jumpToTheFirstUnreadMessageSpy).not.toHaveBeenCalled();
      });
    });

    it('does not override a jump the integrator made before mount', async () => {
      const messages = Array.from({ length: 10 }, (_, i) =>
        generateMessage({ id: `m${i}`, text: `message-${i}` }),
      );
      const mockedChannel = generateChannelResponse({ messages });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();

      const user = generateUser();
      const read_data: typeof channel.state.read = {};
      read_data[chatClient.user!.id] = {
        last_read: convertDateToTimestamp(),
        unread_messages: 15,
        user,
      };
      channel.state.partialNext({ read: read_data });
      jest.spyOn(channel, 'countUnread').mockImplementation(() => 15);

      const jumpToTheFirstUnreadMessageSpy = jest
        .spyOn(channel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(undefined as never);
      // `initChannel` always re-seeds the unread snapshot, and does so on the line BEFORE it decides
      // whether to jump. Waiting on it is what makes the negative assertion below mean anything: a
      // bare `waitFor(() => expect(spy).not.toHaveBeenCalled())` passes on the first tick, before the
      // effect has run at all.
      const seedSpy = jest.spyOn(channel.messagePaginator, 'seedUnreadSnapshot');

      // THE INTEGRATOR'S OWN JUMP, before <Channel> mounts. No `messageId` prop is passed.
      channel.messagePaginator.emitMessageFocusSignal({
        messageId: 'm4',
        reason: 'jump-to-message',
        ttlMs: 3000,
      });

      renderComponent({
        channel,
        initialScrollToFirstUnreadMessage: true,
        markReadOnMount: false,
      });

      // Wait until the initial-load effect has actually reached its decision point.
      await waitFor(() => {
        expect(seedSpy).toHaveBeenCalled();
      });

      // Channel must NOT hijack the scroll to the first unread message...
      expect(jumpToTheFirstUnreadMessageSpy).not.toHaveBeenCalled();
      // ...and the integrator's target must still be the focused one.
      expect(channel.messagePaginator.messageFocusSignal.getLatestValue().signal?.messageId).toBe(
        'm4',
      );
    });

    it("should jump to the first unread message if channel's unread count is greater than 0", async () => {
      const mockedChannel = generateChannelResponse({
        messages: Array.from({ length: 10 }, (_, i) => generateMessage({ text: `message-${i}` })),
      });

      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const channel = chatClient.channel('messaging', mockedChannel.channel.id);
      await channel.watch();

      const user = generateUser();
      const numberOfUnreadMessages = 15;
      const read_data: typeof channel.state.read = {};

      read_data[chatClient.user!.id] = {
        last_read: convertDateToTimestamp(),
        unread_messages: numberOfUnreadMessages,
        user,
      };
      channel.state.partialNext({ read: read_data });

      jest.spyOn(channel, 'countUnread').mockImplementation(() => numberOfUnreadMessages);
      const jumpToTheFirstUnreadMessageSpy = jest
        .spyOn(channel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(undefined as never);

      renderComponent({
        channel,
        initialScrollToFirstUnreadMessage: true,
        // Skip the incidental mark-read-on-mount so its async read request can't fire a real
        // HTTP call after this describe's afterEach restores the axios mock.
        markReadOnMount: false,
      });

      await waitFor(() => {
        expect(jumpToTheFirstUnreadMessageSpy).toHaveBeenCalled();
      });
    });
  });

  it('reloads the channel on reconnect while preserving failed messages', async () => {
    // The reload is issued by `client.connectionRecovery` now, not by this component — `<Channel>`
    // only marks the channel active. Asserted end to end on purpose: what matters is that a reconnect
    // still refreshes the open channel and still does not lose locally-unsent messages.
    // Deterministic timestamps so the 10 loaded messages and the 10 offline-failed messages occupy
    // adjacent, ordered positions in the paginator's active window.
    const baseTime = 1600000000000;
    const mockedChannel = generateChannelResponse({
      messages: Array.from({ length: 10 }, (_, i) =>
        generateMessage({ text: `message-${i}`, timestamp: new Date(baseTime + i * 1000) }),
      ),
    });

    useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
    const channel = chatClient.channel('messaging', mockedChannel.channel.id);
    await channel.watch();

    // Call through to the real reload so the resync actually reconciles (and we can assert it ran).
    const seedSpy = jest.spyOn(channel, 'reload');

    renderComponent({ channel });

    await waitFor(() => {
      act(() => dispatchConnectionChanged(chatClient, false));
    });

    // Simulate 10 messages sent while offline that failed. They carry the channel cid (so they pass
    // the paginator's cid match filter) and sit just after the loaded page.
    act(() => {
      Array.from({ length: 10 }, (_, i) =>
        generateMessage({
          cid: channel.cid,
          status: 'failed',
          text: `failed-message-${i}`,
          timestamp: new Date(baseTime + 100000 + i * 1000),
        }),
      ).forEach((m) => channel.messagePaginator.ingestItem(channel.state.formatMessage(m)));
    });

    await waitFor(() => {
      act(() => dispatchConnectionChanged(chatClient));
    });

    // The reload re-watches and reconciles, but preserves the failed (locally-unsent) messages —
    // the 10 originals + 10 failed remain.
    await waitFor(() => {
      expect(seedSpy).toHaveBeenCalled();
      expect(channel.messagePaginator.anchoredHeadItems.length).toBe(20);
    });
  });

  describe('opening a channel that is not loaded yet', () => {
    const otherUser = generateUser();

    const createUnloadedChannel = ({
      id,
      messages: channelMessages = [generateMessage({ text: 'Hello', user: otherUser })],
      unread = 0,
    }: { id?: string; messages?: ReturnType<typeof generateMessage>[]; unread?: number } = {}) => {
      const response = generateChannelResponse({
        ...(id ? { id } : {}),
        members: [generateMember({ user }), generateMember({ user: otherUser })],
        messages: channelMessages,
        read: [{ last_read: asTimestampNS(1), unread_messages: unread, user }],
      });
      useMockedApis(chatClient, [getOrCreateChannelApi(response)]);
      return chatClient.channel('messaging', response.channel.id);
    };

    // Holds every query of the channel back until it is released.
    const holdQueries = (testChannel: ChannelType) => {
      const getOrCreate = testChannel.getOrCreate.bind(testChannel);
      const releases: Array<(error?: Error) => void> = [];
      jest.spyOn(testChannel, 'getOrCreate').mockImplementation(async (...args) => {
        await new Promise<void>((resolve, reject) => {
          releases.push((error) => (error ? reject(error) : resolve()));
        });
        return await getOrCreate(...args);
      });
      return async (error?: Error) => {
        // a failed watch is followed by a query of the paginator
        for (let round = 0; round < 3; round += 1) {
          await act(async () => {
            releases.splice(0).forEach((release) => release(error));
            await new Promise((resolve) => setTimeout(resolve, 5));
          });
        }
      };
    };

    const flush = () =>
      act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });

    const open = (testChannel: ChannelType, props: RenderComponentProps = {}) =>
      renderComponent({ channel: testChannel, children: <MessageList />, ...props });

    const withLoadingIndicator = (onShown: () => void) => {
      const MessageListLoadingIndicator = () => {
        onShown();
        return null;
      };
      return (
        <WithComponents overrides={{ MessageListLoadingIndicator }}>
          <MessageList />
        </WithComponents>
      );
    };

    it('shows the loading indicator until the messages arrive', async () => {
      const testChannel = createUnloadedChannel();
      const release = holdQueries(testChannel);
      const { getByText, queryByTestId, queryByText } = open(testChannel);

      expect(queryByTestId('loading')).toBeTruthy();
      await flush();
      expect(queryByTestId('loading')).toBeTruthy();
      expect(queryByTestId('empty-state')).toBeNull();
      expect(queryByText('Hello')).toBeNull();

      await release();
      expect(getByText('Hello')).toBeTruthy();
      expect(queryByTestId('loading')).toBeNull();
    });

    it('shows the empty state only once the channel turns out to be empty', async () => {
      const testChannel = createUnloadedChannel({ messages: [] });
      const release = holdQueries(testChannel);
      const { queryByTestId } = open(testChannel);

      await flush();
      expect(queryByTestId('loading')).toBeTruthy();
      expect(queryByTestId('empty-state')).toBeNull();

      await release();
      expect(queryByTestId('empty-state')).toBeTruthy();
      expect(queryByTestId('loading')).toBeNull();
    });

    it.each([
      ['with messages on the server', [generateMessage({ text: 'Hello', user: otherUser })], false],
      ['that is still empty', [], true],
    ])(
      'keeps showing a chat saved as empty %s after a reconnect, until it loaded',
      async (...args) => {
        const [, serverMessages, isEmptyAfterLoad] = args;
        const savedId = createUnloadedChannel({ messages: serverMessages }).id;
        chatClient.channelManager.clearChannels();
        const [testChannel] = chatClient.hydrateChannels(
          [
            {
              ...generateChannelResponse({ id: savedId, members: [generateMember({ user })] }),
              messages: [],
            },
          ] as never,
          { offlineMode: true },
        );
        const onLoadingShown = jest.fn();
        const release = holdQueries(testChannel);
        act(() => dispatchConnectionChanged(chatClient, false, 'network'));
        const { queryByTestId, queryByText } = open(testChannel, {
          children: withLoadingIndicator(onLoadingShown),
        });

        await flush();
        expect(queryByTestId('empty-state')).toBeTruthy();

        act(() => dispatchConnectionChanged(chatClient, true, 'network'));
        await flush();
        expect(queryByTestId('empty-state')).toBeTruthy();

        await release();
        expect(!!queryByTestId('empty-state')).toBe(isEmptyAfterLoad);
        expect(!!queryByText('Hello')).toBe(!isEmptyAfterLoad);
        expect(onLoadingShown).not.toHaveBeenCalled();
      },
    );

    it.each([
      ['while online', true],
      ['while the network status is unknown', undefined],
    ])('shows the loading indicator for a chat saved as empty %s', async (_, isOnline) => {
      act(() => chatClient.networkConnection.state.partialNext({ isOnline }));
      const savedId = createUnloadedChannel().id;
      chatClient.channelManager.clearChannels();
      const saved = generateChannelResponse({ id: savedId, members: [generateMember({ user })] });
      const [testChannel] = chatClient.hydrateChannels([{ ...saved, messages: [] }] as never, {
        offlineMode: true,
      });
      const release = holdQueries(testChannel);
      const { getByText, queryByTestId } = open(testChannel);

      await flush();
      expect(queryByTestId('loading')).toBeTruthy();
      expect(queryByTestId('empty-state')).toBeNull();

      await release();
      expect(getByText('Hello')).toBeTruthy();
    });

    it('refreshes a loaded empty chat without showing the loading indicator', async () => {
      const testChannel = createUnloadedChannel({ messages: [] });
      await testChannel.watch();
      const onLoadingShown = jest.fn();
      const release = holdQueries(testChannel);
      const { queryByTestId } = open(testChannel, {
        children: withLoadingIndicator(onLoadingShown),
      });

      await flush();
      expect(testChannel.getOrCreate).toHaveBeenCalled();
      await release();
      expect(queryByTestId('empty-state')).toBeTruthy();
      expect(onLoadingShown).not.toHaveBeenCalled();
    });

    it('keeps loading offline when nothing of the chat is saved', async () => {
      const testChannel = createUnloadedChannel();
      holdQueries(testChannel);
      act(() => dispatchConnectionChanged(chatClient, false, 'network'));
      const { queryByTestId } = open(testChannel);

      await flush();
      expect(queryByTestId('loading')).toBeTruthy();
      expect(queryByTestId('empty-state')).toBeNull();
    });

    it('replaces the loading indicator with the error when the load fails', async () => {
      const testChannel = createUnloadedChannel();
      const release = holdQueries(testChannel);
      const { queryByTestId } = open(testChannel);
      await flush();
      expect(queryByTestId('loading')).toBeTruthy();

      await release(new Error('no network'));
      expect(queryByTestId('loading-error')).toBeTruthy();
      expect(queryByTestId('loading')).toBeNull();
    });

    it('never shows the loading indicator with initializeOnMount={false}', async () => {
      const { queryByTestId } = open(createUnloadedChannel(), { initializeOnMount: false });

      expect(queryByTestId('empty-state')).toBeTruthy();
      await flush();
      expect(queryByTestId('empty-state')).toBeTruthy();
      expect(queryByTestId('loading')).toBeNull();
    });

    it('never shows the loading indicator for a chat that does not exist yet', async () => {
      const response = generateChannelResponse({
        members: [generateMember({ user }), generateMember({ user: otherUser })],
        messages: [],
      });
      useMockedApis(chatClient, [getOrCreateChannelApi(response)]);
      const draft = chatClient.channel('messaging', {
        members: [{ user_id: user.id }, { user_id: otherUser.id }],
      } as never);
      const { queryByTestId } = open(draft);

      expect(queryByTestId('empty-state')).toBeTruthy();
      await flush();
      expect(queryByTestId('empty-state')).toBeTruthy();

      // Creating it gives it an ID but no messages.
      await act(async () => {
        await draft.create();
        draft.data = { ...draft.data, frozen: true };
      });
      expect(draft.isProvisional).toBe(false);
      expect(queryByTestId('empty-state')).toBeTruthy();
      expect(queryByTestId('loading')).toBeNull();
    });

    it('marks it read once the load brings unread messages', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      renderComponent({ channel: testChannel });

      await waitFor(() => expect(markRead).toHaveBeenCalled());
    });

    it('stays unread when the user leaves before it loaded', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const release = holdQueries(testChannel);
      const { unmount } = renderComponent({ channel: testChannel });
      await flush();
      unmount();

      await release();
      expect(testChannel.countUnread()).toBe(1);
      expect(markRead).not.toHaveBeenCalled();
    });

    it('is still marked read when the user leaves while loaded messages refresh', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      await testChannel.watch();
      testChannel.watchStatus = ChannelWatchStatus.NotWatching;
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const release = holdQueries(testChannel);
      const { unmount } = renderComponent({ channel: testChannel });
      await flush();
      expect(markRead).not.toHaveBeenCalled();
      unmount();

      await release();
      await waitFor(() => expect(markRead).toHaveBeenCalled());
    });

    it.each([
      ['a read channel', 0, 3],
      ['a channel with unread messages', 2, 5],
    ])(
      'keeps %s unread when more messages arrive after the user left',
      async (_, unreadOnOpen, unreadAfterLoad) => {
        const testChannel = createUnloadedChannel({ unread: unreadOnOpen });
        await testChannel.watch();
        testChannel.watchStatus = ChannelWatchStatus.NotWatching;
        const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
        const release = holdQueries(testChannel);
        const { unmount } = renderComponent({ channel: testChannel });
        await flush();
        unmount();

        createUnloadedChannel({ id: testChannel.id, unread: unreadAfterLoad });
        await release();
        await flush();
        expect(testChannel.countUnread()).toBe(unreadAfterLoad);
        expect(markRead).not.toHaveBeenCalled();
      },
    );

    it('does not mark it read when it has no unread messages', async () => {
      const testChannel = createUnloadedChannel();
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      renderComponent({ channel: testChannel });

      await waitFor(() => expect(testChannel.initialized).toBe(true));
      await flush();
      expect(markRead).not.toHaveBeenCalled();
    });

    it('jumps to the first unread message once the load brings unread messages', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const jump = jest
        .spyOn(testChannel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(true);
      renderComponent({ channel: testChannel, initialScrollToFirstUnreadMessage: true });

      await waitFor(() => expect(jump).toHaveBeenCalledTimes(1));
    });

    it('keeps a jump made before the load, even when its highlight ends meanwhile', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const jump = jest.spyOn(testChannel.messagePaginator, 'jumpToTheFirstUnreadMessage');
      const release = holdQueries(testChannel);
      testChannel.messagePaginator.emitMessageFocusSignal({
        messageId: 'target',
        reason: 'jump-to-message',
      });
      renderComponent({ channel: testChannel, initialScrollToFirstUnreadMessage: true });
      await flush();
      testChannel.messagePaginator.messageFocusSignal.next({ signal: null });

      await release();
      await flush();
      expect(testChannel.initialized).toBe(true);
      expect(jump).not.toHaveBeenCalled();
    });

    it('waits for a jump that is still running instead of loading the channel as well', async () => {
      const target = generateMessage({ text: 'Target', user: otherUser });
      const testChannel = createUnloadedChannel({ messages: [target], unread: 1 });
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const jumpToFirstUnread = jest.spyOn(
        testChannel.messagePaginator,
        'jumpToTheFirstUnreadMessage',
      );
      const release = holdQueries(testChannel);
      const jump = testChannel.messagePaginator.jumpToMessage(target.id, { watchChannel: true });
      const { getByText } = renderComponent({
        channel: testChannel,
        children: <MessageList />,
        initialScrollToFirstUnreadMessage: true,
      });

      await flush();
      expect(testChannel.getOrCreate).toHaveBeenCalledTimes(1);
      expect(markRead).not.toHaveBeenCalled();

      await release();
      await flush();
      expect(await jump).toBe(true);
      expect(getByText('Target')).toBeTruthy();
      expect(testChannel.getOrCreate).toHaveBeenCalledTimes(1);
      expect(jumpToFirstUnread).not.toHaveBeenCalled();
      expect(markRead).toHaveBeenCalledTimes(1);
    });

    it('loads the channel itself when the running jump fails', async () => {
      const testChannel = createUnloadedChannel({ unread: 1 });
      const markRead = jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      let failJump: (error: Error) => void = () => undefined;
      jest
        .spyOn(testChannel, 'getOrCreate')
        .mockReturnValueOnce(new Promise((_, reject) => (failJump = reject)));
      const jump = testChannel.messagePaginator.jumpToMessage('missing', { watchChannel: true });
      const { getByText } = renderComponent({ channel: testChannel, children: <MessageList /> });

      await flush();
      expect(testChannel.getOrCreate).toHaveBeenCalledTimes(1);
      await act(() => failJump(new Error('failed')));
      expect(await jump).toBe(false);
      await flush();
      expect(getByText('Hello')).toBeTruthy();
      expect(markRead).toHaveBeenCalledTimes(1);
    });

    it('still jumps to the first unread message when the list marks the channel read during the load', async () => {
      const testChannel = createUnloadedChannel({ unread: 2 });
      await testChannel.watch();
      testChannel.initialized = false;
      const release = holdQueries(testChannel);
      const jump = jest
        .spyOn(testChannel.messagePaginator, 'jumpToTheFirstUnreadMessage')
        .mockResolvedValue(true);
      jest.spyOn(testChannel, 'markRead').mockResolvedValue({} as never);
      const countUnread = jest.spyOn(testChannel, 'countUnread');
      countUnread.mockReturnValueOnce(2).mockReturnValue(0);
      renderComponent({ channel: testChannel, initialScrollToFirstUnreadMessage: true });

      await release();
      await waitFor(() => expect(jump).toHaveBeenCalledTimes(1));
    });
  });

  describe('read on open', () => {
    it('still marks a channel with unread messages read when it is opened', async () => {
      const otherUser = generateUser();
      const mockedChannel = generateChannelResponse({
        members: [generateMember({ user }), generateMember({ user: otherUser })],
        messages: [generateMessage({ user: otherUser }), generateMessage({ user: otherUser })],
        read: [{ last_read: asTimestampNS(1), unread_messages: 2, user }],
      });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const testChannel = chatClient.channel('messaging', mockedChannel.channel.id);
      await testChannel.watch();
      const markRead = jest
        .spyOn(testChannel, 'markRead')
        .mockResolvedValue({} as Awaited<ReturnType<typeof testChannel.markRead>>);

      render(
        <Chat client={chatClient}>
          <Channel channel={testChannel} />
        </Chat>,
      );

      await waitFor(() => expect(markRead).toHaveBeenCalled());
      expect(markRead.mock.calls.every(([options]) => !options?.thread_id)).toBe(true);
    });

    const openWithOwnRead = async (ownRead: { soft_unread?: boolean }) => {
      const otherUser = generateUser();
      const mockedChannel = generateChannelResponse({
        members: [generateMember({ user }), generateMember({ user: otherUser })],
        messages: [generateMessage({ user: otherUser })],
        read: [
          {
            last_read: convertDateToTimestamp('2100-01-01T00:00:00Z'),
            unread_messages: 0,
            user,
            ...ownRead,
          },
        ],
      });
      useMockedApis(chatClient, [getOrCreateChannelApi(mockedChannel)]);
      const testChannel = chatClient.channel('messaging', mockedChannel.channel.id);
      await testChannel.watch();
      const markRead = jest
        .spyOn(testChannel, 'markRead')
        .mockResolvedValue({} as Awaited<ReturnType<typeof testChannel.markRead>>);
      const seedUnreadSnapshot = jest.spyOn(testChannel.messagePaginator, 'seedUnreadSnapshot');

      render(
        <Chat client={chatClient}>
          <Channel channel={testChannel} />
        </Chat>,
      );

      await waitFor(() => expect(seedUnreadSnapshot).toHaveBeenCalled());
      return { markRead, testChannel };
    };

    it('marks a channel marked unread without a message read when it is opened', async () => {
      const { markRead, testChannel } = await openWithOwnRead({ soft_unread: true });

      expect(testChannel.state.softUnread).toBe(true);
      expect(testChannel.countUnread()).toBe(0);
      await waitFor(() => expect(markRead).toHaveBeenCalled());
    });

    it('does not mark a read channel read when it is opened', async () => {
      const { markRead } = await openWithOwnRead({});

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(markRead).not.toHaveBeenCalled();
    });
  });
});
