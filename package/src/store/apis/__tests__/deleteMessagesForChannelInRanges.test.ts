import type { ChannelStateResponseFields, TimestampNS } from 'stream-chat';

import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMessage } from '../../../mock-builders/generator/message';
import { BetterSqlite } from '../../../test-utils/BetterSqlite';
import { SqliteClient } from '../../SqliteClient';
import { deleteMessagesForChannelInRanges } from '../deleteMessagesForChannelInRanges';
import { upsertChannels } from '../upsertChannels';

// unix nanoseconds of minute `minute`, as the messages table stores `createdAt`
const at = (minute: number) => (Date.UTC(2026, 0, 1, 0, minute) * 1e6) as TimestampNS;
const range = (from: number, to: number, fromInclusive = false) => ({
  from: at(from),
  from_inclusive: fromInclusive,
  to: at(to),
});

describe('deleteMessagesForChannelInRanges', () => {
  let cid: string;
  let otherCid: string;

  const storeChannel = async (minutes: number[]) => {
    const channelResponse = generateChannelResponse({ members: [], messages: [] });
    const channelCid = channelResponse.channel.cid as string;
    channelResponse.messages = minutes.map((minute) =>
      generateMessage({ cid: channelCid, created_at: at(minute), id: `${channelCid}-m${minute}` }),
    ) as unknown as typeof channelResponse.messages;
    await upsertChannels({
      channels: [channelResponse] as unknown as ChannelStateResponseFields[],
      isLatestMessagesSet: true,
    });
    return channelCid;
  };

  const storedIds = async (channelCid: string) =>
    (await BetterSqlite.selectFromTable<{ cid: string; id: string }>('messages'))
      .filter((row) => row.cid === channelCid)
      .map((row) => row.id.replace(`${channelCid}-`, ''))
      .sort();

  beforeEach(async () => {
    await SqliteClient.initializeDatabase();
    await BetterSqlite.openDB();
    cid = await storeChannel([1, 2, 3, 4, 5]);
    otherCid = await storeChannel([3]);
  });

  afterEach(() => {
    BetterSqlite.dropAllTables();
    BetterSqlite.closeDB();
  });

  it('deletes the messages created after `from` and at or before `to`', async () => {
    await deleteMessagesForChannelInRanges({ cid, hiddenRanges: [range(1, 3)] });

    expect(await storedIds(cid)).toEqual(['m1', 'm4', 'm5']);
  });

  it('deletes the message at `from` when the range includes it', async () => {
    await deleteMessagesForChannelInRanges({ cid, hiddenRanges: [range(1, 3, true)] });

    expect(await storedIds(cid)).toEqual(['m4', 'm5']);
  });

  it('deletes the messages of every range and keeps those between them', async () => {
    await deleteMessagesForChannelInRanges({
      cid,
      hiddenRanges: [range(0, 1, true), range(3, 5)],
    });

    expect(await storedIds(cid)).toEqual(['m2', 'm3']);
  });

  it('keeps the messages in `keepMessageIds`', async () => {
    await deleteMessagesForChannelInRanges({
      cid,
      hiddenRanges: [range(1, 4)],
      keepMessageIds: [`${cid}-m2`, `${cid}-m4`],
    });

    expect(await storedIds(cid)).toEqual(['m1', 'm2', 'm4', 'm5']);
  });

  it("leaves other channels' messages", async () => {
    await deleteMessagesForChannelInRanges({ cid, hiddenRanges: [range(1, 4)] });

    expect(await storedIds(otherCid)).toEqual(['m3']);
  });

  it('deletes nothing and returns no query for no ranges', async () => {
    expect(await deleteMessagesForChannelInRanges({ cid, hiddenRanges: [] })).toEqual([]);
    expect(await storedIds(cid)).toEqual(['m1', 'm2', 'm3', 'm4', 'm5']);
  });

  it('only returns the query with execute=false', async () => {
    const queries = await deleteMessagesForChannelInRanges({
      cid,
      execute: false,
      hiddenRanges: [range(0, 1, true), range(3, 5)],
    });

    expect(queries).toEqual([
      [
        'DELETE FROM messages WHERE cid = ? AND ((createdAt >= ? AND createdAt <= ?) OR (createdAt > ? AND createdAt <= ?))',
        [cid, at(0), at(1), at(3), at(5)],
      ],
    ]);
    expect(await storedIds(cid)).toEqual(['m1', 'm2', 'm3', 'm4', 'm5']);
  });
});
