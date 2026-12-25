import { useEffect, useMemo, useRef, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { useAnimationsContext } from '../../../../contexts/animationsContext/AnimationsContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import type { AudioRecorderManagerState } from '../../../../state-store/audio-recorder-manager';
import { primitives } from '../../../../theme';

export type AudioRecordingLockIndicatorProps = Pick<AudioRecorderManagerState, 'micLocked'> & {
  /** Height of the message input, for positioning this component. */
  messageInputHeight?: number;
  /** Styles of the lock indicator. */
  style?: StyleProp<AnimatedStyle<ViewStyle>>;
};

/** Shows the lock state of the recording while the mic button is slid up. */
export const AudioRecordingLockIndicator = ({
  messageInputHeight,
  micLocked,
  style,
}: AudioRecordingLockIndicatorProps) => {
  const animations = useAnimationsContext();
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const { icons } = useComponentsContext();
  const styles = useStyles();

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      if (micLocked) {
        setVisible(false);
      }
    }, 2000);

    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, [micLocked]);

  const {
    theme: {
      semantics,
      messageComposer: {
        audioRecordingLockIndicator: { arrowUpIcon, container, lockIcon },
      },
    },
  } = useTheme();

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      layout={animations.transitions.composerContent.layout}
      style={[styles.container, style, { bottom: messageInputHeight }, container]}
    >
      {micLocked ? (
        <icons.Lock stroke={semantics.accentPrimary} height={20} width={20} />
      ) : (
        <icons.Unlock stroke={semantics.textPrimary} height={20} width={20} {...lockIcon} />
      )}
      {!micLocked && (
        <icons.ChevronUp stroke={semantics.textPrimary} height={20} width={20} {...arrowUpIcon} />
      )}
    </Animated.View>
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
          backgroundColor: semantics.backgroundCoreElevation1,
          borderColor: semantics.borderCoreDefault,
          borderWidth: 1,
          borderRadius: primitives.radiusMax,
          padding: primitives.spacingXs,
          gap: primitives.spacingXxs,

          // Replace shadow styles with theme-based tokens when available
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,

          elevation: 5,
        },
      }),
    [semantics.borderCoreDefault, semantics.backgroundCoreElevation1],
  );
};
