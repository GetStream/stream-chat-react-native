import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useStateStore } from '@stream-io/state-store/react-bindings';

import { useChannelDetailsContext } from '../../../contexts/channelDetailsContext/channelDetailsContext';
import { useChannelEditDetailsContext } from '../../../contexts/channelEditDetailsContext/ChannelEditDetailsContext';
import { useComponentsContext } from '../../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../../contexts/translationContext/TranslationContext';
import type { EditChannelDetailsState } from '../../../state-store/edit-channel-details-store';
import { primitives } from '../../../theme';
import { ChannelAvatar } from '../../ui/Avatar/ChannelAvatar';
import { Button } from '../../ui/Button/Button';
import { useEditChannelImage } from '../hooks/useEditChannelImage';

const selector = (state: EditChannelDetailsState) => ({
  pendingAction: state.pendingAction,
  updatedImage: state.updatedImage,
});

export const ChannelEditDetailsFormContent = () => {
  const { channel } = useChannelDetailsContext();
  const { store } = useChannelEditDetailsContext();
  const { ChannelEditImageSheet, ChannelEditName } = useComponentsContext();
  const { t } = useTranslationContext();
  const {
    theme: {
      channelDetails: {
        editChannel: {
          avatarSection: avatarSectionOverride,
          container: containerOverride,
          uploadButton: uploadButtonOverride,
        },
      },
    },
  } = useTheme();
  const styles = useStyles();
  const { pickImageFromNativePicker, takePhoto } = useEditChannelImage();

  const { pendingAction, updatedImage } = useStateStore(store.state, selector);

  const [sheetVisible, setSheetVisible] = useState(false);

  const openSheet = useCallback(() => setSheetVisible(true), []);
  const closeSheet = useCallback(() => setSheetVisible(false), []);

  useEffect(() => {
    if (sheetVisible || !pendingAction) return;
    const action = pendingAction;
    store.setPendingAction(null);
    (async () => {
      if (action === 'camera') {
        const file = await takePhoto();
        if (file) {
          store.setUpdatedImage(file);
        }
      } else if (action === 'library') {
        const file = await pickImageFromNativePicker();
        if (file) {
          store.setUpdatedImage(file);
        }
      } else if (action === 'reset') {
        store.setUpdatedImage(null);
      }
    })();
  }, [pendingAction, pickImageFromNativePicker, sheetVisible, store, takePhoto]);

  // `undefined` is untouched (shows the live channel image), a `File` is the picked image and
  // `null` is a reset.
  const isPreview = updatedImage !== undefined;
  const previewUri = updatedImage ? updatedImage.uri : null;

  return (
    <View style={[styles.container, containerOverride]}>
      <View style={[styles.avatarSection, avatarSectionOverride]}>
        <ChannelAvatar
          channel={channel}
          isPreview={isPreview}
          previewUri={previewUri}
          showBorder={false}
          size='2xl'
        />
        <Button
          accessibilityLabelKey='channelDetails.editChannel.upload.accessibilityLabel'
          label={t('channelDetails.editChannel.upload.label', 'Upload')}
          onPress={openSheet}
          size='sm'
          style={[styles.uploadButton, uploadButtonOverride]}
          testID='channel-edit-upload-button'
          type='ghost'
          variant='primary'
        />
      </View>
      <ChannelEditName />
      <ChannelEditImageSheet onClose={closeSheet} visible={sheetVisible} />
    </View>
  );
};

const useStyles = () =>
  useMemo(
    () =>
      StyleSheet.create({
        avatarSection: {
          alignItems: 'center',
          gap: primitives.spacingXs,
        },
        container: {
          flex: 1,
          gap: primitives.spacingXl,
          paddingHorizontal: primitives.spacingMd,
          paddingTop: primitives.spacingMd,
        },
        uploadButton: {
          width: 'auto',
        },
      }),
    [],
  );
