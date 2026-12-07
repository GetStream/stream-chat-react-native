import React, { type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { useMessageContext } from '../../../contexts/messageContext/MessageContext';
import { useTheme } from '../../../contexts/themeContext/ThemeContext';
import { primitives } from '../../../theme';
import { isAudioAttachmentPaddingRemoved } from '../utils/isAudioAttachmentPaddingRemoved';

/** Each slot renders its own, so a slot that renders nothing leaves no gap. */
export const TranscriptContainer = ({
  children,
  testID,
}: PropsWithChildren<{ testID?: string }>) => {
  const { message } = useMessageContext();
  const {
    theme: {
      voiceRecordingTranscript: { container },
    },
  } = useTheme();
  const placement = isAudioAttachmentPaddingRemoved(message) ? styles.quoted : styles.normal;

  return (
    <View style={[styles.container, placement, container]} testID={testID}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: primitives.spacingXxs,
    // the bubble's width comes from the player; like a caption, the text wraps rather than widening it
    maxWidth: 256,
    paddingBottom: primitives.spacingSm,
    paddingHorizontal: primitives.spacingSm,
    paddingTop: primitives.spacingXxs,
  },
  // the design leaves the player 2 of its bottom padding (`spacingXs`)
  normal: {
    marginTop: primitives.spacingXxxs - primitives.spacingXs,
  },
  // in a quoted reply the bubble pads the attachment, so like the player it keeps only `spacingXxs`
  quoted: {
    marginTop: primitives.spacingXxxs - primitives.spacingXxs,
    paddingBottom: primitives.spacingXxs,
    paddingHorizontal: primitives.spacingXxs,
  },
});
