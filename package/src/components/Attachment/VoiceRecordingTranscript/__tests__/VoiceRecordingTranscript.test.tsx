import React from 'react';

import { Pressable, Text } from 'react-native';

import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { Attachment as AttachmentType, Channel, LocalMessage, StreamChat } from 'stream-chat';

import { AudioPlayerProvider } from '../../../../contexts/audioPlayerContext/AudioPlayerContext';
import { ChannelProvider } from '../../../../contexts/channelContext/ChannelContext';
import type { ChannelContextValue } from '../../../../contexts/channelContext/ChannelContext';
import {
  type ComponentOverrides,
  WithComponents,
} from '../../../../contexts/componentsContext/ComponentsContext';
import type { MessageContextValue } from '../../../../contexts/messageContext/MessageContext';
import { MessageProvider } from '../../../../contexts/messageContext/MessageContext';
import type { MessagesContextValue } from '../../../../contexts/messagesContext/MessagesContext';
import { MessagesProvider } from '../../../../contexts/messagesContext/MessagesContext';
import {
  type OwnCapabilitiesContextValue,
  OwnCapabilitiesProvider,
} from '../../../../contexts/ownCapabilitiesContext/OwnCapabilitiesContext';
import { ThemeProvider } from '../../../../contexts/themeContext/ThemeContext';
import { initiateClientWithChannels } from '../../../../mock-builders/api/initiateClientWithChannels';
import { generateAudioAttachment } from '../../../../mock-builders/generator/attachment';
import { generateMessage } from '../../../../mock-builders/generator/message';
import { Attachment } from '../../Attachment';
import { FileAttachmentGroup } from '../../FileAttachmentGroup';

jest.mock('../../../../native.ts', () => {
  const { View } = require('react-native');

  return {
    isSoundPackageAvailable: jest.fn(() => true),
    isVideoPlayerAvailable: jest.fn(() => false),
    NativeHandlers: {
      SDK: 'stream-chat-react-native',
      Sound: { initializeSound: jest.fn(() => null), Player: View },
    },
  };
});

const LONG_TRANSCRIPT = Array.from({ length: 90 }, (_, i) => `word${i}`).join(' ');

const voiceRecording = (voice_transcript?: AttachmentType['voice_transcript']) =>
  generateAudioAttachment({
    duration: 8,
    type: 'voiceRecording',
    ...(voice_transcript && { voice_transcript }),
  });

describe('VoiceRecordingTranscript', () => {
  let client: StreamChat;
  let channel: Channel;

  beforeEach(async () => {
    ({
      channels: [channel],
      client,
    } = await initiateClientWithChannels());
    channel.data = {
      ...channel.data,
      own_capabilities: [...(channel.data?.own_capabilities ?? []), 'transcribe-voice-message'],
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const renderAttachment = ({
    attachment,
    canTranscribe = true,
    inGroup = false,
    isMyMessage = false,
    message: messageOverrides = {},
    overrides = {},
  }: {
    attachment: AttachmentType;
    canTranscribe?: boolean;
    isMyMessage?: boolean;
    message?: Partial<LocalMessage>;
    inGroup?: boolean;
    overrides?: ComponentOverrides;
  }) => {
    const message = generateMessage({
      attachments: [attachment],
      cid: channel.cid,
      id: 'm1',
      status: 'received',
      type: 'regular',
      ...messageOverrides,
    }) as LocalMessage;

    const tree = (attachmentToRender: AttachmentType, messageToRender: LocalMessage = message) => (
      <WithComponents overrides={overrides}>
        <ThemeProvider>
          <AudioPlayerProvider value={{ allowConcurrentAudioPlayback: false }}>
            <ChannelProvider value={{ channel } as unknown as ChannelContextValue}>
              <OwnCapabilitiesProvider
                value={{ transcribeVoiceMessage: canTranscribe } as OwnCapabilitiesContextValue}
              >
                <MessagesProvider
                  value={{ message: messageToRender } as unknown as MessagesContextValue}
                >
                  <MessageProvider
                    value={
                      {
                        files: [attachmentToRender],
                        isMyMessage,
                        message: { ...messageToRender, attachments: [attachmentToRender] },
                      } as unknown as MessageContextValue
                    }
                  >
                    {inGroup ? (
                      <FileAttachmentGroup />
                    ) : (
                      <Attachment attachment={attachmentToRender} index={0} />
                    )}
                  </MessageProvider>
                </MessagesProvider>
              </OwnCapabilitiesProvider>
            </ChannelProvider>
          </AudioPlayerProvider>
        </ThemeProvider>
      </WithComponents>
    );
    const result = render(tree(attachment));
    return {
      ...result,
      rerenderWith: (next: AttachmentType, nextMessage?: Partial<LocalMessage>) =>
        result.rerender(tree(next, { ...message, ...nextMessage })),
    };
  };

  it('shows a short transcript under the player, without a link', () => {
    renderAttachment({
      attachment: voiceRecording({ status: 'completed', text: 'Quick update on the brief.' }),
    });

    expect(screen.getByText('Transcript')).toBeTruthy();
    expect(screen.getByText('Quick update on the brief.')).toBeTruthy();
    expect(screen.queryByText('View full transcript')).toBeNull();
  });

  it('cuts a long transcript and opens the whole text in a sheet', async () => {
    renderAttachment({ attachment: voiceRecording({ text: LONG_TRANSCRIPT }) });

    const shown = screen.getByText(/…$/);
    expect(shown.props.children.length).toBeLessThanOrEqual(401);
    expect(screen.queryByText(LONG_TRANSCRIPT)).toBeNull();

    fireEvent.press(screen.getByText('View full transcript'));

    await waitFor(() => expect(screen.getByText(LONG_TRANSCRIPT)).toBeTruthy());
  });

  it('updates when the transcript arrives on a rendered voice recording', () => {
    const attachment = voiceRecording({ status: 'pending' });
    const { rerenderWith } = renderAttachment({ attachment });
    expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy();

    rerenderWith({
      ...attachment,
      voice_transcript: { status: 'completed', text: 'Arrived with message.updated' },
    });

    expect(screen.getByText('Arrived with message.updated')).toBeTruthy();
    expect(screen.queryByTestId('voice-recording-transcript-pending')).toBeNull();
  });

  it('updates inside a file attachment group when the transcript arrives', () => {
    const attachment = voiceRecording({ status: 'pending' });
    const { rerenderWith } = renderAttachment({ attachment, inGroup: true });
    expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy();

    rerenderWith({ ...attachment, voice_transcript: { status: 'failed', error: 'too_large' } });

    expect(screen.getByText('Transcript unavailable')).toBeTruthy();
  });

  it('shows "Transcribing…" while the server transcribes', () => {
    renderAttachment({ attachment: voiceRecording({ status: 'pending' }) });

    expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy();
    expect(screen.getAllByText('Transcribing…').length).toBeGreaterThan(0);
  });

  it.each([
    [{ error: 'too_large', status: 'failed' }, 'Transcript unavailable'],
    [{ status: 'failed' }, 'Transcript unavailable'],
    [{ status: 'completed' }, 'No speech detected'],
  ])('shows the final status of %j', (transcript, label) => {
    renderAttachment({ attachment: voiceRecording(transcript) });

    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.queryByText('Transcribe')).toBeNull();
  });

  it('shows no transcript block without a transcript or the capability', () => {
    renderAttachment({ attachment: voiceRecording(), canTranscribe: false });

    expect(screen.queryByText('Transcribe')).toBeNull();
    expect(screen.queryByTestId('voice-recording-transcript')).toBeNull();
  });

  it('offers no "Transcribe" in a disabled channel', () => {
    channel.data = { ...channel.data, disabled: true };
    renderAttachment({ attachment: voiceRecording() });

    expect(screen.queryByText('Transcribe')).toBeNull();
  });

  it.each([
    ['still sending', { status: 'sending' }],
    ['failed to send', { status: 'failed' }],
    ['deleted', { deleted_at: new Date() }],
    ['an error message', { type: 'error' }],
  ])('offers no "Transcribe" for a message %s', (_, message) => {
    renderAttachment({
      attachment: voiceRecording(),
      message: message as Partial<LocalMessage>,
    });

    expect(screen.queryByText('Transcribe')).toBeNull();
  });

  it('offers "Transcribe" once a sent voice recording reaches the server', () => {
    const attachment = voiceRecording();
    const { rerenderWith } = renderAttachment({
      attachment,
      inGroup: true,
      message: { status: 'sending' },
    });

    expect(screen.queryByText('Transcribe')).toBeNull();

    rerenderWith(attachment, { status: 'received' });

    expect(screen.getByText('Transcribe')).toBeTruthy();
  });

  it('shows no transcript block for an audio file', () => {
    renderAttachment({ attachment: generateAudioAttachment({ duration: 8 }) });

    expect(screen.queryByText('Transcribe')).toBeNull();
  });

  it('shows "Transcribing…" from the tap until the transcript arrives', async () => {
    const attachment = voiceRecording();
    jest.spyOn(client, 'transcribeMessage').mockResolvedValue({
      duration: '1ms',
      message: { attachments: [{ ...attachment, voice_transcript: { status: 'pending' } }] },
    } as never);
    const { rerenderWith } = renderAttachment({ attachment });

    fireEvent.press(screen.getByText('Transcribe'));

    expect(client.transcribeMessage).toHaveBeenCalledWith({ id: 'm1' });
    await waitFor(() =>
      expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy(),
    );
    expect(screen.queryByText('Transcribe')).toBeNull();

    rerenderWith({ ...attachment, voice_transcript: { status: 'pending' } });
    expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy();
    rerenderWith({ ...attachment, voice_transcript: { status: 'completed', text: 'Hello' } });
    expect(screen.getByText('Hello')).toBeTruthy();
  });

  it('offers "Transcribe" again after a failed request', async () => {
    jest.spyOn(client, 'transcribeMessage').mockRejectedValue(new Error('offline'));
    renderAttachment({ attachment: voiceRecording() });

    fireEvent.press(screen.getByText('Transcribe'));

    expect(client.transcribeMessage).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByText('Transcribe')).toBeTruthy());
    expect(screen.queryByTestId('voice-recording-transcript-pending')).toBeNull();
  });

  it('offers "Transcribe" again when the server does not start a transcript', async () => {
    const attachment = voiceRecording();
    jest
      .spyOn(client, 'transcribeMessage')
      .mockResolvedValue({ duration: '1ms', message: { attachments: [attachment] } } as never);
    renderAttachment({ attachment });

    fireEvent.press(screen.getByText('Transcribe'));

    expect(client.transcribeMessage).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByText('Transcribe')).toBeTruthy());
    expect(screen.queryByTestId('voice-recording-transcript-pending')).toBeNull();
  });

  it('keeps a request to its own message when the row is reused for another one', async () => {
    jest.spyOn(client, 'transcribeMessage').mockReturnValue(new Promise(() => undefined) as never);
    const { rerenderWith } = renderAttachment({ attachment: voiceRecording() });

    fireEvent.press(screen.getByText('Transcribe'));
    await waitFor(() =>
      expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy(),
    );

    rerenderWith(
      { ...voiceRecording(), asset_url: 'https://cdn.example.com/other.aac' },
      { id: 'm2' },
    );

    expect(screen.getByText('Transcribe')).toBeTruthy();
    expect(screen.queryByTestId('voice-recording-transcript-pending')).toBeNull();
  });

  it('requests a transcript from a custom "Transcribe" button', async () => {
    jest.spyOn(client, 'transcribeMessage').mockReturnValue(new Promise(() => undefined) as never);
    renderAttachment({
      attachment: voiceRecording(),
      overrides: {
        VoiceRecordingTranscribeButton: ({ onPress }) => (
          <Pressable onPress={onPress}>
            <Text>Get transcript</Text>
          </Pressable>
        ),
      },
    });

    fireEvent.press(screen.getByText('Get transcript'));

    expect(client.transcribeMessage).toHaveBeenCalledWith({ id: 'm1' });
    await waitFor(() =>
      expect(screen.getByTestId('voice-recording-transcript-pending')).toBeTruthy(),
    );
  });

  it('gives a custom "View full transcript" the attachment and its message', () => {
    const attachment = voiceRecording({ status: 'completed', text: LONG_TRANSCRIPT });
    renderAttachment({
      attachment,
      overrides: {
        VoiceRecordingTranscriptViewFullButton: ({ attachment: shown, message }) => (
          <Text>{`open ${message.id} ${shown.voice_transcript?.text === LONG_TRANSCRIPT}`}</Text>
        ),
      },
    });

    expect(screen.getByText('open m1 true')).toBeTruthy();
    expect(screen.queryByText('View full transcript')).toBeNull();
  });
});
