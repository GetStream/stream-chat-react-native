import type { StyleProp, ViewStyle } from 'react-native';

let AudioVideoComponent:
  | React.ComponentType<{
      onBuffer: () => void;
      onEnd: () => void;
      onError: (error: Error) => void;
      onLoad: () => void;
      onProgress: () => void;
      paused: boolean;
      ref: React.RefObject<any>;
      source: {
        uri: string;
      };
      style: StyleProp<ViewStyle>;
      audioOnly?: boolean;
      bufferConfig?: {
        bufferForPlaybackAfterRebufferMs?: number;
        bufferForPlaybackMs?: number;
        maxBufferMs?: number;
        minBufferMs?: number;
      };
      ignoreSilentSwitch?: 'ignore' | 'obey';
      repeat?: boolean;
      resizeMode?: string;
      rate?: number;
    }>
  | undefined;

try {
  const videoPackage = require('react-native-video');
  AudioVideoComponent = videoPackage.default;
} catch (_) {
  console.warn(
    'Video library is currently not installed. To allow in-app video playback, install the "react-native-video" package.',
  );
}

export default AudioVideoComponent;
