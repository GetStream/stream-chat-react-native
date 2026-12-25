import { useCallback, useMemo } from 'react';

import { StyleSheet, View } from 'react-native';

import type {
  FileReference,
  LocalAudioAttachment,
  LocalVoiceRecordingAttachment,
} from 'stream-chat';
import { resolveAttachmentFullByteSize } from 'stream-chat';

import { AttachmentRemoveControl } from './AttachmentRemoveControl';
import {
  FileUploadInProgressIndicator,
  FileUploadNotSupportedIndicator,
  FileUploadRetryIndicator,
} from './AttachmentUploadProgressIndicator';

import { AudioAttachment } from '../../../../components/Attachment/Audio';
import { useTheme } from '../../../../contexts';
import { useMessageComposer } from '../../../../contexts/messageInputContext/hooks/useMessageComposer';
import { usePendingUploadsEnabled } from '../../../../contexts/messageInputContext/hooks/usePendingUploadsEnabled';
import { primitives } from '../../../../theme';
import type { UploadAttachmentPreviewProps } from '../../../../types/types';
import { getIndicatorTypeForFileState, ProgressIndicatorTypes } from '../../../../utils/utils';

export type AudioAttachmentUploadPreviewProps<CustomLocalMetadata = Record<string, unknown>> =
  UploadAttachmentPreviewProps<
    LocalAudioAttachment<CustomLocalMetadata> | LocalVoiceRecordingAttachment<CustomLocalMetadata>
  >;

export const AudioAttachmentUploadPreview = ({
  attachment,
  handleRetry,
  removeAttachments,
}: AudioAttachmentUploadPreviewProps) => {
  const styles = useStyles();
  const pendingUploadsEnabled = usePendingUploadsEnabled();
  const indicatorType = getIndicatorTypeForFileState(
    attachment.localMetadata.uploadState,
    pendingUploadsEnabled,
  );
  const messageComposer = useMessageComposer();
  const isDraft = messageComposer.draftId;
  const isEditing = messageComposer.editedMessage;
  const fileUri = (attachment.localMetadata.file as FileReference | undefined)?.uri;
  const assetUrl = (isDraft || isEditing ? attachment.asset_url : fileUri) ?? fileUri;

  const finalAttachment = useMemo(
    () => ({
      ...attachment,
      asset_url: assetUrl,
      id: attachment.localMetadata.id,
    }),
    [attachment, assetUrl],
  );

  const onRetryHandler = useCallback(() => {
    handleRetry(attachment);
  }, [attachment, handleRetry]);

  const onDismissHandler = useCallback(() => {
    removeAttachments([attachment.localMetadata.id]);
  }, [attachment, removeAttachments]);

  const renderIndicator = useMemo(() => {
    if (indicatorType === ProgressIndicatorTypes.IN_PROGRESS) {
      return (
        <FileUploadInProgressIndicator
          localId={attachment.localMetadata.id}
          sourceUrl={assetUrl}
          totalBytes={resolveAttachmentFullByteSize(attachment)}
        />
      );
    }
    if (indicatorType === ProgressIndicatorTypes.RETRY) {
      return <FileUploadRetryIndicator onPress={onRetryHandler} />;
    }
    if (indicatorType === ProgressIndicatorTypes.NOT_SUPPORTED) {
      return <FileUploadNotSupportedIndicator localMetadata={attachment.localMetadata} />;
    }
    return null;
  }, [assetUrl, attachment, indicatorType, onRetryHandler]);

  return (
    <View style={styles.wrapper} testID={'audio-attachment-upload-preview'}>
      <AudioAttachment
        isPreview={true}
        item={finalAttachment}
        showSpeedSettings={true}
        containerStyle={styles.audioAttachmentContainer}
        indicator={renderIndicator}
      />
      <View style={styles.dismissWrapper}>
        <AttachmentRemoveControl onPress={onDismissHandler} />
      </View>
    </View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        dismissWrapper: {
          position: 'absolute',
          right: 0,
          top: 0,
        },
        wrapper: {
          padding: primitives.spacingXxs,
          width: '100%',
        },
        audioAttachmentContainer: {
          borderRadius: primitives.radiusLg,
          borderColor: semantics.borderCoreDefault,
          borderWidth: 1,
          width: '100%',
        },
      }),
    [semantics.borderCoreDefault],
  );
};
