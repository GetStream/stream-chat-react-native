import { useCallback, useState } from 'react';

import { Platform } from 'react-native';

import type { PressableProps } from 'react-native-gesture-handler';

import { AttachmentCommandPicker } from './AttachmentPickerContent';

import {
  useAttachmentPickerContext,
  useMessageInputContext,
  useMessagesContext,
  useOwnCapabilitiesContext,
  useThreadContext,
} from '../../../contexts';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useStableCallback } from '../../../hooks';
import { useAttachmentPickerState } from '../../../hooks/useAttachmentPickerState';
import type { IconProps } from '../../../icons';
import type { ButtonProps } from '../../ui';
import { Button } from '../../ui';
import { BottomSheetModal } from '../../UIComponents';

export type AttachmentTypePickerButtonProps = Pick<ButtonProps, 'selected' | 'onPress'> & {
  accessibilityLabelKey?: string;
  Icon: ButtonProps['LeadingIcon'];
} & Pick<PressableProps, 'testID'>;

const hitSlop = { bottom: 15, top: 15 };

export const AttachmentTypePickerButton = ({
  accessibilityLabelKey,
  testID,
  selected,
  onPress: onPressProp,
  Icon,
}: AttachmentTypePickerButtonProps) => {
  const { disableAttachmentPicker } = useAttachmentPickerContext();
  const ButtonIcon = useCallback(
    (props: IconProps) => Icon && <Icon {...props} width={20} height={20} />,
    [Icon],
  );

  const onPress = useStableCallback((event) =>
    // @ts-expect-error FIXME: RNGH does not seem to expose PressableEvent
    (!selected || disableAttachmentPicker) && onPressProp ? onPressProp(event) : null,
  );

  return (
    <Button
      accessibilityLabelKey={accessibilityLabelKey}
      testID={testID}
      hitSlop={hitSlop}
      onPress={onPress}
      LeadingIcon={ButtonIcon}
      type={'ghost'}
      size={'lg'}
      variant={'secondary'}
      iconOnly={true}
      selected={selected && !disableAttachmentPicker}
    />
  );
};

export const MediaPickerButton = () => {
  const { hasImagePicker, pickAndUploadImageFromNativePicker } = useMessageInputContext();
  const { attachmentPickerStore, disableAttachmentPicker } = useAttachmentPickerContext();
  const { icons } = useComponentsContext();
  const { selectedPicker } = useAttachmentPickerState();

  const setImagePicker = useStableCallback(() => {
    if (disableAttachmentPicker) {
      pickAndUploadImageFromNativePicker();
    } else {
      attachmentPickerStore.setSelectedPicker('images');
    }
  });

  return hasImagePicker ? (
    <AttachmentTypePickerButton
      accessibilityLabelKey='attachmentPicker.typeButton.images.accessibilityLabel'
      testID='upload-photo-touchable'
      Icon={icons.Picture}
      selected={selectedPicker === 'images'}
      onPress={setImagePicker}
    />
  ) : null;
};

export const CameraPickerButton = () => {
  const { attachmentPickerStore, disableAttachmentPicker } = useAttachmentPickerContext();
  const { icons } = useComponentsContext();
  const { selectedPicker } = useAttachmentPickerState();

  const { hasCameraPicker, takeAndUploadImage } = useMessageInputContext();

  const onCameraPickerPress = useStableCallback(() => {
    if (disableAttachmentPicker) {
      takeAndUploadImage(Platform.OS === 'android' ? 'image' : 'mixed');
    } else {
      attachmentPickerStore.setSelectedPicker('camera-photo');
    }
  });

  const onVideoRecorderPickerPress = useStableCallback(() => {
    if (disableAttachmentPicker) {
      takeAndUploadImage('video');
    } else {
      attachmentPickerStore.setSelectedPicker('camera-video');
    }
  });

  return hasCameraPicker ? (
    <>
      <AttachmentTypePickerButton
        accessibilityLabelKey='attachmentPicker.typeButton.camera.accessibilityLabel'
        testID='take-photo-touchable'
        Icon={icons.Camera}
        selected={selectedPicker === 'camera-photo'}
        onPress={onCameraPickerPress}
      />
      {Platform.OS === 'android' ? (
        <AttachmentTypePickerButton
          accessibilityLabelKey='attachmentPicker.typeButton.videoRecorder.accessibilityLabel'
          Icon={icons.VideoIcon}
          selected={selectedPicker === 'camera-video'}
          onPress={onVideoRecorderPickerPress}
        />
      ) : null}
    </>
  ) : null;
};

export const FilePickerButton = () => {
  const { attachmentPickerStore, disableAttachmentPicker } = useAttachmentPickerContext();
  const { icons } = useComponentsContext();
  const { selectedPicker } = useAttachmentPickerState();

  const { hasFilePicker, pickFile } = useMessageInputContext();

  const openFilePicker = useStableCallback(() => {
    if (!disableAttachmentPicker) {
      attachmentPickerStore.setSelectedPicker('files');
    }
    pickFile();
  });

  return hasFilePicker ? (
    <AttachmentTypePickerButton
      accessibilityLabelKey='attachmentPicker.typeButton.files.accessibilityLabel'
      testID='upload-file-touchable'
      Icon={icons.FilePickerIcon}
      selected={selectedPicker === 'files'}
      onPress={openFilePicker}
    />
  ) : null;
};

export const PollPickerButton = () => {
  const { attachmentPickerStore, disableAttachmentPicker } = useAttachmentPickerContext();
  const { selectedPicker } = useAttachmentPickerState();

  const { thread } = useThreadContext();
  const { icons } = useComponentsContext();
  const { hasCreatePoll } = useMessagesContext();
  const ownCapabilities = useOwnCapabilitiesContext();

  const { openPollCreationDialog, sendMessage } = useMessageInputContext();

  const openPollCreationModal = useStableCallback(() => {
    if (!disableAttachmentPicker) {
      attachmentPickerStore.setSelectedPicker('polls');
    }
    openPollCreationDialog?.({ sendMessage });
  });

  return !thread && hasCreatePoll && ownCapabilities.sendPoll ? ( // No polls in threads.
    <AttachmentTypePickerButton
      accessibilityLabelKey='attachmentPicker.typeButton.poll.accessibilityLabel'
      testID='create-poll-touchable'
      Icon={icons.PollThumbnail}
      selected={selectedPicker === 'polls'}
      onPress={openPollCreationModal}
    />
  ) : null;
};

export const CommandsPickerButton = () => {
  const [showCommandsSheet, setShowCommandsSheet] = useState(false);
  const { hasCommands } = useMessageInputContext();
  const { attachmentPickerStore, disableAttachmentPicker } = useAttachmentPickerContext();
  const { icons } = useComponentsContext();
  const { selectedPicker } = useAttachmentPickerState();

  const setCommandsPicker = useStableCallback(() => {
    if (disableAttachmentPicker) {
      setShowCommandsSheet(true);
    } else {
      attachmentPickerStore.setSelectedPicker('commands');
    }
  });

  const onClose = useStableCallback(() => setShowCommandsSheet(false));

  return hasCommands ? (
    <>
      <AttachmentTypePickerButton
        accessibilityLabelKey='attachmentPicker.typeButton.commands.accessibilityLabel'
        testID='commands-touchable'
        Icon={icons.CommandsIcon}
        selected={selectedPicker === 'commands'}
        onPress={setCommandsPicker}
      />
      {showCommandsSheet ? (
        <BottomSheetModal height={338} onClose={onClose} visible={showCommandsSheet} lazy={true}>
          <AttachmentCommandPicker />
        </BottomSheetModal>
      ) : null}
    </>
  ) : null;
};
