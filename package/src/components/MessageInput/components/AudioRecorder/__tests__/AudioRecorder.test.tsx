import { fireEvent, render, screen } from '@testing-library/react-native';

import { AccessibilityProvider } from '../../../../../contexts/accessibilityContext/AccessibilityContext';
import type { MessageInputContextValue } from '../../../../../contexts/messageInputContext/MessageInputContext';
import { MessageInputContext } from '../../../../../contexts/messageInputContext/MessageInputContext';
import { ThemeProvider } from '../../../../../contexts/themeContext/ThemeContext';
import { defaultTheme } from '../../../../../contexts/themeContext/utils/theme';
import { TranslationProvider } from '../../../../../contexts/translationContext/TranslationContext';
import { NativeHandlers } from '../../../../../native';
import { AudioRecorderManager } from '../../../../../state-store/audio-recorder-manager';
import { Streami18n } from '../../../../../utils/i18n/Streami18n';
import { AudioRecorder } from '../AudioRecorder';

const PAUSE_LABEL = 'Pause voice recording';
const RESUME_LABEL = 'Resume voice recording';
const STOP_LABEL = 'Stop voice recording';

const renderRecorder = async ({
  audioRecordingPauseEnabled,
  status,
}: {
  audioRecordingPauseEnabled: boolean;
  status: 'recording' | 'paused';
}) => {
  const audioRecorderManager = new AudioRecorderManager();
  audioRecorderManager.state.partialNext({ micLocked: true, status });
  const value = {
    audioRecorderManager,
    audioRecordingPauseEnabled,
    audioRecordingSendOnComplete: false,
    deleteVoiceRecording: jest.fn(),
    pauseVoiceRecording: jest.fn(),
    resumeVoiceRecording: jest.fn(),
    stopVoiceRecording: jest.fn(),
    uploadVoiceRecording: jest.fn(),
  };
  const translators = await new Streami18n().init();
  render(
    <ThemeProvider theme={defaultTheme}>
      <AccessibilityProvider value={{ enabled: true }}>
        <TranslationProvider value={{ ...translators, userLanguage: 'en' }}>
          <MessageInputContext.Provider value={value as unknown as MessageInputContextValue}>
            <AudioRecorder />
          </MessageInputContext.Provider>
        </TranslationProvider>
      </AccessibilityProvider>
    </ThemeProvider>,
  );
  return value;
};

describe('AudioRecorder pause and resume', () => {
  const originalAudioHandler = NativeHandlers.Audio;

  beforeEach(() => {
    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      pauseRecording: jest.fn(),
      resumeRecording: jest.fn(),
      startRecording: jest.fn(),
      stopRecording: jest.fn(),
    };
  });

  afterEach(() => {
    NativeHandlers.Audio = originalAudioHandler;
  });

  it('shows the stop button when pausing is not enabled', async () => {
    await renderRecorder({ audioRecordingPauseEnabled: false, status: 'recording' });

    expect(screen.getByLabelText(STOP_LABEL)).toBeTruthy();
    expect(screen.queryByLabelText(PAUSE_LABEL)).toBeNull();
  });

  it('shows the stop button when the audio library cannot pause', async () => {
    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording: jest.fn(),
      stopRecording: jest.fn(),
    };
    await renderRecorder({ audioRecordingPauseEnabled: true, status: 'recording' });

    expect(screen.getByLabelText(STOP_LABEL)).toBeTruthy();
    expect(screen.queryByLabelText(PAUSE_LABEL)).toBeNull();
  });

  it('pauses a locked recording when pausing is enabled', async () => {
    const { pauseVoiceRecording } = await renderRecorder({
      audioRecordingPauseEnabled: true,
      status: 'recording',
    });

    expect(screen.queryByLabelText(STOP_LABEL)).toBeNull();
    fireEvent.press(screen.getByLabelText(PAUSE_LABEL));

    expect(pauseVoiceRecording).toHaveBeenCalledTimes(1);
  });

  it('resumes a paused recording', async () => {
    const { resumeVoiceRecording } = await renderRecorder({
      audioRecordingPauseEnabled: true,
      status: 'paused',
    });

    fireEvent.press(screen.getByLabelText(RESUME_LABEL));

    expect(resumeVoiceRecording).toHaveBeenCalledTimes(1);
  });
});
