import React from 'react';
import type { GestureResponderEvent } from 'react-native';

import type { AttachmentPickerContextValue } from '../../../../contexts/attachmentPickerContext/AttachmentPickerContext';
import { useAttachmentPickerContext } from '../../../../contexts/attachmentPickerContext/AttachmentPickerContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import type { MessageInputContextValue } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useMessageInputContext } from '../../../../contexts/messageInputContext/MessageInputContext';
import { useStableCallback } from '../../../../hooks';
import { useAttachmentPickerState } from '../../../../hooks/useAttachmentPickerState';
import { Button } from '../../../ui/';

type AttachButtonPropsWithContext = Pick<MessageInputContextValue, 'handleAttachButtonPress'> &
  Pick<AttachmentPickerContextValue, 'disableAttachmentPicker'> & {
    disabled?: boolean;
    /** Press handler that takes precedence over `handleAttachButtonPress` and the picker toggle. */
    handleOnPress?: ((event: GestureResponderEvent) => void) & (() => void);
    isAttachmentPickerOpen?: boolean;
  } & { toggleAttachmentPicker: () => void };

const AttachButtonWithContext = (props: AttachButtonPropsWithContext) => {
  const { icons } = useComponentsContext();
  const {
    disabled = false,
    handleAttachButtonPress,
    handleOnPress,
    isAttachmentPickerOpen = false,
    toggleAttachmentPicker,
  } = props;

  const onPressHandler = () => {
    if (disabled) {
      return;
    }
    if (handleOnPress) {
      handleOnPress();
      return;
    }
    if (handleAttachButtonPress) {
      handleAttachButtonPress();
      return;
    }
    toggleAttachmentPicker();
  };

  return (
    <Button
      accessibilityLabelKey={
        isAttachmentPickerOpen
          ? 'messageInput.closeAttachments.accessibilityLabel'
          : 'messageInput.addAttachment.accessibilityLabel'
      }
      variant='secondary'
      type='outline'
      size='lg'
      iconOnly
      LeadingIcon={icons.Plus}
      onPress={onPressHandler}
      disabled={disabled}
      testID='attach-button'
    />
  );
};

const areEqual = (
  prevProps: AttachButtonPropsWithContext,
  nextProps: AttachButtonPropsWithContext,
) => {
  const { handleOnPress: prevHandleOnPress, isAttachmentPickerOpen: prevIsAttachmentPickerOpen } =
    prevProps;
  const { handleOnPress: nextHandleOnPress, isAttachmentPickerOpen: nextIsAttachmentPickerOpen } =
    nextProps;

  const handleOnPressEqual = prevHandleOnPress === nextHandleOnPress;
  if (!handleOnPressEqual) {
    return false;
  }

  return prevIsAttachmentPickerOpen === nextIsAttachmentPickerOpen;
};

const MemoizedAttachButton = React.memo(
  AttachButtonWithContext,
  areEqual,
) as typeof AttachButtonWithContext;

export type AttachButtonProps = Partial<AttachButtonPropsWithContext>;

/** Attach button of the message composer. */
export const AttachButton = (props: AttachButtonProps) => {
  const { disableAttachmentPicker } = useAttachmentPickerContext();
  const {
    closeAttachmentPicker,
    focusInputOnPickerClose,
    handleAttachButtonPress,
    inputBoxRef,
    openAttachmentPicker,
  } = useMessageInputContext();
  const { attachmentPickerStore } = useAttachmentPickerContext();
  const { selectedPicker } = useAttachmentPickerState();

  const toggleAttachmentPicker = useStableCallback(() => {
    if (attachmentPickerStore.state.getLatestValue().selectedPicker) {
      if (focusInputOnPickerClose) {
        inputBoxRef.current?.focus();
      } else {
        closeAttachmentPicker();
      }
    } else {
      openAttachmentPicker();
    }
  });

  return (
    <MemoizedAttachButton
      {...{
        disableAttachmentPicker,
        handleAttachButtonPress,
        isAttachmentPickerOpen: !!selectedPicker,
        toggleAttachmentPicker,
      }}
      {...props}
    />
  );
};

AttachButton.displayName = 'AttachButton{messageComposer}';
