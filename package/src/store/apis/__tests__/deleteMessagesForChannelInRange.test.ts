import type { ChannelStateResponseFields, TimestampNS } from 'stream-chat';

import { generateChannelResponse } from '../../../mock-builders/generator/channel';
import { generateMessage } from '../../../mock-builders/generator/message';
import { BetterSqlite } from '../../../test-utils/BetterSqlite';
import { SqliteClient } from '../../SqliteClient';
import { deleteMessagesForChannelInRange } from '../deleteMessagesForChannelInRange';
import { upsertChannels } from '../upsertChannels';

// unix nanoseconds of minute `minute`, as the messages table stores `createdAt`
const at = (minute: number) => (Date.UTC(2026, 0, 1, 0, minute) * 1e6) as TimestampNS;

describe('deleteMessagesForChannelInRange', () => {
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
    cid = await storeChannel([1, 2, 3, 4]);
    otherCid = await storeChannel([3]);
  });

  afterEach(() => {
    BetterSqlite.dropAllTables();
    BetterSqlite.closeDB();
  });

  it('deletes the messages created after `after` and at or before `upTo`', async () => {
    await deleteMessagesForChannelInRange({ after: at(1), cid, upTo: at(3) });

    expect(await storedIds(cid)).toEqual(['m1', 'm4']);
  });

  it('deletes from the first message when there is no `after`', async () => {
    await deleteMessagesForChannelInRange({ after: null, cid, upTo: at(2) });

    expect(await storedIds(cid)).toEqual(['m3', 'm4']);
  });

  it('keeps the messages in `keepMessageIds`', async () => {
    await deleteMessagesForChannelInRange({
      after: at(1),
      cid,
      keepMessageIds: [`${cid}-m2`, `${cid}-m4`],
      upTo: at(4),
    });

    expect(await storedIds(cid)).toEqual(['m1', 'm2', 'm4']);
  });

  it("leaves other channels' messages", async () => {
    await deleteMessagesForChannelInRange({ after: at(1), cid, upTo: at(4) });

    expect(await storedIds(otherCid)).toEqual(['m3']);
  });

  it('only returns the query with execute=false', async () => {
    const queries = await deleteMessagesForChannelInRange({
      after: at(1),
      cid,
      execute: false,
      upTo: at(4),
    });

    expect(queries).toEqual([
      [
        'DELETE FROM messages WHERE cid = ? AND createdAt > ? AND createdAt <= ?',
        [cid, at(1), at(4)],
      ],
    ]);
    expect(await storedIds(cid)).toEqual(['m1', 'm2', 'm3', 'm4']);
  });
});
