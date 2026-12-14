import React, { useMemo } from 'react';
import { Linking, StyleSheet } from 'react-native';

import { Gesture, GestureDetector, State } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useA11yLabel } from '../../../../a11y/hooks/useA11yLabel';
import { useActiveAudioPlayer } from '../../../../contexts/audioPlayerContext/AudioPlayerContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import type { MessageInputContextValue } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../../../hooks';
import { NativeHandlers } from '../../../../native';
import type { AudioRecorderManagerState } from '../../../../state-store/audio-recorder-manager';
import { primitives } from '../../../../theme';
import { useNotificationApi } from '../../../Notifications';
import type { ButtonStylesConfig } from '../../../ui/Button/hooks/useButtonStyles';
import { useButtonStyles } from '../../../ui/Button/hooks/useButtonStyles';
import { useMicPositionContext } from '../../contexts/MicPositionContext';

export type AudioRecordingButtonPropsWithContext = Pick<
  MessageInputContextValue,
  | 'asyncMessagesMinimumPressDuration'
  | 'asyncMessagesSlideToCancelDistance'
  | 'asyncMessagesLockDistance'
  | 'audioRecordingSendOnComplete'
  | 'audioRecorderManager'
  | 'startVoiceRecording'
  | 'deleteVoiceRecording'
  | 'uploadVoiceRecording'
> &
  Pick<AudioRecorderManagerState, 'recording' | 'status'> & {
    /** Size of the mic button. */
    buttonSize?: number;
    /** Called on long press of the mic button. */
    handleLongPress?: () => void;
    /** Called on press of the mic button. */
    handlePress?: () => void;
    cancellableDuration: boolean;
  };

const buttonStylesConfig: ButtonStylesConfig = {
  variant: 'secondary',
  type: 'ghost',
};

/** Mic button of the message input. */
export const AudioRecordingButtonWithContext = (props: AudioRecordingButtonPropsWithContext) => {
  const {
    audioRecorderManager,
    asyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance,
    asyncMessagesLockDistance,
    audioRecordingSendOnComplete,
    startVoiceRecording,
    deleteVoiceRecording,
    uploadVoiceRecording,
    handleLongPress,
    handlePress,
    cancellableDuration,
    status,
    recording,
  } = props;
  const { icons } = useComponentsContext();
  const { micPositionX, micPositionY } = useMicPositionContext();
  const activeAudioPlayer = useActiveAudioPlayer();
  const scale = useSharedValue(1);
  const pressed = useSharedValue(false);

  const { t } = useTranslationContext();
  const startVoiceRecordingAccessibilityLabel = useA11yLabel(
    'messageInput.audioRecorder.start.accessibilityLabel',
  );
  const {
    theme: {
      messageComposer: { micButtonContainer },
      semantics,
    },
  } = useTheme();
  const buttonStyles = useButtonStyles(buttonStylesConfig);
  const { addNotification } = useNotificationApi();

  const onPressHandler = useStableCallback(() => {
    if (handlePress) {
      handlePress();
    }
    if (!recording) {
      NativeHandlers.triggerHaptic('notificationError');
      addNotification({
        message: t(
          'messageInput.audioRecorder.holdToRecord.text',
          'Hold to record. Release to save.',
        ),
        options: {
          severity: 'info',
          type: 'validation:audio:recording:hold-required',
        },
        origin: { emitter: 'AudioRecordingButton' },
      });
    }
  });

  const onLongPressHandler = useStableCallback(async () => {
    if (handleLongPress) {
      handleLongPress();
      return;
    }
    if (recording) return;
    if (startVoiceRecording) {
      if (activeAudioPlayer?.isPlaying) {
        activeAudioPlayer?.pause();
      }
      const permissionsGranted = await startVoiceRecording();
      if (!permissionsGranted) {
        addNotification({
          message: t(
            'messageInput.audioRecorder.permissionDenied.text',
            'Please allow Audio permissions in settings.',
          ),
          options: {
            actions: [
              {
                handler: () => {
                  Linking.openSettings();
                },
                label: t('common.openSettings.label', 'Open Settings'),
              },
            ],
            duration: 0,
            severity: 'warning',
            type: 'permission:audio:recording:blocked',
          },
          origin: { emitter: 'AudioRecordingButton' },
        });
        return;
      }
      NativeHandlers.triggerHaptic('impactHeavy');
    }
  });

  const X_AXIS_POSITION = -asyncMessagesSlideToCancelDistance;
  const Y_AXIS_POSITION = -asyncMessagesLockDistance;

  const micLockHandler = useStableCallback((value: boolean) => {
    if (status === 'recording') {
      audioRecorderManager.micLocked = value;
    }
  });

  const resetAudioRecording = useStableCallback(async () => {
    NativeHandlers.triggerHaptic('notificationSuccess');
    await deleteVoiceRecording();
  });

  const onEarlyReleaseHandler = useStableCallback(() => {
    NativeHandlers.triggerHaptic('notificationError');
    resetAudioRecording();
  });

  const onTouchGestureEnd = useStableCallback(() => {
    if (cancellableDuration) {
      onEarlyReleaseHandler();
      return;
    }
    if (status === 'recording') {
      uploadVoiceRecording(audioRecordingSendOnComplete);
    } else {
      resetAudioRecording();
    }
  });

  const tapGesture = useMemo(
    () =>
      Gesture.LongPress()
        .minDuration(asyncMessagesMinimumPressDuration)
        .onBegin(() => {
          scale.value = withSpring(0.8, { mass: 0.5 });
          pressed.value = true;
        })
        .onStart(() => {
          runOnJS(onLongPressHandler)();
        })
        .onFinalize((e) => {
          scale.value = withSpring(1, { mass: 0.5 });
          pressed.value = false;
          if (e.state === State.FAILED) {
            runOnJS(onPressHandler)();
          }
        }),
    [asyncMessagesMinimumPressDuration, onLongPressHandler, onPressHandler, scale, pressed],
  );

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activateAfterLongPress(asyncMessagesMinimumPressDuration)
        .onUpdate((e) => {
          micPositionX.value = clamp(e.translationX, X_AXIS_POSITION, 0);
          micPositionY.value = clamp(e.translationY, Y_AXIS_POSITION, 0);
        })
        .onStart(() => {
          micPositionX.value = 0;
          micPositionY.value = 0;
        })
        .onEnd(() => {
          const belowThresholdY = micPositionY.value > Y_AXIS_POSITION / 2;
          const belowThresholdX = micPositionX.value > X_AXIS_POSITION / 2;

          if (belowThresholdY && belowThresholdX) {
            micPositionY.value = withSpring(0);
            micPositionX.value = withSpring(0);
            runOnJS(onTouchGestureEnd)();
            return;
          }

          if (!belowThresholdX) {
            micPositionX.value = withSpring(X_AXIS_POSITION);
            runOnJS(resetAudioRecording)();
          } else if (!belowThresholdY) {
            micPositionY.value = withSpring(Y_AXIS_POSITION);
            runOnJS(micLockHandler)(true);
          }

          micPositionX.value = 0;
          micPositionY.value = 0;
        }),
    [
      X_AXIS_POSITION,
      Y_AXIS_POSITION,
      asyncMessagesMinimumPressDuration,
      micLockHandler,
      micPositionX,
      micPositionY,
      onTouchGestureEnd,
      resetAudioRecording,
    ],
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      backgroundColor: pressed.value ? semantics.backgroundUtilityPressed : 'transparent',
    };
  });

  return (
    <GestureDetector gesture={Gesture.Simultaneous(panGesture, tapGesture)}>
      <Animated.View
        accessibilityLabel={startVoiceRecordingAccessibilityLabel}
        accessibilityRole='button'
        accessible
        style={[styles.container, animatedStyle, micButtonContainer]}
      >
        <icons.Mic height={20} width={20} strokeWidth={1.5} stroke={buttonStyles.foregroundColor} />
      </Animated.View>
    </GestureDetector>
  );
};

export type AudioRecordingButtonProps = Partial<AudioRecordingButtonPropsWithContext>;

const MemoizedAudioRecordingButton = React.memo(
  AudioRecordingButtonWithContext,
) as typeof AudioRecordingButtonWithContext;

const audioRecorderSelector = (state: AudioRecorderManagerState) => ({
  cancellableDuration: state.duration < 300,
  recording: state.recording,
  status: state.status,
});

export const AudioRecordingButton = (props: AudioRecordingButtonProps) => {
  const {
    audioRecorderManager,
    asyncMessagesMinimumPressDuration,
    asyncMessagesSlideToCancelDistance,
    asyncMessagesLockDistance,
    audioRecordingSendOnComplete,
    startVoiceRecording,
    deleteVoiceRecording,
    uploadVoiceRecording,
  } = useMessageInputContext();

  const { cancellableDuration, status, recording } = useStateStore(
    audioRecorderManager.state,
    audioRecorderSelector,
  );

  return (
    <MemoizedAudioRecordingButton
      {...{
        audioRecorderManager,
        asyncMessagesMinimumPressDuration,
        asyncMessagesSlideToCancelDistance,
        asyncMessagesLockDistance,
        audioRecordingSendOnComplete,
        startVoiceRecording,
        deleteVoiceRecording,
        uploadVoiceRecording,
        cancellableDuration,
        status,
        recording,
      }}
      {...props}
    />
  );
};

AudioRecordingButton.displayName = 'AudioRecordingButton{messageComposer}';

const styles = StyleSheet.create({
  container: {
    borderRadius: primitives.radiusMax,
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
    width: 32,
  },
});
