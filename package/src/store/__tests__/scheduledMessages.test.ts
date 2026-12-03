import type { ScheduledMessageResponse, TimestampNS } from 'stream-chat';

import { generateChannelResponse } from '../../mock-builders/generator/channel';
import { generateMember } from '../../mock-builders/generator/member';
import { generateMessage } from '../../mock-builders/generator/message';
import { generateUser } from '../../mock-builders/generator/user';
import { BetterSqlite } from '../../test-utils/BetterSqlite';
import { deleteMessagesForChannel } from '../apis/deleteMessagesForChannel';
import { deleteScheduledMessages } from '../apis/deleteScheduledMessages';
import { getChannelMessages } from '../apis/getChannelMessages';
import { getChannels } from '../apis/getChannels';
import { getScheduledMessages } from '../apis/getScheduledMessages';
import { selectMessageForId } from '../apis/queries/selectMessageById';
import { upsertChannels } from '../apis/upsertChannels';
import { upsertMessages } from '../apis/upsertMessages';
import { upsertScheduledMessages } from '../apis/upsertScheduledMessages';
import { SqliteClient } from '../SqliteClient';

/** Runs against real SQLite: a scheduled message is its scheduling row and its content row. */
describe('scheduled messages', () => {
  const cid = 'messaging:scheduled';
  const otherCid = 'messaging:other';
  const ava = generateUser({ id: 'ava', name: 'Ava' });

  const scheduledMessage = (
    data: Partial<ScheduledMessageResponse> = {},
  ): ScheduledMessageResponse => ({
    cid,
    created_at: 100 as TimestampNS,
    id: 'sm-1',
    message: { custom: {}, text: 'see you tomorrow' },
    scheduled_at: 5000 as TimestampNS,
    status: 'scheduled',
    updated_at: 200 as TimestampNS,
    user: ava,
    ...data,
  });

  const storeChannels = async (...cids: string[]) => {
    const channels = cids.map((channelCid) => {
      const channelResponse = generateChannelResponse({ members: [], messages: [] });
      channelResponse.channel.cid = channelCid;
      return channelResponse;
    });
    await upsertChannels({
      channels: channels as unknown as Parameters<typeof upsertChannels>[0]['channels'],
    });
  };

  beforeEach(async () => {
    await SqliteClient.initializeDatabase();
    await BetterSqlite.openDB();
    await storeChannels(cid);
  });

  afterEach(() => {
    BetterSqlite.dropAllTables();
    BetterSqlite.closeDB();
  });

  it('reads back a scheduled message as it was stored', async () => {
    const stored = scheduledMessage({
      channel: {
        cid,
        id: 'scheduled',
        member_count: 0,
        members: [],
        name: 'Planning',
        type: 'messaging',
      },
      failure_reason: 'channel_frozen',
      message: {
        attachments: [{ custom: {}, image_url: 'https://example.com/a.png', type: 'image' }],
        custom: { mood: 'sunny' },
        mentioned_users: ['ben'],
        parent_id: 'parent-1',
        quoted_message_id: 'quoted-1',
        shared_location: {
          created_by_device_id: 'device-1',
          end_at: 9000 as TimestampNS,
          latitude: 1.5,
          longitude: 2.5,
        },
        text: 'see you tomorrow',
        type: 'reply',
      },
      status: 'failed',
    });

    await upsertScheduledMessages({ scheduledMessages: [stored] });

    expect(await getScheduledMessages({})).toEqual([
      { ...stored, user: expect.objectContaining({ id: 'ava', name: 'Ava' }) },
    ]);
  });

  it('keeps a field of the message that has no column of its own', async () => {
    const message = {
      custom: {},
      html: '<p>see you tomorrow</p>',
      pinned: true,
      restricted_visibility: ['ben'],
      some_future_field: { nested: ['kept'] },
      text: 'see you tomorrow',
    } as ScheduledMessageResponse['message'];

    await upsertScheduledMessages({ scheduledMessages: [scheduledMessage({ message })] });

    const [stored] = await getScheduledMessages({});
    expect(stored.message).toEqual(message);
  });

  it('reads earliest first, by channel and status, up to the limit', async () => {
    await storeChannels(otherCid);
    await upsertScheduledMessages({
      scheduledMessages: [
        scheduledMessage({ id: 'late', scheduled_at: 3000 as TimestampNS }),
        scheduledMessage({ id: 'early', scheduled_at: 1000 as TimestampNS }),
        scheduledMessage({ id: 'failed', scheduled_at: 2000 as TimestampNS, status: 'failed' }),
        scheduledMessage({ cid: otherCid, id: 'elsewhere', scheduled_at: 500 as TimestampNS }),
      ],
    });

    const ids = (messages: ScheduledMessageResponse[]) => messages.map(({ id }) => id);

    expect(ids(await getScheduledMessages({}))).toEqual(['elsewhere', 'early', 'failed', 'late']);
    expect(ids(await getScheduledMessages({ cid }))).toEqual(['early', 'failed', 'late']);
    expect(ids(await getScheduledMessages({ statuses: ['failed'] }))).toEqual(['failed']);
    expect(ids(await getScheduledMessages({ cid, limit: 2 }))).toEqual(['early', 'failed']);
  });

  it('stores one whose channel is not stored, with its channel summary', async () => {
    const summary = {
      cid: otherCid,
      id: 'other',
      member_count: 2,
      members: [generateMember({ user: ava })],
      type: 'messaging',
    };
    await upsertScheduledMessages({
      scheduledMessages: [
        scheduledMessage({ channel: summary, cid: otherCid, id: 'unknown-channel' }),
        scheduledMessage({ id: 'known-channel' }),
      ],
    });

    const stored = await getScheduledMessages({});
    expect(stored.map(({ id }) => id)).toEqual(['known-channel', 'unknown-channel']);
    expect(stored[1].channel).toEqual(summary);
    expect(await BetterSqlite.selectFromTable('channels')).toHaveLength(1);
  });

  it('updates the status and clears the failure reason', async () => {
    await upsertScheduledMessages({
      scheduledMessages: [scheduledMessage({ failure_reason: 'banned', status: 'failed' })],
    });

    await upsertScheduledMessages({
      scheduledMessages: [scheduledMessage({ status: 'sending' })],
    });

    const [stored] = await getScheduledMessages({});
    expect(stored.status).toBe('sending');
    expect(stored).not.toHaveProperty('failure_reason');
  });

  it("returns each channel's scheduled messages with the channel", async () => {
    await storeChannels(otherCid);
    await upsertScheduledMessages({
      scheduledMessages: [
        scheduledMessage({ id: 'here' }),
        scheduledMessage({ cid: otherCid, id: 'elsewhere' }),
      ],
    });

    const channels = await getChannels({ channelIds: [cid, otherCid], userId: 'ava' });
    const byCid = Object.fromEntries(
      channels.map(({ channel, scheduled_messages }) => [
        channel?.cid,
        scheduled_messages?.map(({ id }) => id),
      ]),
    );

    expect(byCid).toEqual({ [cid]: ['here'], [otherCid]: ['elsewhere'] });
  });

  it("leaves scheduled messages out of the channel's messages", async () => {
    await upsertMessages({ messages: [generateMessage({ cid, id: 'sent', user: ava })] });
    await upsertScheduledMessages({ scheduledMessages: [scheduledMessage()] });

    const { [cid]: messages } = await getChannelMessages({ channelIds: [cid], userId: 'ava' });

    expect(messages.map(({ id }) => id)).toEqual(['sent']);
    expect(messages[0]).not.toHaveProperty('scheduledAt');
    expect(await selectMessageForId('sm-1')).toBeUndefined();
  });

  it('keeps scheduled messages when the channel is truncated', async () => {
    await upsertMessages({
      messages: [generateMessage({ cid, id: 'sent', timestamp: new Date(1000) })],
    });
    await upsertScheduledMessages({ scheduledMessages: [scheduledMessage()] });

    await deleteMessagesForChannel({ cid });

    expect((await getScheduledMessages({})).map(({ id }) => id)).toEqual(['sm-1']);
    const { [cid]: messages = [] } = await getChannelMessages({
      channelIds: [cid],
      userId: 'ava',
    });
    expect(messages).toEqual([]);
  });

  it('deletes scheduled messages, and never a sent message', async () => {
    await upsertMessages({ messages: [generateMessage({ cid, id: 'sent', user: ava })] });
    await upsertScheduledMessages({
      scheduledMessages: [scheduledMessage({ id: 'a' }), scheduledMessage({ id: 'b' })],
    });

    await deleteScheduledMessages({ ids: ['a', 'sent'] });

    expect((await getScheduledMessages({})).map(({ id }) => id)).toEqual(['b']);
    expect(
      await BetterSqlite.selectFromTable('messages').then((rows) =>
        rows.map(({ id }) => String(id)).sort(),
      ),
    ).toEqual(['sent']);
  });
});
