import { dateToNs } from 'stream-chat';
import type { Channel, ChannelConfigWithInfo, LocalMessage, UserResponse } from 'stream-chat';

import { isOwnMessageWindowExpired } from '../isOwnMessageWindowExpired';

const NOW = new Date('2026-12-07T12:00:00.000Z').getTime();

const createChannel = ({
  config = { message_delete_window: 30, message_edit_window: 30 },
  ownCapabilities = [],
}: {
  config?: Partial<ChannelConfigWithInfo>;
  ownCapabilities?: string[];
} = {}) =>
  ({
    getClient: () => ({ userId: 'me' }),
    serverConfig: config,
    state: { getLatestValue: () => ({ ownCapabilities }) },
  }) as unknown as Channel;

const createMessage = (overrides?: Partial<LocalMessage>) =>
  ({
    created_at: dateToNs(new Date(NOW - 60 * 1000)),
    id: 'message-id',
    status: 'received',
    type: 'regular',
    user: { id: 'me' } as UserResponse,
    ...overrides,
  }) as LocalMessage;

describe('isOwnMessageWindowExpired', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('is expired once the message is older than the window', () => {
    expect(isOwnMessageWindowExpired(createChannel(), createMessage(), 'edit')).toBe(true);
    expect(isOwnMessageWindowExpired(createChannel(), createMessage(), 'delete')).toBe(true);
  });

  it('reads the window of the action only', () => {
    const channel = createChannel({
      config: { message_delete_window: 30, message_edit_window: 120 },
    });
    expect(isOwnMessageWindowExpired(channel, createMessage(), 'edit')).toBe(false);
    expect(isOwnMessageWindowExpired(channel, createMessage(), 'delete')).toBe(true);
  });

  it('allows the action at exactly the window', () => {
    const channel = createChannel({ config: { message_edit_window: 60 } });
    expect(isOwnMessageWindowExpired(channel, createMessage(), 'edit')).toBe(false);
  });

  it('is never expired without a window', () => {
    const message = createMessage();
    expect(
      isOwnMessageWindowExpired(
        createChannel({ config: { message_edit_window: 0 } }),
        message,
        'edit',
      ),
    ).toBe(false);
    expect(isOwnMessageWindowExpired(createChannel({ config: {} }), message, 'edit')).toBe(false);
    expect(
      isOwnMessageWindowExpired(
        { ...createChannel(), serverConfig: undefined } as unknown as Channel,
        message,
        'edit',
      ),
    ).toBe(false);
  });

  it('does not apply to messages of other users', () => {
    const message = createMessage({ user: { id: 'someone-else' } as UserResponse });
    expect(isOwnMessageWindowExpired(createChannel(), message, 'edit')).toBe(false);
  });

  it('does not apply when the user can edit or delete any message', () => {
    expect(
      isOwnMessageWindowExpired(
        createChannel({ ownCapabilities: ['update-any-message'] }),
        createMessage(),
        'edit',
      ),
    ).toBe(false);
    expect(
      isOwnMessageWindowExpired(
        createChannel({ ownCapabilities: ['delete-any-message'] }),
        createMessage(),
        'delete',
      ),
    ).toBe(false);
  });

  it('does not apply to messages the server does not have', () => {
    expect(
      isOwnMessageWindowExpired(createChannel(), createMessage({ type: 'error' }), 'edit'),
    ).toBe(false);
    expect(
      isOwnMessageWindowExpired(createChannel(), createMessage({ status: 'failed' }), 'edit'),
    ).toBe(false);
  });

  it('applies to a message whose edit failed', () => {
    const message = createMessage({
      message_text_updated_at: dateToNs(new Date(NOW - 10 * 1000)),
      status: 'failed',
    });
    expect(isOwnMessageWindowExpired(createChannel(), message, 'edit')).toBe(true);
  });
});
