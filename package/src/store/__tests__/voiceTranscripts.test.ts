import type { Attachment, LocalMessage } from 'stream-chat';

import { generateChannelResponse } from '../../mock-builders/generator/channel';
import { generateMessage } from '../../mock-builders/generator/message';
import { generateUser } from '../../mock-builders/generator/user';
import { BetterSqlite } from '../../test-utils/BetterSqlite';
import { updateMessage } from '../apis/updateMessage';
import { upsertChannels } from '../apis/upsertChannels';
import { upsertMessages } from '../apis/upsertMessages';
import { mapStorableToMessage } from '../mappers/mapStorableToMessage';
import { mapUserToStorable } from '../mappers/mapUserToStorable';
import { SqliteClient } from '../SqliteClient';

/**
 * A voice recording's transcript is part of its attachment, so it is stored with the message row:
 * a transcript that arrives with `message.updated` must still be there after a cold start offline.
 */
describe('voice transcripts in the offline DB', () => {
  const cid = 'messaging:transcripts';
  const ava = generateUser({ id: 'ava', name: 'Ava' });

  const recording = (voice_transcript?: Attachment['voice_transcript']): Attachment => ({
    asset_url: 'https://cdn.example.com/note.aac',
    custom: {},
    type: 'voiceRecording',
    ...(voice_transcript && { voice_transcript }),
  });

  const readStoredMessage = async () => {
    const [row] = (await BetterSqlite.selectFromTable('messages')) as Array<
      Parameters<typeof mapStorableToMessage>[0]['messageRow']
    >;
    return mapStorableToMessage({
      messageRow: { ...row, user: mapUserToStorable(ava) },
      pollRow: undefined as never,
      userId: 'ava',
    });
  };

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

  it('replaces a pending transcript with the one message.updated brings', async () => {
    const message = generateMessage({
      attachments: [recording({ status: 'pending' })],
      cid,
      id: 'voice',
      user: ava,
    }) as LocalMessage;
    await upsertMessages({ messages: [message] });
    expect((await readStoredMessage()).attachments?.[0].voice_transcript).toEqual({
      status: 'pending',
    });

    const transcript = {
      languages: [{ code: 'en' }],
      status: 'completed',
      text: 'Quick update on the brief.',
    };
    await updateMessage({
      message: { ...message, attachments: [recording(transcript)] },
    });

    expect((await readStoredMessage()).attachments?.[0].voice_transcript).toEqual(transcript);
  });

  it('stores a transcript requested on demand for a recording that had none', async () => {
    const message = generateMessage({
      attachments: [recording()],
      cid,
      id: 'voice',
      user: ava,
    }) as LocalMessage;
    await upsertMessages({ messages: [message] });
    expect((await readStoredMessage()).attachments?.[0]).not.toHaveProperty('voice_transcript');

    const transcript = { error: 'unavailable', status: 'failed' };
    await updateMessage({ message: { ...message, attachments: [recording(transcript)] } });

    expect((await readStoredMessage()).attachments?.[0].voice_transcript).toEqual(transcript);
  });
});
