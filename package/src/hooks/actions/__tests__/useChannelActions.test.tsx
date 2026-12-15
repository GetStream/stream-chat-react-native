import React, { PropsWithChildren } from 'react';

import { act, renderHook } from '@testing-library/react-native';
import type { Channel } from 'stream-chat';

import { ChatProvider } from '../../../contexts/chatContext/ChatContext';
import { TranslationProvider } from '../../../contexts/translationContext/TranslationContext';
import type { File } from '../../../types/types';
import { useChannelActions } from '../useChannelActions';

const imageFile: File = {
  name: 'avatar.png',
  size: 1024,
  type: 'image/png',
  uri: 'file:///tmp/avatar.png',
};

// Prose keys pass their English copy inline: a bare second argument, or — for plurals —
// `defaultValue_one` / `defaultValue_other` inside the options, selected by `count`. Without a
// provider the context default (`defaultTranslatorFunction`) resolves bare defaults but not the
// plural shape, so the notification messages asserted below need a real translator.
const t = ((key: string, defaultValueOrOptions?: string | Record<string, unknown>) => {
  if (typeof defaultValueOrOptions === 'string') {
    return defaultValueOrOptions;
  }
  if (defaultValueOrOptions) {
    const pluralDefault =
      defaultValueOrOptions.count === 1
        ? defaultValueOrOptions.defaultValue_one
        : defaultValueOrOptions.defaultValue_other;
    if (typeof pluralDefault === 'string') {
      return pluralDefault;
    }
  }
  return key;
}) as never;

const createWrapper =
  (client: unknown) =>
  ({ children }: PropsWithChildren) => (
    <ChatProvider value={{ client } as never}>
      <TranslationProvider
        value={{ t, tDateTimeParser: ((input: unknown) => input) as never, userLanguage: 'en' }}
      >
        {children}
      </TranslationProvider>
    </ChatProvider>
  );

const createClient = () => ({
  blockUser: jest.fn(),
  notifications: {
    add: jest.fn(),
    remove: jest.fn(),
    startTimeout: jest.fn(),
  },
  muteUser: jest.fn(),
  unblockUser: jest.fn(),
  unmuteUser: jest.fn(),
  uploadImage: jest.fn().mockResolvedValue({ file: 'https://cdn.example.com/uploaded.png' }),
  userId: 'current-user-id',
});

const createChannel = (client: ReturnType<typeof createClient>) =>
  ({
    addMembers: jest.fn(),
    archive: jest.fn(),
    getClient: () => client,
    mute: jest.fn(),
    pin: jest.fn(),
    removeMembers: jest.fn(),
    state: {
      members: {
        current: { user: { id: 'current-user-id' } },
        other: { user: { id: 'other-user-id', name: 'Other User' } },
      },
    },
    unarchive: jest.fn(),
    unmute: jest.fn(),
    unpin: jest.fn(),
    updatePartial: jest.fn().mockResolvedValue({}),
  }) as unknown as Channel;

describe('useChannelActions', () => {
  it('notifies when channel mute succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel();
    });

    expect(channel.mute).toHaveBeenCalledTimes(1);
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Channel muted',
      options: {
        severity: 'success',
        type: 'api:channel:mute:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies when channel mute fails', async () => {
    const error = new Error('mute failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.mute).mockRejectedValue(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel();
    });

    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to update channel mute status',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:mute:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies when a direct channel user is blocked', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.blockUser();
    });

    expect(client.blockUser).toHaveBeenCalledWith('other-user-id');
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'User blocked',
      options: {
        severity: 'success',
        type: 'api:user:block:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('calls onSuccess after a channel action succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel({ onSuccess });
    });

    expect(channel.mute).toHaveBeenCalledTimes(1);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('calls onSuccess after a direct-channel user action succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.blockUser({ onSuccess });
    });

    expect(client.blockUser).toHaveBeenCalledWith('other-user-id');
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('does not call onSuccess when the underlying action throws', async () => {
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.mute).mockRejectedValue(new Error('mute failed'));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel({ onSuccess });
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('calls onFailure with the thrown error when the underlying action throws', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const error = new Error('mute failed');
    jest.mocked(channel.mute).mockRejectedValue(error);
    const onSuccess = jest.fn();
    const onFailure = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel({ onFailure, onSuccess });
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(onFailure).toHaveBeenCalledWith(error);
  });

  it('does not call onFailure when the underlying action succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onFailure = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel({ onFailure });
    });

    expect(onFailure).not.toHaveBeenCalled();
  });

  it('does not call onSuccess when a direct-channel action short-circuits with no other user', async () => {
    const client = createClient();
    const channel = createChannel(client);
    // Force getOtherUserInDirectChannel to return undefined by collapsing to a single member.
    (channel.state.members as Record<string, unknown>) = {
      current: { user: { id: 'current-user-id' } },
    };
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.blockUser({ onSuccess });
    });

    expect(client.blockUser).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('notifies and calls channel.addMembers when adding members succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.addMembers(['u-1', 'u-2']);
    });

    expect(channel.addMembers).toHaveBeenCalledWith({ members: ['u-1', 'u-2'] });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: '{{count}} members added',
      options: {
        severity: 'success',
        type: 'api:channel:add-members:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies with originalError when adding members fails', async () => {
    const error = new Error('add failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.addMembers).mockRejectedValue(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.addMembers(['u-1']);
    });

    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to add members',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:add-members:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('calls onSuccess after addMembers succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.addMembers(['u-1'], { onSuccess });
    });

    expect(channel.addMembers).toHaveBeenCalledWith({ members: ['u-1'] });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('does not call onSuccess when addMembers rejects', async () => {
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.addMembers).mockRejectedValue(new Error('nope'));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.addMembers(['u-1'], { onSuccess });
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('notifies and calls channel.removeMembers when removing members succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.removeMembers(['u-1', 'u-2']);
    });

    expect(channel.removeMembers).toHaveBeenCalledWith({ members: ['u-1', 'u-2'] });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: '{{count}} members removed',
      options: {
        severity: 'success',
        type: 'api:channel:remove-members:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies with originalError when removing members fails', async () => {
    const error = new Error('remove failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.removeMembers).mockRejectedValue(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.removeMembers(['u-1']);
    });

    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to remove members',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:remove-members:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('does not call onSuccess when removeMembers rejects', async () => {
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.removeMembers).mockRejectedValue(new Error('nope'));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.removeMembers(['u-1'], { onSuccess });
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('notifies and calls channel.updatePartial when updateName succeeds', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateName('New name');
    });

    expect(channel.updatePartial).toHaveBeenCalledWith({ set: { name: 'New name' } });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Channel name updated',
      options: {
        severity: 'success',
        type: 'api:channel:update-name:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies with originalError when updateName fails', async () => {
    const error = new Error('rename failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.updatePartial).mockRejectedValue(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateName('New name');
    });

    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to update channel name',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:update-name:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('calls onSuccess after updateName succeeds and skips it on failure', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateName('New name', { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);

    jest.mocked(channel.updatePartial).mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      await result.current.updateName('Other name', { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('unsets the name when updateName is called with an empty string', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateName('');
    });

    expect(channel.updatePartial).toHaveBeenCalledWith({ unset: ['name'] });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Channel name updated',
      options: {
        severity: 'success',
        type: 'api:channel:update-name:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('unsets the name when updateName is called with a whitespace-only string', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateName('   ');
    });

    expect(channel.updatePartial).toHaveBeenCalledWith({ unset: ['name'] });
  });

  it('uploads image then patches channel and notifies on updateImage success', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(imageFile);
    });

    expect(client.uploadImage).toHaveBeenCalledWith({
      file: { name: 'avatar.png', type: 'image/png', uri: 'file:///tmp/avatar.png' },
    });
    expect(channel.updatePartial).toHaveBeenCalledWith({
      set: { image: 'https://cdn.example.com/uploaded.png' },
    });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Channel image updated',
      options: {
        severity: 'success',
        type: 'api:channel:update-image:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('uses doFileUploadRequest instead of client.uploadImage when provided', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const doFileUploadRequest = jest
      .fn()
      .mockResolvedValue({ file: 'https://cdn.custom.com/avatar.png' });
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(imageFile, undefined, doFileUploadRequest);
    });

    expect(doFileUploadRequest).toHaveBeenCalledWith(imageFile);
    expect(client.uploadImage).not.toHaveBeenCalled();
    expect(channel.updatePartial).toHaveBeenCalledWith({
      set: { image: 'https://cdn.custom.com/avatar.png' },
    });
  });

  it('notifies and skips channel.updatePartial when uploadImage rejects', async () => {
    const error = new Error('upload failed');
    const client = createClient();
    client.uploadImage.mockRejectedValueOnce(error);
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(imageFile);
    });

    expect(channel.updatePartial).not.toHaveBeenCalled();
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to update channel image',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:update-image:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies when uploadImage succeeds but channel.updatePartial rejects', async () => {
    const error = new Error('patch failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.updatePartial).mockRejectedValueOnce(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(imageFile);
    });

    expect(client.uploadImage).toHaveBeenCalledTimes(1);
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to update channel image',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:update-image:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('unsets the image and skips uploadImage when updateImage is called with null', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(null);
    });

    expect(client.uploadImage).not.toHaveBeenCalled();
    expect(channel.updatePartial).toHaveBeenCalledWith({ unset: ['image'] });
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Channel image updated',
      options: {
        severity: 'success',
        type: 'api:channel:update-image:success',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('notifies with originalError when updateImage(null) fails', async () => {
    const error = new Error('unset failed');
    const client = createClient();
    const channel = createChannel(client);
    jest.mocked(channel.updatePartial).mockRejectedValueOnce(error);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(null);
    });

    expect(client.uploadImage).not.toHaveBeenCalled();
    expect(client.notifications.add).toHaveBeenCalledWith({
      message: 'Failed to update channel image',
      options: {
        originalError: error,
        severity: 'error',
        type: 'api:channel:update-image:failed',
      },
      origin: {
        context: { channel },
        emitter: 'ChannelActions',
      },
    });
  });

  it('calls onSuccess after updateImage(null) succeeds and skips it on failure', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(null, { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);

    jest.mocked(channel.updatePartial).mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      await result.current.updateImage(null, { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('calls onSuccess for updateImage only after both upload and patch succeed', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.updateImage(imageFile, { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);

    client.uploadImage.mockRejectedValueOnce(new Error('nope'));
    await act(async () => {
      await result.current.updateImage(imageFile, { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);

    jest.mocked(channel.updatePartial).mockRejectedValueOnce(new Error('nope'));
    await act(async () => {
      await result.current.updateImage(imageFile, { onSuccess });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('resolves and notifies when called without options', async () => {
    const client = createClient();
    const channel = createChannel(client);
    const { result } = renderHook(() => useChannelActions(channel), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.muteChannel();
    });

    expect(channel.mute).toHaveBeenCalledTimes(1);
    expect(client.notifications.add).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Channel muted',
      }),
    );
  });

  describe('markRead and markUnread', () => {
    const createReadChannel = (client: ReturnType<typeof createClient>) => {
      const unreadStateSnapshot = {
        getLatestValue: jest.fn(() => ({
          firstUnreadMessageId: 'first-unread',
          lastReadAt: 1,
          lastReadMessageId: 'last-read',
          unreadCount: 3,
        })),
        next: jest.fn(),
      };
      const channel = {
        ...createChannel(client),
        markReadViaReporter: jest.fn().mockResolvedValue({}),
        markUnread: jest.fn().mockResolvedValue({}),
        messagePaginator: {
          latestMessage: { id: 'latest' },
          latestMessageAt: 5,
          unreadStateSnapshot,
        },
      } as unknown as Channel;
      return { channel, unreadStateSnapshot };
    };

    it('marks read through the reporter and clears the unread snapshot, without a notification', async () => {
      const client = createClient();
      const { channel, unreadStateSnapshot } = createReadChannel(client);
      const onSuccess = jest.fn();
      const { result } = renderHook(() => useChannelActions(channel), {
        wrapper: createWrapper(client),
      });

      await act(async () => {
        await result.current.markRead({ onSuccess });
      });

      expect(channel.markReadViaReporter).toHaveBeenCalledTimes(1);
      expect(unreadStateSnapshot.next).toHaveBeenCalledWith({
        firstUnreadMessageId: null,
        lastReadAt: 5,
        lastReadMessageId: 'latest',
        unreadCount: 0,
      });
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(client.notifications.add).not.toHaveBeenCalled();
    });

    it('marks the channel unread without a message, without a notification', async () => {
      const client = createClient();
      const { channel } = createReadChannel(client);
      const { result } = renderHook(() => useChannelActions(channel), {
        wrapper: createWrapper(client),
      });

      await act(async () => {
        await result.current.markUnread();
      });

      expect(channel.markUnread).toHaveBeenCalledWith();
      expect(client.notifications.add).not.toHaveBeenCalled();
    });

    it.each([
      [
        'markRead',
        'markReadViaReporter',
        'Failed to mark channel as read',
        'api:channel:markRead:failed',
      ],
      [
        'markUnread',
        'markUnread',
        'Failed to mark channel as unread',
        'api:channel:markUnread:failed',
      ],
    ] as const)('notifies when %s fails', async (action, method, message, type) => {
      const error = new Error('request failed');
      const client = createClient();
      const { channel, unreadStateSnapshot } = createReadChannel(client);
      jest.mocked(channel[method]).mockRejectedValue(error);
      const onFailure = jest.fn();
      const { result } = renderHook(() => useChannelActions(channel), {
        wrapper: createWrapper(client),
      });

      await act(async () => {
        await result.current[action]({ onFailure });
      });

      expect(unreadStateSnapshot.next).not.toHaveBeenCalled();
      expect(onFailure).toHaveBeenCalledWith(error);
      expect(client.notifications.add).toHaveBeenCalledWith({
        message,
        options: { originalError: error, severity: 'error', type },
        origin: { context: { channel }, emitter: 'ChannelActions' },
      });
    });
  });
});
