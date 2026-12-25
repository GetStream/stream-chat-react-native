import { render } from '@testing-library/react-native';

import { AudioPlayerContext } from '../../../../../contexts/audioPlayerContext/AudioPlayerContext';
import type { MessageInputContextValue } from '../../../../../contexts/messageInputContext/MessageInputContext';
import { MessageInputContext } from '../../../../../contexts/messageInputContext/MessageInputContext';
import { ThemeProvider } from '../../../../../contexts/themeContext/ThemeContext';
import { defaultTheme } from '../../../../../contexts/themeContext/utils/theme';
import { AudioPlayerPool } from '../../../../../state-store/audio-player-pool';
import { AudioRecorderManager } from '../../../../../state-store/audio-recorder-manager';
import { AudioRecordingPreview } from '../AudioRecordingPreview';

const RECORDING_URI = 'file:///recording.aac';

const renderPreview = (audioPlayerPool: AudioPlayerPool) => {
  const audioRecorderManager = new AudioRecorderManager();
  audioRecorderManager.state.partialNext({
    duration: 3000,
    recording: RECORDING_URI,
    status: 'paused',
  });
  return render(
    <ThemeProvider theme={defaultTheme}>
      <AudioPlayerContext.Provider value={{ audioPlayerPool }}>
        <MessageInputContext.Provider
          value={{ audioRecorderManager } as unknown as MessageInputContextValue}
        >
          <AudioRecordingPreview />
        </MessageInputContext.Provider>
      </AudioPlayerContext.Provider>
    </ThemeProvider>,
  );
};

describe('AudioRecordingPreview', () => {
  it('creates a fresh player each time a preview of the same recording mounts', () => {
    const audioPlayerPool = new AudioPlayerPool({ allowConcurrentAudioPlayback: false });

    const firstPreview = renderPreview(audioPlayerPool);
    const [firstPlayer] = audioPlayerPool.players;
    firstPreview.unmount();

    expect(audioPlayerPool.players).toHaveLength(0);

    renderPreview(audioPlayerPool);
    const [secondPlayer] = audioPlayerPool.players;

    expect(secondPlayer).toBeDefined();
    expect(secondPlayer).not.toBe(firstPlayer);
  });
});
