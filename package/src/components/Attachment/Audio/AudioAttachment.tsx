import type { RefObject } from 'react';
import React, { useEffect, useMemo } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { I18nManager, StyleSheet, Text, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

import type {
  LocalMessage,
  AudioAttachment as StreamAudioAttachment,
  VoiceRecordingAttachment as StreamVoiceRecordingAttachment,
} from 'stream-chat';
import {
  getAttachmentPreviewUrl,
  isLocalVoiceRecordingAttachment,
  isVoiceRecordingAttachment,
} from 'stream-chat';

import { PlayPauseButton } from './PlayPauseButton';

import { useChannelContext, useChatConfigContext, useTheme } from '../../../contexts';
import { useStableCallback } from '../../../hooks';
import { useAudioPlayer } from '../../../hooks/useAudioPlayer';
import type {
  SoundReturnType,
  VideoPayloadData,
  VideoProgressData,
  VideoSeekResponse,
} from '../../../native';
import { NativeHandlers } from '../../../native';
import type { AudioPlayerState } from '../../../state-store/audio-player';
import { primitives } from '../../../theme';
import type { AudioConfig } from '../../../types/types';
import { defaultHandlePlaybackStarted, markPlayedMessage } from '../../../utils/markPlayedMessage';
import { ProgressControl } from '../../ProgressControl/ProgressControl';
import { StableDurationLabel } from '../../ProgressControl/StableDurationLabel';
import { WaveProgressBar } from '../../ProgressControl/WaveProgressBar';
import { SpeedSettingsButton } from '../../ui/SpeedSettingsButton';

const ONE_HOUR_IN_MILLISECONDS = 3600 * 1000;
const ONE_SECOND_IN_MILLISECONDS = 1000;

dayjs.extend(duration);

const getAudioDurationLabel = (durationInMilliseconds: number) => {
  if (!durationInMilliseconds) {
    return '00:00';
  }

  return durationInMilliseconds / ONE_HOUR_IN_MILLISECONDS >= 1
    ? dayjs.duration(durationInMilliseconds, 'milliseconds').format('HH:mm:ss')
    : dayjs.duration(durationInMilliseconds, 'milliseconds').format('mm:ss');
};

export type AudioAttachmentType = AudioConfig &
  Pick<StreamAudioAttachment | StreamVoiceRecordingAttachment, 'asset_url' | 'title'> & {
    custom: StreamVoiceRecordingAttachment['custom'];
    id: string;
    type: 'audio' | 'voiceRecording';
  };

export type AudioAttachmentProps = {
  item: AudioAttachmentType;
  message?: LocalMessage;
  hideProgressBar?: boolean;
  showTitle?: boolean;
  /** Shows the speed settings button. Defaults to false. */
  showSpeedSettings?: boolean;
  testID?: string;
  /** Whether the attachment is shown as a preview in the message input. Defaults to false. */
  isPreview?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  indicator?: React.ReactNode;
  styles?: {
    container?: StyleProp<ViewStyle>;
    playPauseButton?: StyleProp<ViewStyle>;
    speedSettingsButton?: StyleProp<ViewStyle>;
    durationText?: StyleProp<TextStyle>;
    leftContainer?: StyleProp<TextStyle>;
  };
};

const audioPlayerSelector = (state: AudioPlayerState) => ({
  currentPlaybackRate: state.currentPlaybackRate,
  duration: state.duration,
  isPlaying: state.isPlaying,
  position: state.position,
  progress: state.progress,
});

/** Previews and plays audio and voice recording attachments. */
export const AudioAttachment = (props: AudioAttachmentProps) => {
  const soundRef = React.useRef<SoundReturnType | null>(null);
  const styles = useStyles();
  const {
    hideProgressBar = false,
    item,
    message,
    showSpeedSettings = false,
    showTitle = true,
    testID,
    isPreview = false,
    containerStyle,
    styles: stylesProps,
    indicator,
  } = props;
  const isVoiceRecording = isVoiceRecordingAttachment(item);
  const waveformData = item.custom?.waveform_data;
  const { channel } = useChannelContext();
  const { handlePlaybackStarted = defaultHandlePlaybackStarted } = useChatConfigContext();

  const onPlaybackStarted = useStableCallback(() => {
    if (!message) {
      return true;
    }
    return handlePlaybackStarted({
      attachment: item,
      markPlayed: () => markPlayedMessage(channel, message.id),
      message,
      player: audioPlayer,
    });
  });

  const audioPlayer = useAudioPlayer({
    duration: item.duration ?? item.custom?.duration ?? 0,
    mimeType: item.custom?.mime_type ?? '',
    // A preview belongs to no message, so playing it marks nothing.
    onPlaybackStarted: isPreview ? undefined : onPlaybackStarted,
    requester: isPreview
      ? 'preview'
      : message?.id && `${message?.parent_id ?? message?.id}${message?.id}`,
    type: isVoiceRecording ? 'voiceRecording' : 'audio',
    uri: getAttachmentPreviewUrl(item, item.asset_url) ?? '',
  });
  const { duration, isPlaying, position, progress, currentPlaybackRate } = useStateStore(
    audioPlayer.state,
    audioPlayerSelector,
  );

  // Initializes the player for native CLI apps.
  useEffect(() => {
    if (soundRef.current) {
      audioPlayer.initPlayer({ playerRef: soundRef.current });
    }
  }, [audioPlayer]);

  // A removed preview releases its player from the pool.
  useEffect(
    () => () => {
      if (isPreview) {
        audioPlayer.onRemove();
      }
    },
    [audioPlayer, isPreview],
  );

  /** Player callback for native CLI apps. */
  const handleLoad = (payload: VideoPayloadData) => {
    // Voice recordings carry the canonical duration in the attachment payload.
    if (isVoiceRecording) {
      return;
    }
    audioPlayer.duration = payload.duration * ONE_SECOND_IN_MILLISECONDS;
  };

  /** Player callback for native CLI apps. */
  const handleProgress = (data: VideoProgressData) => {
    const { currentTime } = data;
    audioPlayer.position = currentTime * ONE_SECOND_IN_MILLISECONDS;
  };

  /** Player callback for native CLI apps. */
  const onSeek = (seekResponse: VideoSeekResponse) => {
    audioPlayer.position = seekResponse.currentTime * ONE_SECOND_IN_MILLISECONDS;
  };

  const handlePlayPause = () => {
    audioPlayer.toggle();
  };

  const handleEnd = async () => {
    await audioPlayer.stop();
  };

  const dragStart = useStableCallback(() => {
    audioPlayer.pause();
  });

  const dragEnd = useStableCallback(async (currentProgress: number) => {
    const positionInSeconds = (currentProgress * duration) / ONE_SECOND_IN_MILLISECONDS;
    await audioPlayer.seek(positionInSeconds);
  });

  const onSpeedChangeHandler = async () => {
    await audioPlayer.changePlaybackRate();
  };

  const {
    theme: {
      audioAttachment: {
        container,
        centerContainer,
        audioInfo,
        leftContainer,
        progressControlContainer,
        progressDurationText,
        rightContainer,
      },
      semantics,
      messageComposer: {
        fileAttachmentUploadPreview: { filenameText },
      },
    },
  } = useTheme();

  const maxDurationLabel = useMemo(() => getAudioDurationLabel(duration), [duration]);

  const remainingDuration = useMemo(() => Math.max(duration - position, 0), [duration, position]);

  const progressDuration = useMemo(
    () => getAudioDurationLabel(remainingDuration || duration),
    [duration, remainingDuration],
  );

  return (
    <View
      accessibilityLabel='audio-attachment-preview'
      style={[styles.container, container, containerStyle, stylesProps?.container]}
      testID={testID}
    >
      <View style={[styles.leftContainer, stylesProps?.leftContainer, leftContainer]}>
        <PlayPauseButton
          isPlaying={isPlaying}
          accessibilityLabel='Play Pause Button'
          onPress={handlePlayPause}
          containerStyle={stylesProps?.playPauseButton}
        />
      </View>
      <View
        style={[
          styles.centerContainer,
          {
            flexGrow: 1,
            flexShrink: showTitle ? 1 : 0,
          },
          centerContainer,
        ]}
      >
        {showTitle ? (
          <Text
            accessibilityLabel='File Name'
            numberOfLines={1}
            style={[
              styles.filenameText,
              I18nManager.isRTL ? { writingDirection: 'rtl' } : { writingDirection: 'ltr' },
              filenameText,
            ]}
          >
            {isVoiceRecordingAttachment(item) || isLocalVoiceRecordingAttachment(item)
              ? 'Voice Message'
              : item.title}
          </Text>
        ) : null}

        {indicator ? (
          indicator
        ) : (
          <View style={[styles.audioInfo, audioInfo]}>
            <StableDurationLabel
              accessibilityLabel='Progress Duration'
              reserveLabel={maxDurationLabel}
              label={progressDuration}
              style={[styles.progressDurationText, progressDurationText, stylesProps?.durationText]}
              visibleStyle={{
                color: isPlaying ? semantics.accentPrimary : semantics.textSecondary,
              }}
            />
            {!hideProgressBar && (
              <View style={[styles.progressControlContainer, progressControlContainer]}>
                {waveformData ? (
                  <WaveProgressBar
                    isPlaying={isPlaying}
                    onEndDrag={dragEnd}
                    onStartDrag={dragStart}
                    progress={progress}
                    waveformData={waveformData}
                  />
                ) : (
                  <ProgressControl
                    isPlaying={isPlaying}
                    onEndDrag={dragEnd}
                    onStartDrag={dragStart}
                    progress={progress}
                    testID='progress-control'
                  />
                )}
              </View>
            )}
          </View>
        )}
        {NativeHandlers.Sound?.Player && (
          <NativeHandlers.Sound.Player
            onEnd={handleEnd}
            onLoad={handleLoad}
            onProgress={handleProgress}
            onSeek={onSeek}
            paused={!isPlaying}
            rate={currentPlaybackRate}
            soundRef={soundRef as RefObject<SoundReturnType>}
            testID='sound-player'
            uri={getAttachmentPreviewUrl(item, item.asset_url)}
          />
        )}
      </View>
      {showSpeedSettings && !indicator ? (
        <View style={[styles.rightContainer, rightContainer]}>
          <SpeedSettingsButton
            currentPlaybackRate={currentPlaybackRate}
            onPress={onSpeedChangeHandler}
            containerStyle={stylesProps?.speedSettingsButton}
          />
        </View>
      ) : null}
    </View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      container: {
        alignItems: 'center',
        flexDirection: 'row',
        padding: primitives.spacingSm,
        gap: primitives.spacingXs,
        minWidth: 256, // TODO: Fix this
        borderColor: semantics.borderCoreDefault,
        borderWidth: 1,
      },
      audioInfo: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: primitives.spacingXxs,
      },
      centerContainer: {
        gap: primitives.spacingXxs,
      },
      filenameText: {
        color: semantics.textPrimary,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightSemiBold,
        lineHeight: primitives.typographyLineHeightTight,
      },
      leftContainer: {},
      progressControlContainer: {
        flex: 1,
      },
      progressDurationText: {
        color: semantics.textPrimary,
        fontVariant: ['tabular-nums'],
        fontSize: primitives.typographyFontSizeXs,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightTight,
      },
      rightContainer: {},
    });
  }, [semantics]);
};

AudioAttachment.displayName = 'AudioAttachment{messageComposer{audioAttachment}}';
