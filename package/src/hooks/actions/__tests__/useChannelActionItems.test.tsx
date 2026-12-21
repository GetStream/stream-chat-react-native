import type { AlertButton } from 'react-native';
import { Alert } from 'react-native';

import { render, renderHook } from '@testing-library/react-native';
import type { Channel, UserMuteResponse } from 'stream-chat';

import * as useMutedUsersModule from '../../../components/ChannelList/hooks/useMutedUsers';
import * as useIsChannelMutedModule from '../../../components/ChannelPreview/hooks/useIsChannelMuted';
import { defaultIcons } from '../../../contexts/componentsContext/defaultComponents';
import { ThemeProvider } from '../../../contexts/themeContext/ThemeContext';
import type { TranslationContextValue } from '../../../contexts/translationContext/TranslationContext';
import * as TranslationContext from '../../../contexts/translationContext/TranslationContext';
import * as useChannelMembershipStateModule from '../../useChannelMembershipState';
import * as useIsDirectChatModule from '../../useIsDirectChat';
import type { GetChannelActionItems } from '../useChannelActionItems';
import {
  buildDefaultChannelActionItems,
  buildMarkUnreadChannelActionItem,
  getChannelActionItems,
  useChannelActionItems,
} from '../useChannelActionItems';
import * as useChannelActionsModule from '../useChannelActions';

const createChannelActions = (): useChannelActionsModule.ChannelActions => ({
  addMembers: jest.fn(),
  removeMembers: jest.fn(),
  archive: jest.fn(),
  blockUser: jest.fn(),
  deleteChannel: jest.fn(),
  leave: jest.fn(),
  markRead: jest.fn(),
  markUnread: jest.fn(),
  muteChannel: jest.fn(),
  muteUser: jest.fn(),
  pin: jest.fn(),
  unarchive: jest.fn(),
  unblockUser: jest.fn(),
  unmuteChannel: jest.fn(),
  unmuteUser: jest.fn(),
  unpin: jest.fn(),
  updateImage: jest.fn(),
  updateName: jest.fn(),
});

const createChannelMock = (params?: {
  blockedUserIds?: string[];
  createdById?: string;
  ownRead?: { soft_unread?: boolean; unread_messages?: number };
  ownUserId?: string;
  readEventsEnabled?: boolean;
}): Channel => {
  const {
    blockedUserIds = [],
    createdById = 'current-user-id',
    ownRead = { unread_messages: 0 },
    ownUserId = 'current-user-id',
    readEventsEnabled = true,
  } = params ?? {};
  return {
    configState: {
      getLatestValue: () => ({ readEvents: { enabled: readEventsEnabled } }),
      subscribeWithSelector: () => () => {},
    },
    data: {
      created_by: {
        id: createdById,
      },
    },
    getClient: () => ({
      blockedUsers: {
        getLatestValue: () => ({ userIds: blockedUserIds }),
        subscribeWithSelector: () => () => {},
      },
      userId: ownUserId,
    }),
    readEventsEnabled,
    state: {
      getLatestValue: () => ({ read: { [ownUserId]: ownRead } }),
      members: {
        own: { user: { id: ownUserId } },
        other: { user: { id: 'other-user-id' } },
      },
      subscribeWithSelector: () => () => {},
    },
  } as unknown as Channel;
};

describe('useChannelActionItems', () => {
  const channel = createChannelMock();

  const channelActions = createChannelActions();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(TranslationContext, 'useTranslationContext').mockImplementation(
      () =>
        ({
          t: (value: string, d?: unknown) => (typeof d === 'string' ? d : value),
        }) as unknown as TranslationContextValue,
    );
    jest.spyOn(useChannelMembershipStateModule, 'useChannelMembershipState').mockReturnValue({
      archived_at: undefined,
      pinned_at: undefined,
    } as never);
    jest.spyOn(useIsChannelMutedModule, 'useIsChannelMuted').mockReturnValue({
      createdAt: null,
      expiresAt: null,
      muted: false,
    });
    jest.spyOn(useMutedUsersModule, 'useMutedUsers').mockReturnValue([] as UserMuteResponse[]);
    jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(false);
    jest.spyOn(useChannelActionsModule, 'useChannelActions').mockReturnValue(channelActions);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns default channel action items', () => {
    const { result } = renderHook(() => useChannelActionItems({ channel, surface: 'list' }));

    expect(result.current).toHaveLength(4);
    expect(result.current.map((item) => item.action)).toEqual([
      channelActions.muteChannel,
      channelActions.pin,
      expect.any(Function),
      expect.any(Function),
    ]);
    expect(result.current.map((item) => item.id)).toEqual([
      'mute',
      'pin',
      'leave',
      'deleteChannel',
    ]);
    expect(result.current.map((item) => item.type)).toEqual([
      'standard',
      'standard',
      'destructive',
      'destructive',
    ]);
    expect(result.current.map((item) => item.placement)).toEqual([
      'swipe',
      'sheet',
      'sheet',
      'sheet',
    ]);
  });

  it('returns muteUser only in direct chats', () => {
    jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(true);

    const { result } = renderHook(() => useChannelActionItems({ channel, surface: 'list' }));

    expect(result.current.map((item) => item.id)).toEqual([
      'mute',
      'pin',
      'muteUser',
      'block',
      'leave',
      'deleteChannel',
    ]);
    expect(result.current.find((item) => item.id === 'muteUser')?.action).toBe(
      channelActions.muteUser,
    );
    expect(result.current.find((item) => item.id === 'muteUser')?.placement).toBe('sheet');
  });

  it('mute action always targets the channel and muteUser toggles independently', () => {
    jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(true);
    jest.spyOn(useIsChannelMutedModule, 'useIsChannelMuted').mockReturnValue({
      createdAt: null,
      expiresAt: null,
      muted: true,
    });
    jest.spyOn(useMutedUsersModule, 'useMutedUsers').mockReturnValue([] as UserMuteResponse[]);

    const { result } = renderHook(() => useChannelActionItems({ channel, surface: 'list' }));

    const muteItem = result.current.find((item) => item.id === 'mute');
    const muteUserItem = result.current.find((item) => item.id === 'muteUser');
    expect(muteItem?.action).toBe(channelActions.unmuteChannel);
    expect(muteUserItem?.action).toBe(channelActions.muteUser);
  });

  it('forwards options from item.action to the underlying channel action', async () => {
    const { result } = renderHook(() => useChannelActionItems({ channel, surface: 'list' }));

    const muteItem = result.current.find((item) => item.id === 'mute');
    expect(muteItem).toBeDefined();
    const onSuccess = jest.fn();
    await muteItem?.action({ onSuccess });

    expect(channelActions.muteChannel).toHaveBeenCalledWith({ onSuccess });
  });

  it('marks block as destructive when user is not blocked', () => {
    jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(true);

    const { result } = renderHook(() => useChannelActionItems({ channel, surface: 'list' }));

    const blockItem = result.current.find((item) => item.id === 'block');
    expect(blockItem?.type).toBe('destructive');
  });

  it('keeps block standard when user is already blocked', () => {
    jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(true);
    const blockedChannel = createChannelMock({ blockedUserIds: ['other-user-id'] });

    const { result } = renderHook(() =>
      useChannelActionItems({ channel: blockedChannel, surface: 'list' }),
    );

    const blockItem = result.current.find((item) => item.id === 'block');
    expect(blockItem?.type).toBe('standard');
  });

  it('uses custom getChannelActionItems with context and defaultItems when provided', () => {
    const customGetChannelActionItems = jest.fn(
      ({ defaultItems }: Parameters<GetChannelActionItems>[0]) => defaultItems.slice(0, 1),
    );

    const { result } = renderHook(() =>
      useChannelActionItems({
        channel,
        getChannelActionItems: customGetChannelActionItems,
        surface: 'list',
      }),
    );

    expect(customGetChannelActionItems).toHaveBeenCalledWith({
      context: {
        actions: channelActions,
        channel,
        channelMuteActive: false,
        hasUnread: false,
        isArchived: false,
        isBlocked: undefined,
        isDirectChat: false,
        isMember: false,
        isPinned: false,
        readEventsEnabled: true,
        surface: 'list',
        icons: defaultIcons,
        t: expect.any(Function),
        userMuteActive: false,
      },
      defaultItems: expect.any(Array),
    });
    expect(result.current).toHaveLength(1);
    expect(result.current[0].action).toBe(channelActions.muteChannel);
    expect(result.current[0].id).toBe('mute');
    expect(result.current[0].type).toBe('standard');
  });
});

describe('getChannelActionItems', () => {
  const channel = createChannelMock();

  it('creates action items in default order', () => {
    const channelActions = createChannelActions();

    const defaultItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });
    const actionItems = getChannelActionItems({
      context: {
        actions: channelActions,
        channel,
        channelMuteActive: false,
        isArchived: false,
        isBlocked: undefined,
        isDirectChat: false,
        isPinned: false,
        surface: 'list',
        icons: defaultIcons,
        t: ((value: string, d?: unknown) =>
          typeof d === 'string' ? d : value) as TranslationContextValue['t'],
        userMuteActive: false,
      },
      defaultItems,
    });

    expect(actionItems.map((item) => item.action)).toEqual([
      channelActions.muteChannel,
      channelActions.pin,
      expect.any(Function),
      expect.any(Function),
    ]);
    expect(actionItems.map((item) => item.id)).toEqual(['mute', 'pin', 'leave', 'deleteChannel']);
    expect(actionItems.map((item) => item.type)).toEqual([
      'standard',
      'standard',
      'destructive',
      'destructive',
    ]);
  });

  it('returns direct-chat variants for mute and block states', () => {
    const channelActions = createChannelActions();
    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel: createChannelMock({ blockedUserIds: ['other-user-id'] }),
      channelMuteActive: true,
      isArchived: true,
      isBlocked: true,
      isDirectChat: true,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: true,
    });

    expect(actionItems.map((item) => item.id)).toEqual([
      'mute',
      'pin',
      'muteUser',
      'block',
      'leave',
      'deleteChannel',
    ]);
    expect(actionItems.map((item) => item.action)).toEqual([
      channelActions.unmuteChannel,
      channelActions.pin,
      channelActions.unmuteUser,
      channelActions.unblockUser,
      expect.any(Function),
      expect.any(Function),
    ]);
    expect(actionItems.map((item) => item.label)).toEqual([
      'Unmute Chat',
      'Pin Chat',
      'Unmute User',
      'Unblock User',
      'Leave Chat',
      'Delete Chat',
    ]);
    expect(actionItems.map((item) => item.placement)).toEqual([
      'swipe',
      'sheet',
      'sheet',
      'sheet',
      'sheet',
      'sheet',
    ]);
  });

  it('omits muteUser when not a direct chat', () => {
    const actionItems = buildDefaultChannelActionItems({
      actions: createChannelActions(),
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems.map((item) => item.id)).not.toContain('muteUser');
  });

  it('omits delete action when current user is not the channel creator', () => {
    const actionItems = buildDefaultChannelActionItems({
      actions: createChannelActions(),
      channel: createChannelMock({ createdById: 'someone-else' }),
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems.map((item) => item.id)).toEqual(['mute', 'pin', 'leave']);
  });

  it('uses group mute variants for labels and placements', () => {
    const channelActions = createChannelActions();
    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: true,
      isArchived: true,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems[0].action).toBe(channelActions.unmuteChannel);
    expect(actionItems[0].label).toBe('Unmute Group');
    expect(actionItems[0].placement).toBe('swipe');

    const leaveItem = actionItems.find((item) => item.id === 'leave');
    expect(leaveItem?.action).toEqual(expect.any(Function));
    expect(leaveItem?.label).toBe('Leave Group');
    expect(leaveItem?.placement).toBe('sheet');
  });

  it('pin item toggles to unpin when channel is pinned', () => {
    const channelActions = createChannelActions();
    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: true,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    const pinItem = actionItems.find((item) => item.id === 'pin');
    expect(pinItem?.action).toBe(channelActions.unpin);
    expect(pinItem?.label).toBe('Unpin Group');
    expect(pinItem?.placement).toBe('sheet');
  });

  it('pin item uses direct-chat label variant', () => {
    const channelActions = createChannelActions();
    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: true,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    const pinItem = actionItems.find((item) => item.id === 'pin');
    expect(pinItem?.action).toBe(channelActions.pin);
    expect(pinItem?.label).toBe('Pin Chat');
  });

  it('omits the pin item when building for the details surface', () => {
    const actionItems = buildDefaultChannelActionItems({
      actions: createChannelActions(),
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'details',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems.map((item) => item.id)).not.toContain('pin');
  });

  it('includes the pin item when building for the list surface', () => {
    const actionItems = buildDefaultChannelActionItems({
      actions: createChannelActions(),
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems.map((item) => item.id)).toContain('pin');
  });

  it('applies no surface-specific filtering when surface is omitted', () => {
    const actionItems = buildDefaultChannelActionItems({
      actions: createChannelActions(),
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    expect(actionItems.map((item) => item.id)).toEqual(['mute', 'pin', 'leave', 'deleteChannel']);
  });

  it('mute and muteUser reflect their respective active states independently', () => {
    const channelActions = createChannelActions();
    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: true,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: true,
    });

    const muteItem = actionItems.find((item) => item.id === 'mute');
    const muteUserItem = actionItems.find((item) => item.id === 'muteUser');

    expect(muteItem?.action).toBe(channelActions.muteChannel);
    expect(muteItem?.label).toBe('Mute Chat');
    expect(muteUserItem?.action).toBe(channelActions.unmuteUser);
    expect(muteUserItem?.label).toBe('Unmute User');
  });

  it('shows delete confirmation and calls deleteChannel on destructive confirm', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
    const channelActions = createChannelActions();

    const actionItems = buildDefaultChannelActionItems({
      actions: channelActions,
      channel,
      channelMuteActive: false,
      isArchived: false,
      isBlocked: undefined,
      isDirectChat: false,
      isPinned: false,
      surface: 'list',
      icons: defaultIcons,
      t: ((value: string, d?: unknown) =>
        typeof d === 'string' ? d : value) as TranslationContextValue['t'],
      userMuteActive: false,
    });

    const deleteItem = actionItems.find((item) => item.id === 'deleteChannel');
    expect(deleteItem).toBeDefined();
    const onSuccess = jest.fn();
    await deleteItem?.action({ onSuccess });

    expect(alertSpy).toHaveBeenCalledWith(
      'Delete group',
      "Are you sure you want to delete this group? This can't be undone.",
      expect.any(Array),
    );

    const buttons = (alertSpy.mock.calls[0]?.[2] ?? []) as AlertButton[];
    const destructiveButton = buttons.find((button) => button.style === 'destructive');

    expect(destructiveButton?.text).toBe('Delete');
    await destructiveButton?.onPress?.();
    expect(channelActions.deleteChannel).toHaveBeenCalledTimes(1);
    expect(channelActions.deleteChannel).toHaveBeenCalledWith({ onSuccess });

    alertSpy.mockRestore();
  });
});

describe('buildMarkUnreadChannelActionItem', () => {
  const t = ((value: string, d?: unknown) =>
    typeof d === 'string' ? d : value) as TranslationContextValue['t'];
  const buildParams = (overrides: {
    hasUnread?: boolean;
    isMember?: boolean;
    readEventsEnabled?: boolean;
  }) => ({
    actions: createChannelActions(),
    channel: createChannelMock(),
    channelMuteActive: false,
    hasUnread: false,
    icons: defaultIcons,
    isArchived: false,
    isBlocked: undefined,
    isDirectChat: false,
    isMember: true,
    isPinned: false,
    readEventsEnabled: true,
    t,
    userMuteActive: false,
    ...overrides,
  });

  it('offers to mark a read channel unread', () => {
    const params = buildParams({ hasUnread: false });

    const item = buildMarkUnreadChannelActionItem(params);

    expect(item).toMatchObject({
      action: params.actions.markUnread,
      id: 'markUnread',
      label: 'Mark as Unread',
      placement: 'sheet',
      type: 'standard',
    });
  });

  it('offers to mark an unread channel read', () => {
    const params = buildParams({ hasUnread: true });

    const item = buildMarkUnreadChannelActionItem(params);

    expect(item).toMatchObject({ action: params.actions.markRead, label: 'Mark as Read' });
  });

  it.each([
    [false, 'UnreadIndicator', 'SquareCheck'],
    [true, 'SquareCheck', 'UnreadIndicator'],
  ] as const)('draws the icon of the design when hasUnread is %s', (hasUnread, shown, hidden) => {
    const item = buildMarkUnreadChannelActionItem(buildParams({ hasUnread }));
    if (!item) throw new Error('expected the mark unread item');
    const { Icon } = item;

    const screen = render(
      <ThemeProvider>
        <Icon />
      </ThemeProvider>,
    );

    expect(screen.UNSAFE_queryByType(defaultIcons[shown])).not.toBeNull();
    expect(screen.UNSAFE_queryByType(defaultIcons[hidden])).toBeNull();
  });

  it.each([
    ['a non-member', { isMember: false }],
    ['a channel without read events', { readEventsEnabled: false }],
    [
      'params without membership or read events',
      { isMember: undefined, readEventsEnabled: undefined },
    ],
  ])('offers nothing to %s', (_, overrides) => {
    expect(buildMarkUnreadChannelActionItem(buildParams(overrides))).toBeUndefined();
  });

  it('is not one of the default items', () => {
    const items = buildDefaultChannelActionItems(buildParams({}));

    expect(items.map((item) => item.id)).not.toContain('markUnread');
  });

  describe('context from useChannelActionItems', () => {
    beforeEach(() => {
      jest
        .spyOn(TranslationContext, 'useTranslationContext')
        .mockImplementation(() => ({ t }) as unknown as TranslationContextValue);
      jest.spyOn(useIsChannelMutedModule, 'useIsChannelMuted').mockReturnValue({
        createdAt: null,
        expiresAt: null,
        muted: false,
      });
      jest.spyOn(useMutedUsersModule, 'useMutedUsers').mockReturnValue([] as UserMuteResponse[]);
      jest.spyOn(useIsDirectChatModule, 'useIsDirectChat').mockReturnValue(false);
      jest
        .spyOn(useChannelActionsModule, 'useChannelActions')
        .mockReturnValue(createChannelActions());
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    const renderContext = (
      channel: Channel,
      membership: { user?: { id: string } } = { user: { id: 'current-user-id' } },
    ) => {
      jest
        .spyOn(useChannelMembershipStateModule, 'useChannelMembershipState')
        .mockReturnValue(membership as never);
      const getItems = jest.fn<
        ReturnType<GetChannelActionItems>,
        Parameters<GetChannelActionItems>
      >(({ defaultItems }) => defaultItems);
      renderHook(() =>
        useChannelActionItems({ channel, getChannelActionItems: getItems, surface: 'list' }),
      );
      return getItems.mock.calls.at(-1)?.[0].context;
    };

    it.each([
      ['a count', { unread_messages: 2 }, true],
      ['the mark without a message', { soft_unread: true, unread_messages: 0 }, true],
      ['neither', { unread_messages: 0 }, false],
    ])('reports hasUnread from %s', (_, ownRead, hasUnread) => {
      expect(renderContext(createChannelMock({ ownRead }))?.hasUnread).toBe(hasUnread);
    });

    it('reports membership and read events', () => {
      expect(renderContext(createChannelMock())).toMatchObject({
        isMember: true,
        readEventsEnabled: true,
      });
      expect(renderContext(createChannelMock({ readEventsEnabled: false }), {})).toMatchObject({
        isMember: false,
        readEventsEnabled: false,
      });
    });
  });
});
