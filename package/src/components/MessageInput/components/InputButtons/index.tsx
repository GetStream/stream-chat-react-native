import React, { useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';

import type { OwnCapabilitiesContextValue } from '../../../../contexts';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useActiveCommand } from '../../../../contexts/messageInputContext/hooks/useActiveCommand';
import type { MessageInputContextValue } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useOwnCapabilitiesContext } from '../../../../contexts/ownCapabilitiesContext/OwnCapabilitiesContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { useAttachmentPickerState } from '../../../../hooks/useAttachmentPickerState';
import { primitives } from '../../../../theme';

export type InputButtonsProps = Partial<InputButtonsWithContextProps>;

export type InputButtonsWithContextProps = Pick<
  MessageInputContextValue,
  'hasCameraPicker' | 'hasCommands' | 'hasFilePicker' | 'hasImagePicker' | 'messageInputFloating'
> &
  Pick<OwnCapabilitiesContextValue, 'uploadFile'>;

export const InputButtonsWithContext = (props: InputButtonsWithContextProps) => {
  const {
    hasCameraPicker,
    hasCommands,
    hasFilePicker,
    hasImagePicker,
    messageInputFloating,
    uploadFile: ownCapabilitiesUploadFile,
  } = props;
  const { AttachButton } = useComponentsContext();
  const { selectedPicker } = useAttachmentPickerState();
  const rotation = useSharedValue(0);
  const command = useActiveCommand();

  const {
    theme: {
      messageComposer: { attachButtonContainer },
      semantics,
    },
  } = useTheme();
  const scheme = useColorScheme();

  useEffect(() => {
    rotation.value = withTiming(selectedPicker !== undefined ? 45 : 0, { duration: 200 });
  }, [selectedPicker, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const hasAttachmentUploadCapabilities =
    (hasCameraPicker || hasFilePicker || hasImagePicker) && ownCapabilitiesUploadFile;

  if (!hasAttachmentUploadCapabilities && !hasCommands) {
    return null;
  }

  return hasAttachmentUploadCapabilities && !command ? (
    <Animated.View
      entering={ZoomIn.duration(200)}
      exiting={ZoomOut.duration(200)}
      style={
        messageInputFloating
          ? [
              styles.floatingContainer,
              { backgroundColor: semantics.backgroundCoreElevation1 },
              scheme === 'dark' ? primitives.darkElevation3 : primitives.lightElevation3,
            ]
          : undefined
      }
    >
      <Animated.View style={[styles.attachButtonContainer, attachButtonContainer, animatedStyle]}>
        <AttachButton />
      </Animated.View>
    </Animated.View>
  ) : null;
};

const areEqual = (
  prevProps: InputButtonsWithContextProps,
  nextProps: InputButtonsWithContextProps,
) => {
  const {
    hasCameraPicker: prevHasCameraPicker,
    hasCommands: prevHasCommands,
    hasFilePicker: prevHasFilePicker,
    hasImagePicker: prevHasImagePicker,
    uploadFile: prevUploadFile,
  } = prevProps;

  const {
    hasCameraPicker: nextHasCameraPicker,
    hasCommands: nextHasCommands,
    hasFilePicker: nextHasFilePicker,
    hasImagePicker: nextHasImagePicker,
    uploadFile: nextUploadFile,
  } = nextProps;

  if (
    prevHasCommands !== nextHasCommands ||
    prevUploadFile !== nextUploadFile ||
    prevProps.messageInputFloating !== nextProps.messageInputFloating
  ) {
    return false;
  }

  if (prevHasCameraPicker !== nextHasCameraPicker) {
    return false;
  }

  if (prevHasImagePicker !== nextHasImagePicker) {
    return false;
  }

  if (prevHasFilePicker !== nextHasFilePicker) {
    return false;
  }

  return true;
};

const MemoizedInputButtonsWithContext = React.memo(
  InputButtonsWithContext,
  areEqual,
) as typeof InputButtonsWithContext;

export const InputButtons = (props: InputButtonsProps) => {
  const { hasCameraPicker, hasCommands, hasFilePicker, hasImagePicker, messageInputFloating } =
    useMessageInputContext();
  const { uploadFile } = useOwnCapabilitiesContext();

  return (
    <MemoizedInputButtonsWithContext
      {...{
        hasCameraPicker,
        hasCommands,
        hasFilePicker,
        hasImagePicker,
        messageInputFloating,
        uploadFile,
      }}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  attachButtonContainer: {},
  floatingContainer: {
    borderRadius: primitives.radiusMax,
  },
});
