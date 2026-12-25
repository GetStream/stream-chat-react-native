import {
  type DraftResponse,
  type EnrichedCollectionResponse,
  type LocalMessage,
  type MessageResponse,
  msToNs,
  type ScheduledMessageResponse,
  type TimestampNS,
} from 'stream-chat';

import { generateChannelResponse } from '../../mock-builders/generator/channel';
import { generateMessage } from '../../mock-builders/generator/message';
import { generateUser } from '../../mock-builders/generator/user';
import { BetterSqlite } from '../../test-utils/BetterSqlite';
import { getChannelMessages } from '../apis/getChannelMessages';
import { getDraft } from '../apis/getDraft';
import { getScheduledMessages } from '../apis/getScheduledMessages';
import { updateMessage } from '../apis/updateMessage';
import { upsertChannels } from '../apis/upsertChannels';
import { upsertDraft } from '../apis/upsertDraft';
import { upsertMessages } from '../apis/upsertMessages';
import { upsertScheduledMessages } from '../apis/upsertScheduledMessages';
import { SqliteClient } from '../SqliteClient';

/** Runs against real SQLite: references and their resolved collections must survive a cold start. */
describe('collection references', () => {
  const cid = 'messaging:collection-refs';
  const ava = generateUser({ id: 'ava', name: 'Ava' });

  const entry = (ref: string, title: string, updatedAt = 1): EnrichedCollectionResponse => {
    const [name, id] = ref.split(':');
    return { custom: { title }, id, name, status: 'ok', updated_at: msToNs(updatedAt) };
  };

  const storeChannel = async () => {
    const channelResponse = generateChannelResponse({ members: [], messages: [] });
    channelResponse.channel.cid = cid;
    await upsertChannels({
      channels: [channelResponse] as unknown as Parameters<typeof upsertChannels>[0]['channels'],
    });
  };

  const readMessage = async (id: string) => {
    const messages = await getChannelMessages({ channelIds: [cid], userId: 'ava' });
    const message = messages[cid]?.find((candidate) => candidate.id === id);
    if (!message) throw new Error(`message ${id} is not stored`);
    return message;
  };

  const storedRow = async (id: string) => {
    const rows = await BetterSqlite.selectFromTable<{
      collectionRefs: string | null;
      extraData: string;
      id: string;
    }>('messages');
    const row = rows.find((candidate) => candidate.id === id);
    if (!row) throw new Error(`message ${id} is not stored`);
    return { ...row, extraData: JSON.parse(row.extraData) };
  };

  const storedCollections = () =>
    BetterSqlite.selectFromTable<{ ref: string; status: string; updatedAt: number | null }>(
      'collections',
    );

  beforeEach(async () => {
    await SqliteClient.initializeDatabase();
    await BetterSqlite.openDB();
  });

  afterEach(() => {
    BetterSqlite.dropAllTables();
    BetterSqlite.closeDB();
  });

  it("keeps a message's references, its resolved collections and its quoted message's", async () => {
    await storeChannel();
    const quoted = generateMessage({
      cid,
      collection_refs: ['restaurants:noma'],
      collections: { 'restaurants:noma': entry('restaurants:noma', 'Noma') },
      id: 'quoted',
      user: ava,
    });
    await upsertMessages({
      messages: [
        quoted,
        generateMessage({
          cid,
          collection_refs: ['movies:dune', 'movies:gone'],
          collections: {
            'movies:dune': entry('movies:dune', 'Dune'),
            'movies:gone': { id: 'gone', name: 'movies', status: 'notfound' },
          },
          id: 'with-refs',
          quoted_message: quoted,
          quoted_message_id: 'quoted',
          user: ava,
        }) as LocalMessage,
      ],
    });

    const message = await readMessage('with-refs');

    expect(message.collection_refs).toEqual(['movies:dune', 'movies:gone']);
    expect(message.collections?.['movies:dune']).toMatchObject({
      custom: { title: 'Dune' },
      status: 'ok',
    });
    expect(message.collections?.['movies:gone']?.status).toBe('notfound');
    expect(message.quoted_message?.collections?.['restaurants:noma']?.custom).toEqual({
      title: 'Noma',
    });
  });

  it('replaces the stored collections when an updated copy of the message arrives', async () => {
    await storeChannel();
    const message = generateMessage({
      cid,
      collection_refs: ['movies:dune'],
      collections: { 'movies:dune': entry('movies:dune', 'Dune') },
      id: 'updated',
      user: ava,
    });
    await upsertMessages({ messages: [message] });

    await updateMessage({
      message: {
        ...message,
        collections: { 'movies:dune': entry('movies:dune', 'Dune: Part One', 2) },
      } as unknown as MessageResponse,
    });

    expect((await readMessage('updated')).collections?.['movies:dune']).toMatchObject({
      custom: { title: 'Dune: Part One' },
      updated_at: msToNs(2),
    });
  });

  it('keeps the resolved collections in their own table, not on the message rows', async () => {
    await storeChannel();
    const quoted = generateMessage({
      cid,
      collection_refs: ['restaurants:noma'],
      collections: { 'restaurants:noma': entry('restaurants:noma', 'Noma') },
      id: 'quoted-row',
      user: ava,
    });
    await upsertMessages({
      messages: [
        generateMessage({
          cid,
          collection_refs: ['movies:dune'],
          collections: { 'movies:dune': entry('movies:dune', 'Dune') },
          id: 'row',
          quoted_message: quoted,
          quoted_message_id: 'quoted-row',
          user: ava,
        }) as LocalMessage,
      ],
    });

    const { collectionRefs, extraData } = await storedRow('row');

    expect(collectionRefs).toBe(JSON.stringify(['movies:dune']));
    expect(extraData.collection_refs).toBeUndefined();
    expect(extraData.collections).toBeUndefined();
    expect(extraData.quoted_message.collection_refs).toEqual(['restaurants:noma']);
    expect(extraData.quoted_message.collections).toBeUndefined();
    expect((await storedCollections()).map(({ ref }) => ref).sort()).toEqual([
      'movies:dune',
      'restaurants:noma',
    ]);
  });

  it('shows the newest stored copy of a collection on every message that references it', async () => {
    await storeChannel();
    await upsertMessages({
      messages: [
        generateMessage({
          cid,
          collection_refs: ['movies:dune'],
          collections: { 'movies:dune': entry('movies:dune', 'Dune', 1) },
          id: 'older-message',
          user: ava,
        }),
      ],
    });
    await upsertMessages({
      messages: [
        generateMessage({
          cid,
          collection_refs: ['movies:dune'],
          collections: { 'movies:dune': entry('movies:dune', 'Dune: Part Two', 2) },
          id: 'newer-message',
          user: ava,
        }),
      ],
    });

    expect((await readMessage('older-message')).collections?.['movies:dune']?.custom).toEqual({
      title: 'Dune: Part Two',
    });
  });

  it('does not let an older copy of a collection replace a newer stored one', async () => {
    await storeChannel();
    const message = generateMessage({
      cid,
      collection_refs: ['movies:dune'],
      collections: { 'movies:dune': entry('movies:dune', 'Dune: Part Two', 2) },
      id: 'stale-copy',
      user: ava,
    });
    await upsertMessages({ messages: [message] });

    await updateMessage({
      message: {
        ...message,
        collections: { 'movies:dune': entry('movies:dune', 'Dune', 1) },
      } as unknown as MessageResponse,
    });

    expect((await readMessage('stale-copy')).collections?.['movies:dune']).toMatchObject({
      custom: { title: 'Dune: Part Two' },
      updated_at: msToNs(2),
    });
  });

  it('replaces a stored collection that is no longer found, and drops its data', async () => {
    await storeChannel();
    const message = generateMessage({
      cid,
      collection_refs: ['movies:dune'],
      collections: { 'movies:dune': entry('movies:dune', 'Dune', 2) },
      id: 'deleted-collection',
      user: ava,
    });
    await upsertMessages({ messages: [message] });

    await updateMessage({
      message: {
        ...message,
        collections: { 'movies:dune': { id: 'dune', name: 'movies', status: 'notfound' } },
      } as unknown as MessageResponse,
    });

    const collection = (await readMessage('deleted-collection')).collections?.['movies:dune'];
    expect(collection?.status).toBe('notfound');
    expect(collection?.custom).toBeUndefined();
  });

  it('keeps the stored collections when a copy whose lookup failed arrives', async () => {
    await storeChannel();
    const message = generateMessage({
      cid,
      collection_refs: ['movies:dune'],
      collections: { 'movies:dune': entry('movies:dune', 'Dune') },
      id: 'lookup-failed',
      user: ava,
    });
    await upsertMessages({ messages: [message] });

    await upsertMessages({ messages: [{ ...message, collections: undefined }] });

    expect((await readMessage('lookup-failed')).collections?.['movies:dune']?.custom).toEqual({
      title: 'Dune',
    });
  });

  it('reads a message whose references have no stored collections back without collections', async () => {
    await storeChannel();
    await upsertMessages({
      messages: [
        generateMessage({
          cid,
          collection_refs: ['movies:unseen'],
          id: 'never-resolved',
          user: ava,
        }),
      ],
    });

    const message = await readMessage('never-resolved');

    expect(message.collection_refs).toEqual(['movies:unseen']);
    expect(message).not.toHaveProperty('collections');
  });

  it("clears a message's stored references when an updated copy no longer has any", async () => {
    await storeChannel();
    const message = generateMessage({
      cid,
      collection_refs: ['movies:dune'],
      collections: { 'movies:dune': entry('movies:dune', 'Dune') },
      id: 'refs-removed',
      user: ava,
    });
    await upsertMessages({ messages: [message] });

    await updateMessage({
      message: { ...message, collection_refs: [], collections: {} } as unknown as MessageResponse,
    });
    expect((await storedRow('refs-removed')).collectionRefs).toBeNull();
    expect(await readMessage('refs-removed')).not.toHaveProperty('collection_refs');

    await upsertMessages({ messages: [message] });
    await upsertMessages({ messages: [{ ...message, collection_refs: undefined }] });
    expect((await storedRow('refs-removed')).collectionRefs).toBeNull();
  });

  it("puts the stored collections back on a draft's quoted message", async () => {
    await storeChannel();
    const quoted = generateMessage({
      cid,
      collection_refs: ['restaurants:noma'],
      collections: { 'restaurants:noma': entry('restaurants:noma', 'Noma') },
      id: 'draft-quoted',
      user: ava,
    });
    const draft = {
      channel_cid: cid,
      created_at: new Date().toISOString(),
      message: { id: 'quoting-draft', quoted_message_id: 'draft-quoted', text: 'Here?' },
      quoted_message: quoted,
    } as unknown as DraftResponse;

    await upsertDraft({ draft });

    const storedDraft = await getDraft({ cid, userId: 'ava' });
    expect(storedDraft?.quoted_message?.collections?.['restaurants:noma']?.custom).toEqual({
      title: 'Noma',
    });
  });

  it("keeps a draft's references", async () => {
    await storeChannel();
    const draft = {
      channel_cid: cid,
      created_at: new Date().toISOString(),
      message: {
        collection_refs: ['restaurants:noma', 'movies:dune'],
        id: 'draft',
        text: 'Dinner?',
      },
    } as unknown as DraftResponse;

    await upsertDraft({ draft });

    const storedDraft = await getDraft({ cid, userId: 'ava' });
    expect(storedDraft?.message.collection_refs).toEqual(['restaurants:noma', 'movies:dune']);
  });

  it("clears a draft's stored references when it is saved again without them", async () => {
    await storeChannel();
    const draft = (collection_refs?: string[]) =>
      ({
        channel_cid: cid,
        created_at: new Date().toISOString(),
        message: { collection_refs, id: 'edited-draft', text: 'Dinner?' },
      }) as unknown as DraftResponse;

    await upsertDraft({ draft: draft(['restaurants:noma']) });
    await upsertDraft({ draft: draft() });

    const storedDraft = await getDraft({ cid, userId: 'ava' });
    expect(storedDraft?.message.collection_refs).toBeUndefined();
  });

  it('reads a draft without references back without the field', async () => {
    await storeChannel();
    const draft = {
      channel_cid: cid,
      created_at: new Date().toISOString(),
      message: { id: 'plain-draft', text: 'Hi' },
    } as unknown as DraftResponse;

    await upsertDraft({ draft });

    const storedDraft = await getDraft({ cid, userId: 'ava' });
    expect(storedDraft?.message.text).toBe('Hi');
    expect(storedDraft?.message.collection_refs).toBeUndefined();
  });

  it("keeps a scheduled message's references, and clears them when it is stored again without", async () => {
    await storeChannel();
    const scheduled = (collection_refs?: string[]): ScheduledMessageResponse => ({
      cid,
      created_at: 100 as TimestampNS,
      id: 'scheduled-with-refs',
      message: { collection_refs, custom: {}, text: 'Dinner on Monday?' },
      scheduled_at: 5000 as TimestampNS,
      status: 'scheduled',
      updated_at: 200 as TimestampNS,
      user: ava,
    });

    await upsertScheduledMessages({ scheduledMessages: [scheduled(['restaurants:noma'])] });
    const [stored] = await getScheduledMessages({ cid });
    expect(stored?.message.collection_refs).toEqual(['restaurants:noma']);

    await upsertScheduledMessages({ scheduledMessages: [scheduled()] });
    const [restored] = await getScheduledMessages({ cid });
    expect(restored?.message).not.toHaveProperty('collection_refs');
  });
});
