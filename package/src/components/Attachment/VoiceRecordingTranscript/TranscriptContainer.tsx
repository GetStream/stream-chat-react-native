import React, { type PropsWithChildren, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useMessageContext } from '../../../contexts/messageContext/MessageContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { primitives } from '../../../theme';
import { getAudioAttachmentBackgroundColor } from '../utils/getAudioAttachmentBackgroundColor';
import { isAudioAttachmentPaddingRemoved } from '../utils/isAudioAttachmentPaddingRemoved';

/** Each slot renders its own, so a slot that renders nothing leaves no gap. */
export const TranscriptContainer = ({
  children,
  testID,
}: PropsWithChildren<{ testID?: string }>) => {
  const {
    theme: {
      voiceRecordingTranscript: { container },
    },
  } = useTheme();
  const styles = useStyles();

  return (
    <View style={[styles.container, container]} testID={testID}>
      {children}
    </View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  const { isMyMessage, message, messageHasOnlySingleAttachment } = useMessageContext();
  const isQuoted = isAudioAttachmentPaddingRemoved(message);
  const backgroundColor = getAudioAttachmentBackgroundColor({
    isMyMessage,
    message,
    messageHasOnlySingleAttachment,
    semantics,
  });

  return useMemo(
    () =>
      StyleSheet.create({
        container: {
          backgroundColor,
          gap: primitives.spacingXxs,
          marginTop:
            primitives.spacingXxxs - (isQuoted ? primitives.spacingXxs : primitives.spacingXs),
          maxWidth: 256,
          paddingBottom: isQuoted ? primitives.spacingXxs : primitives.spacingSm,
          paddingHorizontal: isQuoted ? primitives.spacingXxs : primitives.spacingSm,
          paddingTop: primitives.spacingXxs,
        },
      }),
    [backgroundColor, isQuoted],
  );
};
