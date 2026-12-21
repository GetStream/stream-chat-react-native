import type { TurboModule } from 'react-native';

import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  activateRecordingAudioSession(mode: string): Promise<void>;
  createResizedImage(
    uri: string,
    width: number,
    height: number,
    format: string,
    quality: number,
    mode: string,
    onlyScaleDown: boolean,
    rotation?: number,
    outputPath?: string | null,
    backgroundColor?: number | null,
  ): Promise<{
    base64: string;
    height: number;
    name: string;
  }>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('StreamChatReactNative');
