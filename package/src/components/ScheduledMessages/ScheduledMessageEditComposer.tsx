import React, { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { ScheduledMessageResponse } from 'stream-chat';

import { useEditedScheduledMessage } from './hooks/useEditedScheduledMessage';
import {
  RescheduleSheet,
  RescheduleSheetContext,
  type RescheduleSheetRequest,
} from './RescheduleSheet';

import { useAnimationsContext } from '../../contexts/animationsContext/AnimationsContext';
import { useMessageComposerAPIContext } from '../../contexts/messageComposerContext/MessageComposerAPIContext';
import { useFocusMessageInput } from '../../hooks/useFocusMessageInput';
import { useStableCallback } from '../../hooks/useStableCallback';
import { transitions } from '../../utils/animations/transitions';
import { MessageComposer } from '../MessageInput/MessageComposer';

const KEYBOARD_SHOW_EVENT = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
// Shows the composer when no keyboard opens for it, i.e with a hardware keyboard.
const SHOW_WITHOUT_KEYBOARD_MS = 400;
const FADE_IN_MS = 150;

/**
 * The composer, faded in as the keyboard view moves it above the keyboard rather than shown first at
 * the bottom.
 */
const FadingInComposer = () => {
  const opacity = useSharedValue(0);

  useEffect(() => {
    let shown = false;
    const fadeIn = () => {
      if (shown) return;
      shown = true;
      opacity.value = withTiming(1, { duration: FADE_IN_MS });
    };
    if (Keyboard.isVisible()) {
      fadeIn();
      return;
    }
    const subscription = Keyboard.addListener(KEYBOARD_SHOW_EVENT, fadeIn);
    const timeout = setTimeout(fadeIn, SHOW_WITHOUT_KEYBOARD_MS);
    return () => {
      subscription.remove();
      clearTimeout(timeout);
    };
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View pointerEvents='box-none' style={animatedStyle}>
      <MessageComposer />
    </Animated.View>
  );
};

export type ScheduledMessageEditComposerProps = {
  /**
   * Called once the edit ends: saved, cancelled, or ended by the server. For an app that mounts a
   * `Channel` for each edit, so it knows when to remove it.
   */
  onClose?: () => void;
  /**
   * Starts editing this message when the component mounts. For a list outside the message's
   * `Channel`, e.g. one across channels; a channel's own list starts edits itself.
   */
  scheduledMessage?: ScheduledMessageResponse;
};

/**
 * Shows the composer while a scheduled message is being edited, and nothing otherwise. Render it
 * inside the `Channel` the message belongs to. The edit starts with `editScheduledMessage` from
 * `useMessageComposerAPIContext`, or from `scheduledMessage`. Saving or cancelling ends it.
 *
 * The composer's notifications go to the channel's notification host, so the screen should show a
 * `NotificationList` for it, as a channel screen does.
 */
export const ScheduledMessageEditComposer = ({
  onClose,
  scheduledMessage,
}: ScheduledMessageEditComposerProps) => {
  const { editScheduledMessage } = useMessageComposerAPIContext();
  const { editedScheduledMessage } = useEditedScheduledMessage();
  const editedId = editedScheduledMessage?.id;
  // Kept here rather than in the save button, so the sheet outlives the edit and slides closed.
  const [rescheduleRequest, setRescheduleRequest] = useState<RescheduleSheetRequest>();

  // Nothing is being edited and no Reschedule sheet is still closing over the edit.
  const closeIfDone = useStableCallback(() => {
    if (!editedId && !rescheduleRequest) onClose?.();
  });

  const closeRescheduleSheet = useStableCallback(() => {
    setRescheduleRequest(undefined);
    if (!editedId) onClose?.();
  });

  const startEdit = useStableCallback(() => {
    if (scheduledMessage) editScheduledMessage(scheduledMessage);
  });

  useEffect(() => {
    startEdit();
  }, [scheduledMessage?.id, startEdit]);

  // Opens the keyboard when an edit starts, as editing a sent message does.
  useFocusMessageInput(editedId);

  const animations = useAnimationsContext();

  // Switching to another message keeps the keyboard open for it.
  const dismissKeyboardIfDone = useStableCallback(() => {
    if (!editedId) Keyboard.dismiss();
  });

  // Closes the keyboard when the edit ends. Unmounting leaves `editedId` as it was, so it doesn't
  // count as an end.
  useEffect(() => {
    if (!editedId) return;
    return () => {
      dismissKeyboardIfDone();
      closeIfDone();
    };
  }, [closeIfDone, dismissKeyboardIfDone, editedId]);

  return (
    <RescheduleSheetContext.Provider value={setRescheduleRequest}>
      {editedScheduledMessage ? (
        <Animated.View
          exiting={transitions.fadeOut150}
          layout={animations.transitions.composer.layout}
          pointerEvents='box-none'
        >
          <FadingInComposer />
        </Animated.View>
      ) : null}
      <RescheduleSheet onClose={closeRescheduleSheet} request={rescheduleRequest} />
    </RescheduleSheetContext.Provider>
  );
};
