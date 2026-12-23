import React, { useCallback, useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';
import dayjs from 'dayjs';

import { Button } from '../../../../components/ui';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import type { MessageInputContextValue } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';

import type { IconProps } from '../../../../icons/utils/base';
import { isAudioRecordingPauseAvailable, NativeHandlers } from '../../../../native';
import type { AudioRecorderManagerState } from '../../../../state-store/audio-recorder-manager';
import { primitives } from '../../../../theme';
import { useNotificationApi } from '../../../Notifications';

type AudioRecorderPropsWithContext = Pick<
  MessageInputContextValue,
  | 'audioRecorderManager'
  | 'audioRecordingPauseEnabled'
  | 'audioRecordingSendOnComplete'
  | 'pauseVoiceRecording'
  | 'resumeVoiceRecording'
  | 'stopVoiceRecording'
  | 'deleteVoiceRecording'
  | 'uploadVoiceRecording'
> &
  Pick<AudioRecorderManagerState, 'duration' | 'micLocked' | 'status'> & {
    /** Style of the slide to cancel container. */
    slideToCancelStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  };

const StopRecording = ({
  stopVoiceRecordingHandler,
}: {
  stopVoiceRecordingHandler: () => Promise<void>;
}) => {
  const { icons } = useComponentsContext();
  const {
    theme: { semantics },
  } = useTheme();
  const onStopVoiceRecording = () => {
    NativeHandlers.triggerHaptic('impactMedium');
    stopVoiceRecordingHandler();
  };

  const StopIcon = useCallback(
    (props: IconProps) => <icons.Stop {...props} fill={semantics.buttonDestructiveBg} />,
    [icons, semantics.buttonDestructiveBg],
  );

  return (
    <Button
      accessibilityLabelKey='messageInput.audioRecorder.stop.accessibilityLabel'
      variant='destructive'
      type='outline'
      size='sm'
      onPress={onStopVoiceRecording}
      LeadingIcon={StopIcon}
      iconOnly
    />
  );
};

const PauseRecording = ({
  pauseVoiceRecordingHandler,
}: {
  pauseVoiceRecordingHandler: () => Promise<void>;
}) => {
  const { icons } = useComponentsContext();
  const {
    theme: { semantics },
  } = useTheme();
  const onPauseVoiceRecording = () => {
    NativeHandlers.triggerHaptic('impactMedium');
    pauseVoiceRecordingHandler();
  };

  const PauseIcon = useCallback(
    (props: IconProps) => <icons.Pause {...props} fill={semantics.buttonDestructiveBg} />,
    [icons, semantics.buttonDestructiveBg],
  );

  return (
    <Button
      accessibilityLabelKey='messageInput.audioRecorder.pause.accessibilityLabel'
      variant='destructive'
      type='outline'
      size='sm'
      onPress={onPauseVoiceRecording}
      LeadingIcon={PauseIcon}
      iconOnly
    />
  );
};

const ResumeRecording = ({
  resumeVoiceRecordingHandler,
}: {
  resumeVoiceRecordingHandler: () => Promise<void>;
}) => {
  const { icons } = useComponentsContext();
  const {
    theme: { semantics },
  } = useTheme();
  const onResumeVoiceRecording = () => {
    NativeHandlers.triggerHaptic('impactMedium');
    resumeVoiceRecordingHandler();
  };

  const MicIcon = useCallback(
    (props: IconProps) => <icons.MicFill {...props} fill={semantics.buttonDestructiveBg} />,
    [icons, semantics.buttonDestructiveBg],
  );

  return (
    <Button
      accessibilityLabelKey='messageInput.audioRecorder.resume.accessibilityLabel'
      variant='destructive'
      type='outline'
      size='sm'
      onPress={onResumeVoiceRecording}
      LeadingIcon={MicIcon}
      iconOnly
    />
  );
};

const UploadRecording = ({
  audioRecordingSendOnComplete,
  uploadVoiceRecordingHandler,
}: {
  audioRecordingSendOnComplete: boolean;
  uploadVoiceRecordingHandler: (sendOnComplete: boolean) => Promise<void>;
}) => {
  const { icons } = useComponentsContext();
  const onUploadVoiceRecording = () => {
    NativeHandlers.triggerHaptic('impactMedium');
    uploadVoiceRecordingHandler(audioRecordingSendOnComplete);
  };

  return (
    <Button
      accessibilityLabelKey='messageInput.audioRecorder.send.accessibilityLabel'
      variant='primary'
      type='solid'
      onPress={onUploadVoiceRecording}
      LeadingIcon={icons.Tick}
      iconOnly
      size='sm'
    />
  );
};

const DeleteRecording = ({
  deleteVoiceRecordingHandler,
}: {
  deleteVoiceRecordingHandler: () => Promise<void>;
}) => {
  const { icons } = useComponentsContext();
  const { addNotification } = useNotificationApi();
  const { t } = useTranslationContext();
  const onDeleteVoiceRecording = async () => {
    NativeHandlers.triggerHaptic('impactMedium');
    await deleteVoiceRecordingHandler();
    addNotification({
      message: t('messageInput.audioRecorder.recordingDeleted.text', 'Voice message deleted'),
      options: { severity: 'info', type: 'audioRecording:cancel:success' },
      origin: { emitter: 'AudioRecorder' },
    });
  };
  return (
    <Button
      accessibilityLabelKey='messageInput.audioRecorder.delete.accessibilityLabel'
      variant='secondary'
      type='outline'
      size='sm'
      iconOnly
      onPress={onDeleteVoiceRecording}
      LeadingIcon={icons.Delete}
    />
  );
};

const AudioRecorderWithContext = (props: AudioRecorderPropsWithContext) => {
  const {
    audioRecordingPauseEnabled,
    audioRecordingSendOnComplete,
    slideToCancelStyle,
    deleteVoiceRecording,
    pauseVoiceRecording,
    resumeVoiceRecording,
    stopVoiceRecording,
    uploadVoiceRecording,
    micLocked,
    status,
    duration,
  } = props;
  const { icons } = useComponentsContext();
  const { t } = useTranslationContext();

  const recordingStopped = status === 'stopped';
  const {
    theme: {
      semantics,
      messageComposer: {
        audioRecorder: { arrowLeftIcon, micContainer, micIcon, slideToCancelContainer },
      },
    },
  } = useTheme();
  const styles = useStyles();

  if (micLocked) {
    if (recordingStopped) {
      return (
        <View style={styles.container}>
          <DeleteRecording deleteVoiceRecordingHandler={deleteVoiceRecording} />
          <UploadRecording
            audioRecordingSendOnComplete={audioRecordingSendOnComplete}
            uploadVoiceRecordingHandler={uploadVoiceRecording}
          />
        </View>
      );
    } else if (status === 'paused') {
      return (
        <View style={styles.container}>
          <DeleteRecording deleteVoiceRecordingHandler={deleteVoiceRecording} />
          <ResumeRecording resumeVoiceRecordingHandler={resumeVoiceRecording} />
          <UploadRecording
            audioRecordingSendOnComplete={audioRecordingSendOnComplete}
            uploadVoiceRecordingHandler={uploadVoiceRecording}
          />
        </View>
      );
    } else {
      return (
        <View style={styles.container}>
          <DeleteRecording deleteVoiceRecordingHandler={deleteVoiceRecording} />
          {audioRecordingPauseEnabled && isAudioRecordingPauseAvailable() ? (
            <PauseRecording pauseVoiceRecordingHandler={pauseVoiceRecording} />
          ) : (
            <StopRecording stopVoiceRecordingHandler={stopVoiceRecording} />
          )}
          <UploadRecording
            audioRecordingSendOnComplete={audioRecordingSendOnComplete}
            uploadVoiceRecordingHandler={uploadVoiceRecording}
          />
        </View>
      );
    }
  } else {
    return (
      <>
        <View style={[styles.micContainer, micContainer]} testID='recording-active-container'>
          <icons.Mic height={20} width={20} stroke={semantics.accentError} {...micIcon} />
          <Text style={[styles.durationLabel]}>
            {duration ? dayjs.duration(duration).format('mm:ss') : '00:00'}
          </Text>
        </View>
        <Animated.View
          style={[styles.slideToCancelContainer, slideToCancelStyle, slideToCancelContainer]}
        >
          <Text style={[styles.slideToCancel, { color: semantics.textPrimary }]}>
            {t('messageInput.audioRecorder.slideToCancel.text', 'Slide to Cancel')}
          </Text>
          <icons.ChevronLeft
            stroke={semantics.textTertiary}
            height={20}
            width={20}
            {...arrowLeftIcon}
          />
        </Animated.View>
      </>
    );
  }
};

const MemoizedAudioRecorder = React.memo(
  AudioRecorderWithContext,
) as typeof AudioRecorderWithContext;

export type AudioRecorderProps = Partial<AudioRecorderPropsWithContext>;

const audioRecorderSelector = (state: AudioRecorderManagerState) => ({
  duration: state.duration,
  micLocked: state.micLocked,
  status: state.status,
});

/** Recording UI of the message input. */
export const AudioRecorder = (props: AudioRecorderProps) => {
  const {
    audioRecorderManager,
    audioRecordingPauseEnabled,
    audioRecordingSendOnComplete,
    pauseVoiceRecording,
    resumeVoiceRecording,
    stopVoiceRecording,
    deleteVoiceRecording,
    uploadVoiceRecording,
  } = useMessageInputContext();

  const { micLocked, duration, status } = useStateStore(
    audioRecorderManager.state,
    audioRecorderSelector,
  );

  return (
    <MemoizedAudioRecorder
      {...{
        audioRecorderManager,
        audioRecordingPauseEnabled,
        audioRecordingSendOnComplete,
        pauseVoiceRecording,
        resumeVoiceRecording,
        stopVoiceRecording,
        deleteVoiceRecording,
        uploadVoiceRecording,
        micLocked,
        status,
        duration,
      }}
      {...props}
    />
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          padding: primitives.spacingXs,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        checkContainer: {},
        deleteContainer: {},
        durationLabel: {
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightSemiBold,
          lineHeight: primitives.typographyLineHeightNormal,
          color: semantics.textPrimary,
        },
        micContainer: {
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: primitives.spacingSm,
          paddingHorizontal: primitives.spacingMd,
        },
        pausedContainer: {},
        slideToCancel: {
          fontSize: primitives.typographyFontSizeMd,
          fontWeight: primitives.typographyFontWeightRegular,
          lineHeight: primitives.typographyLineHeightNormal,
          color: semantics.textPrimary,
        },
        slideToCancelContainer: {
          alignItems: 'center',
          flexDirection: 'row',
          gap: primitives.spacingXxs,
        },
      }),
    [semantics.textPrimary],
  );
};

AudioRecorder.displayName = 'AudioRecorder{messageComposer}';
