import type { ReadStateResponse, TimestampNS, UserResponse } from 'stream-chat';

import { generateChannelResponse } from '../../mock-builders/generator/channel';
import { generateUser } from '../../mock-builders/generator/user';
import { BetterSqlite } from '../../test-utils/BetterSqlite';
import { getReads } from '../apis/getReads';
import { upsertChannels } from '../apis/upsertChannels';
import { upsertReads } from '../apis/upsertReads';
import { SqliteClient } from '../SqliteClient';

/** Runs against real SQLite, where an upsert leaves out the columns a write does not carry. */
describe('soft unread on stored reads', () => {
  const cid = 'messaging:soft-unread';
  const user = generateUser({ id: 'ava' }) as UserResponse;
  const read = (fields: Partial<ReadStateResponse>): ReadStateResponse => ({
    last_read: 1_000 as TimestampNS,
    last_read_message_id: 'last-read',
    unread_messages: 0,
    user,
    ...fields,
  });
  const storedRead = async () => (await getReads({ channelIds: [cid] }))[cid]?.[0];

  beforeEach(async () => {
    await SqliteClient.initializeDatabase();
    await BetterSqlite.openDB();
    const channelResponse = generateChannelResponse({ members: [], messages: [] });
    channelResponse.channel.cid = cid;
    await upsertChannels({
      channels: [channelResponse] as unknown as Parameters<typeof upsertChannels>[0]['channels'],
    });
  });

  afterEach(() => {
    BetterSqlite.dropAllTables();
    BetterSqlite.closeDB();
  });

  it('reads a row stored without the flag as not soft unread', async () => {
    await upsertReads({ cid, reads: [read({})] });

    expect(await storedRead()).toMatchObject({ soft_unread: false });
  });

  it('stores the flag with the read position unchanged, and clears it on a write with false', async () => {
    await upsertReads({ cid, reads: [read({ soft_unread: true })] });
    expect(await storedRead()).toMatchObject({
      last_read: 1_000,
      last_read_message_id: 'last-read',
      soft_unread: true,
      unread_messages: 0,
    });

    await upsertReads({
      cid,
      reads: [read({ last_read: 2_000 as TimestampNS, soft_unread: false })],
    });
    expect(await storedRead()).toMatchObject({ last_read: 2_000, soft_unread: false });
  });

  it('clears a stored flag when a channel query returns the row without it', async () => {
    await upsertReads({ cid, reads: [read({ soft_unread: true })] });

    const channelResponse = generateChannelResponse({ members: [], messages: [] });
    channelResponse.channel.cid = cid;
    channelResponse.read = [read({})];
    await upsertChannels({
      channels: [channelResponse] as unknown as Parameters<typeof upsertChannels>[0]['channels'],
    });

    expect(await storedRead()).toMatchObject({ soft_unread: false });
  });
});
