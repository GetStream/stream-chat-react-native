import { useMemo } from 'react';

import { StyleSheet, Text, View } from 'react-native';

import type { LocalImageAttachment, LocalVideoAttachment } from 'stream-chat';

import { FileAttachmentUploadPreview } from './FileAttachmentUploadPreview';
import { ImageAttachmentUploadPreview } from './ImageAttachmentUploadPreview';

import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { usePendingUploadsEnabled } from '../../../../contexts/messageInputContext/hooks/usePendingUploadsEnabled';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';
import { primitives } from '../../../../theme';
import type { UploadAttachmentPreviewProps } from '../../../../types/types';
import { formatMsToMinSec, getDurationLabelFromDuration } from '../../../../utils/utils';

export type VideoAttachmentUploadPreviewProps<CustomLocalMetadata = Record<string, unknown>> =
  UploadAttachmentPreviewProps<LocalVideoAttachment<CustomLocalMetadata>>;

export const VideoAttachmentUploadPreview = ({
  attachment,
  handleRetry,
  removeAttachments,
}: VideoAttachmentUploadPreviewProps) => {
  const previewUri = attachment.thumb_url ?? attachment.localMetadata.previewUri;
  const pendingUploadsEnabled = usePendingUploadsEnabled();
  const shouldShowMetadataPill =
    pendingUploadsEnabled || attachment.localMetadata.uploadState !== 'uploading';
  // `localMetadata.file` is `File | FileReference`; only the RN `FileReference` carries a
  // `duration` (and a required `uri` to discriminate on), so read it through a guard.
  const localFile = attachment.localMetadata.file;
  const { custom } = attachment;
  const duration =
    localFile && 'uri' in localFile
      ? localFile.duration
      : custom && 'duration' in custom && typeof custom.duration === 'number'
        ? custom.duration
        : undefined;

  return previewUri ? (
    <>
      <ImageAttachmentUploadPreview
        attachment={
          {
            ...attachment,
            localMetadata: {
              ...attachment.localMetadata,
              previewUri,
            },
          } as unknown as LocalImageAttachment
        }
        handleRetry={handleRetry}
        removeAttachments={removeAttachments}
      />
      {shouldShowMetadataPill ? (
        <VideoAttachmentMetadataPill duration={duration} format={'descriptive'} />
      ) : null}
    </>
  ) : (
    <FileAttachmentUploadPreview
      attachment={attachment}
      handleRetry={handleRetry}
      removeAttachments={removeAttachments}
    />
  );
};

export const VideoAttachmentMetadataPill = ({
  duration,
  format = 'timer',
}: {
  duration?: number;
  format?: 'descriptive' | 'timer';
}) => {
  const styles = useStyles();
  const { icons } = useComponentsContext();
  const {
    theme: { semantics },
  } = useTheme();

  const durationLabel = useMemo(() => {
    if (!duration) {
      return undefined;
    }

    if (format === 'timer') {
      return getDurationLabelFromDuration(duration);
    }

    return formatMsToMinSec(duration);
  }, [duration, format]);

  return durationLabel ? (
    <View style={styles.durationContainer}>
      <icons.Recorder height={12} width={12} pathFill={semantics.textOnInverse} />
      <Text style={styles.durationText}>{durationLabel}</Text>
    </View>
  ) : null;
};

const useStyles = () => {
  const {
    theme: {
      semantics,
      messageComposer: {
        videoAttachmentUploadPreview: { durationContainer, durationText },
      },
    },
  } = useTheme();

  const { badgeBgInverse, textOnInverse } = semantics;

  return useMemo(
    () =>
      StyleSheet.create({
        durationContainer: {
          position: 'absolute',
          left: 8,
          bottom: 8,
          borderRadius: primitives.radiusMax,
          backgroundColor: badgeBgInverse,
          paddingVertical: primitives.spacingXxs,
          paddingHorizontal: primitives.spacingXs,
          flexDirection: 'row',
          alignItems: 'center',
          ...durationContainer,
        },
        durationText: {
          fontSize: primitives.typographyFontSizeXxs,
          fontWeight: primitives.typographyFontWeightBold,
          color: textOnInverse,
          marginLeft: primitives.spacingXxs,
          ...durationText,
        },
      }),
    [badgeBgInverse, textOnInverse, durationContainer, durationText],
  );
};
